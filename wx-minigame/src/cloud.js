/* ============================================================
 * 云存档适配器（F12 / R2）：渐进增强，离线优先
 * 设计原则：localStorage 永远是主档，云端只是备份/多端同步。
 *   服务器没配 / 连不上 / 报错 → 静默降级为纯本地，游戏照玩。
 * 对应答辩：Q7 GET/POST 语义、Q10 4xx/5xx 分档、Q11 后端校验、
 *           Q17 401 清 token、Q26 真机 HTTPS 限制。
 * ============================================================ */
'use strict';

var DEFAULT_HOST = 'http://127.0.0.1:8000';   /* 模拟器/局域网；真机需 HTTPS + 合法域名 */
var TOKEN_KEY = 'bbt.cloud.token';
var USER_KEY = 'bbt.cloud.user';

var state = {
  host: DEFAULT_HOST,
  token: null,
  user: null,
  online: false,      /* 最近一次探测是否成功 */
  lastErr: null,
  queue: []           /* 埋点待发队列（攒够或定时 flush） */
};

function cfg(host) {
  /* 传空串表示关闭云端（开发者工具/未配置）：明确允许，不能沿用默认值 */
  if (host !== undefined && host !== null) state.host = String(host).replace(/\/+$/, '');
  try { state.token = wx.getStorageSync(TOKEN_KEY) || null; } catch (e) {}
  try { state.user = wx.getStorageSync(USER_KEY) || null; } catch (e) {}
  return state;
}

/* 统一请求：4xx 提示用户改、5xx 提示重试、网络失败回调 err（触发离线降级） */
function request(method, path, data, cb) {
  if (!state.host) {
    state.online = false;
    state.lastErr = '未配置云端地址';
    cb && cb({ type: 'network', msg: '云端未配置，已用本地存档' });
    return;
  }
  var url = state.host + path;
  var header = { 'content-type': 'application/json' };
  if (state.token) header.Authorization = 'Bearer ' + state.token;
  try {
    wx.request({
      url: url,
      method: method,
      data: data || undefined,
      header: header,
      timeout: 5000,
      success: function (res) {
        var code = res.statusCode;
        if (code >= 200 && code < 300) {
          state.online = true;
          cb && cb(null, res.data);
        } else if (code === 401) {
          /* 登录态过期：清 token 引导重新登录，不让用户停在无数据态（Q17） */
          state.token = null;
          try { wx.removeStorageSync(TOKEN_KEY); } catch (e) {}
          cb && cb({ type: 'auth', code: code, msg: '登录已过期，请重新登录' });
        } else if (code >= 400 && code < 500) {
          cb && cb({ type: 'client', code: code, msg: (res.data && res.data.detail) || '请求参数有误' });
        } else {
          cb && cb({ type: 'server', code: code, msg: '服务器忙，请稍后重试' });
        }
      },
      fail: function (e) {
        state.online = false;
        state.lastErr = e && e.errMsg;
        cb && cb({ type: 'network', msg: '网络不可用，已切换本地存档' });
      }
    });
  } catch (e) { cb && cb({ type: 'network', msg: '网络不可用' }); }
}

function health(cb) { request('GET', '/api/health', null, cb); }

function register(name, password, cb) {
  request('POST', '/api/register', { name: name, password: password }, function (err, data) {
    if (!err && data && data.token) {
      state.token = data.token; state.user = { name: name, uid: data.uid };
      try { wx.setStorageSync(TOKEN_KEY, data.token); wx.setStorageSync(USER_KEY, state.user); } catch (e) {}
    }
    cb && cb(err, data);
  });
}

function login(name, password, cb) {
  request('POST', '/api/login', { name: name, password: password }, function (err, data) {
    if (!err && data && data.token) {
      state.token = data.token; state.user = { name: name };
      try { wx.setStorageSync(TOKEN_KEY, data.token); wx.setStorageSync(USER_KEY, state.user); } catch (e) {}
    }
    cb && cb(err, data);
  });
}

/* 微信快捷登录：code 交给后端换 openid（服务端持有 appid/secret，前端不碰密钥）。
   后端未配置或域名未备案时必然失败——调用方按渐进增强处理，失败即游客，不阻断开局。 */
function wxLogin(code, cb) {
  request('POST', '/api/wx/login', { code: code }, function (err, data) {
    if (!err && data && data.token) {
      state.token = data.token; state.user = { uid: data.uid, wx: true };
      try { wx.setStorageSync(TOKEN_KEY, data.token); wx.setStorageSync(USER_KEY, state.user); } catch (e) {}
    }
    cb && cb(err, data);
  });
}

function logout() {
  state.token = null; state.user = null;
  try { wx.removeStorageSync(TOKEN_KEY); wx.removeStorageSync(USER_KEY); } catch (e) {}
}

/* 拉云端档：404 表示首次同步，不算错误 */
function pull(slot, cb) {
  request('GET', '/api/save?slot=' + slot, null, function (err, data) {
    if (err && err.code === 404) return cb(null, null);
    cb(err, data && data.snapshot ? data.snapshot : null, data && data.revision);
  });
}

/* 推档：rev 必须是服务端当前版本+1（乐观锁，防多端旧档覆盖/重复提交） */
function push(slot, snapshot, rev, cb) {
  request('PUT', '/api/save', { slot: slot, snapshot: snapshot, revision: rev }, cb);
}

/* 埋点：攒 10 条或 30 秒 flush 一次（失败留队列，不重试轰炸服务器） */
function track(key, day, money) {
  state.queue.push({ key: key, day: day || 0, money: money || 0 });
  if (state.queue.length >= 10) flush();
}
function flush(cb) {
  if (!state.queue.length || !state.token) { cb && cb(null, { count: 0 }); return; }
  var batch = state.queue.splice(0);
  request('POST', '/api/events', { items: batch }, function (err, data) {
    if (err) state.queue = batch.concat(state.queue);  /* 失败放回，等下次 */
    cb && cb(err, data);
  });
}

module.exports = {
  cfg: cfg, state: state, request: request, health: health,
  register: register, login: login, wxLogin: wxLogin, logout: logout,
  pull: pull, push: push, track: track, flush: flush
};
