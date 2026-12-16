/* ============================================================
 * 开放数据域：好友身家榜（零后端方案）
 *   主域 setUserCloudStorage 上报 KV → 这里 getFriendCloudStorage 拉好友
 *   数据 → 画到 sharedCanvas → 主域当图片贴到主画布
 *
 * 限制：只能读「同玩好友」的 KV，不能读存档，不能联网自建接口。
 *       key 固定 nw（净资产） / day（天数）；不收集任何敏感信息。
 * ============================================================ */
'use strict';

var sharedCanvas = wx.getSharedCanvas();
var ctx = sharedCanvas.getContext('2d');

var W = 300, H = 420, DPR = 2;      /* 主域 postMessage 传真实尺寸进来 */
var state = { loading: true, err: '', list: [], total: 0 };
var avatarCache = {};               /* url -> Image（开放数据域可用 wx.createImage） */
var pending = 0;

var C = {
  bg: '#17110a', line: 'rgba(216,180,106,.16)',
  gold: '#d8b46a', gold2: '#f0d79a', txt: '#cfc8ba', dim: '#8f8a80', red: '#c2453d'
};

/* ---------------- 工具 ---------------- */
function parseScore(kv) {
  if (!kv) return 0;
  var v = kv.value;
  if (typeof v === 'number') return v;
  try {
    var o = JSON.parse(v);
    if (o && o.wxgame && typeof o.wxgame.score === 'number') return o.wxgame.score;
    if (typeof o === 'number') return o;
  } catch (e) { }
  var n = Number(v);
  return isFinite(n) ? n : 0;
}

function fmtMoney(n) {
  n = Number(n) || 0;
  if (n >= 1e8) return (n / 1e8).toFixed(2) + '亿';
  if (n >= 1e4) return (n / 1e4).toFixed(1) + '万';
  return String(Math.round(n));
}

function kvOf(item, key) {
  var list = (item && item.KVDataList) || [];
  for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
  return null;
}

/* 归一化成 {name, score, day, av} 并排序（分数降序，同分天数少的靠前） */
function shape(data) {
  var out = [];
  (data || []).forEach(function (it) {
    if (!it) return;
    var nwKv = kvOf(it, 'nw');
    if (!nwKv) return;                        /* 没上报过的好友不进榜 */
    var score = parseScore(nwKv);
    if (!(score > 0)) return;
    var dayKv = kvOf(it, 'day');
    out.push({
      name: String(it.nickname || '仓主').slice(0, 12),
      av: it.avatarUrl || '',
      score: score,
      day: dayKv ? Math.round(parseScore(dayKv)) : 0
    });
  });
  out.sort(function (a, b) {
    if (b.score !== a.score) return b.score - a.score;
    return (a.day || 9999) - (b.day || 9999);
  });
  return out;
}

/* ---------------- 绘制 ---------------- */
function setFont(px, bold) {
  ctx.font = (bold ? 'bold ' : '') + px + 'px sans-serif';
}

function txt(s, x, y, color, px, bold, align) {
  setFont(px, bold);
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function ellipsis(s, maxW) {
  setFont(13);
  if (ctx.measureText(s).width <= maxW) return s;
  var out = s;
  while (out.length > 1 && ctx.measureText(out + '…').width > maxW) out = out.slice(0, -1);
  return out + '…';
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function avatar(url, x, y, d) {
  var img = url && avatarCache[url];
  if (!img) {
    if (url && avatarCache[url] !== false) {
      avatarCache[url] = false;               /* 占位，避免重复创建 */
      var im = wx.createImage();
      im.onload = function () { avatarCache[url] = im; redraw(); };
      im.onerror = function () { avatarCache[url] = null; };
      im.src = url;
    }
    ctx.fillStyle = 'rgba(216,180,106,.14)';
    ctx.beginPath(); ctx.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2); ctx.fill();
    return;
  }
  ctx.save();
  ctx.beginPath(); ctx.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2); ctx.clip();
  try { ctx.drawImage(img, x, y, d, d); } catch (e) { }
  ctx.restore();
}

function redraw() { draw(); }

function draw() {
  /* 共享画布的 width/height 在真机调试（新基础库）下是只读的：
     直接赋值会抛 "Cannot assign to read only canvas."，
     show 消息处理在第二句 height 赋值处中断，load() 压根没跑，
     画面还停在被清空/半截的旧状态，文字全部跑到右下角甚至被裁掉。
     所以不再改写画布尺寸，而是读取它的实际像素大小，
     用 setTransform 把逻辑坐标 (0..W, 0..H) 等比映射到整张共享画布。
     主域把整张 sharedCanvas 贴进内容区，两边缩放互补，内容自然居中。 */
  var cw = sharedCanvas.width || 0, ch = sharedCanvas.height || 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!cw || !ch) return;
  ctx.clearRect(0, 0, cw, ch);
  ctx.setTransform(cw / W, 0, 0, ch / H, 0, 0);

  /* 底（标题条由主域画，这里只画列表区） */
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);

  var pad = 14;
  /* 副标题：一行统计 */
  if (state.loading) txt('拉取中…', pad, 14, C.dim, 10, false);
  else if (!state.err) txt('共 ' + state.total + ' 位好友 · 按净资产排序', pad, 14, C.dim, 10, false);

  ctx.strokeStyle = C.line; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(pad, 26); ctx.lineTo(W - pad, 26); ctx.stroke();

  /* 状态 */
  if (state.loading) {
    txt('正在拉取好友数据…', W / 2, H / 2 - 6, C.dim, 12, false, 'center');
    return;
  }
  if (state.err) {
    txt('榜单暂不可用', W / 2, H / 2 - 14, C.txt, 13, true, 'center');
    var lines = state.err.split('\n');
    lines.forEach(function (ln, i) {
      txt(ln, W / 2, H / 2 + 10 + i * 18, C.dim, 11, false, 'center');
    });
    return;
  }
  if (!state.list.length) {
    txt('还没有好友在玩', W / 2, H / 2 - 16, C.txt, 13, true, 'center');
    txt('把你的仓号发给他们', W / 2, H / 2 + 8, C.dim, 11, false, 'center');
    txt('净资产破纪录后自动上榜', W / 2, H / 2 + 26, C.dim, 11, false, 'center');
    return;
  }

  /* 列表 */
  var rowH = 44, top = 38, d = 30;
  var maxRows = Math.floor((H - top - 12) / rowH);
  var list = state.list.slice(0, maxRows);
  for (var i = 0; i < list.length; i++) {
    var it = list[i], y = top + i * rowH;
    if (i > 0) {
      ctx.strokeStyle = 'rgba(216,180,106,.08)';
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
    }
    var cy = y + rowH / 2;
    /* 名次 */
    var rk = i + 1;
    txt(String(rk), pad + 9, cy, rk === 1 ? C.gold2 : (rk <= 3 ? C.gold : C.dim), rk <= 3 ? 15 : 12, rk <= 3);
    /* 头像 */
    avatar(it.av, pad + 26, cy - d / 2, d);
    /* 昵称 + 天数 */
    var nameRight = W - pad - 78;
    var nm = ellipsis(it.name, Math.max(40, nameRight - (pad + 64)));
    txt(nm, pad + 64, cy - 7, C.txt, 13, false);
    txt(it.day ? ('第 ' + it.day + ' 天') : '新仓主', pad + 64, cy + 10, C.dim, 10, false);
    /* 净资产 */
    txt('¥' + fmtMoney(it.score), W - pad, cy, C.gold2, 14, true, 'right');
  }

  /* 底部提示 */
  if (state.total > maxRows) {
    txt('仅显示前 ' + maxRows + ' 名', W / 2, H - 9, C.dim, 10, false, 'center');
  }
}

/* ---------------- 拉数据 ---------------- */
var loadTimer = null;
function load(force) {
  state.loading = true; state.err = '';
  draw();
  if (typeof wx.getFriendCloudStorage !== 'function') {
    state.loading = false;
    state.err = '当前环境不支持好友榜\n需要正式 AppID 才能拉取';
    draw(); return;
  }
  /* 开发者工具 / 未登录时 getFriendCloudStorage 既不 success 也不 fail，
     state.loading 永远是 true → sharedCanvas 一直画「拉取中…」转圈，
     主域看到 shared 存在就贴它，降级中文文案永远出不来。
     4 秒超时强制转中文提示，避免弹层里孤零零一个转圈。 */
  if (loadTimer) { try { clearTimeout(loadTimer); } catch (e) {} loadTimer = null; }
  loadTimer = setTimeout(function () {
    loadTimer = null;
    if (!state.loading) return;   /* 已经 success/fail 了就不覆盖 */
    state.loading = false;
    state.err = '好友榜需要真机 + 微信登录\n开发者工具里暂时拉不到';
    draw();
  }, 4000);
  wx.getFriendCloudStorage({
    keyList: ['nw', 'day'],
    success: function (res) {
      var data = (res && res.data) || [];
      state.list = shape(data);
      state.total = data.length;
      state.loading = false; state.err = '';
      draw();
    },
    fail: function (e) {
      state.loading = false;
      var msg = (e && (e.errMsg || e.message)) || '';
      /* 不要把微信原始 errMsg（getFriendCloudStorage:fail ...）截半截显示出来，
         开发工具/未登录时它就是一串英文，看着像报错/乱码，很难看。
         一律给固定中文文案：引导去真机、登录、确认授权。 */
      if (/auth|scope|permission/i.test(msg)) {
        state.err = '还没有好友榜权限\n请在真机登录微信后查看';
      } else {
        state.err = '好友榜需要真机 + 微信登录\n开发工具里暂时用不了';
      }
      draw();
    }
  });
}

/* ---------------- 主域消息 ---------------- */
wx.onMessage(function (msg) {
  if (!msg || !msg.type) return;
  if (msg.type === 'size') {
    /* 只更新逻辑尺寸；画布物理尺寸由主域共享画布决定，不能写 */
    W = Math.max(120, Math.round(msg.w || W));
    H = Math.max(120, Math.round(msg.h || H));
    DPR = msg.dpr || 1;
    draw();
  } else if (msg.type === 'show') {
    if (msg.w) {
      W = Math.max(120, Math.round(msg.w)); H = Math.max(120, Math.round(msg.h));
      DPR = msg.dpr || 1;
    }
    load(true);
  } else if (msg.type === 'hide') {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, sharedCanvas.width, sharedCanvas.height);
  }
});

draw();

/* Node 测试钩子（微信环境 module 存在但用不到，赋值无害） */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { shape: shape, parseScore: parseScore, fmtMoney: fmtMoney };
}
