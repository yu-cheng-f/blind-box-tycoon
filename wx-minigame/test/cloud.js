/* cloud.js 单元测试：mock wx.request 验证真调用链与四类边界 */
const assert = require('assert');
let PASS = 0, FAIL = 0;
function ck(name, cond, detail) {
  if (cond) { PASS++; console.log('  ✓ ' + name); }
  else { FAIL++; console.log('  ✗ ' + name + '  ' + (detail || '')); }
}

/* ---- mock 微信环境 ---- */
let mode = 'ok';
let lastReq = null;
const store = {};
globalThis.wx = {
  getStorageSync: k => (k in store ? store[k] : ''),
  setStorageSync: (k, v) => { store[k] = v; },
  removeStorageSync: k => { delete store[k]; },
  request(o) {
    lastReq = o;
    setTimeout(() => {
      if (mode === 'network') return o.fail && o.fail({ errMsg: 'request:fail timeout' });
      const map = { ok: 200, auth: 401, client: 422, server: 500, missing: 404 };
      const code = map[mode] || 200;
      const body = code === 200
        ? (o.url.indexOf('register') >= 0 || o.url.indexOf('login') >= 0
            ? { ok: true, token: 'a.b.c', uid: 1 }
            : o.method === 'GET' && o.url.indexOf('save') >= 0
              ? { ok: true, snapshot: { day: 9 }, revision: 3 }
              : { ok: true, count: 1 })
        : { detail: 'mock error' };
      o.success && o.success({ statusCode: code, data: body });
    }, 0);
  }
};

const Cloud = require('../src/cloud');
Cloud.cfg('http://127.0.0.1:8000');

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  console.log('=== R2 真调用链 ===');
  await new Promise(r => Cloud.health((e, d) => {
    ck('health 走 wx.request 成功返回', !e && d.ok === true, e);
    ck('URL 拼接正确', lastReq.url === 'http://127.0.0.1:8000/api/health', lastReq.url);
    ck('GET 语义', lastReq.method === 'GET');
    r();
  }));

  await new Promise(r => Cloud.register('tester', 'pass1234', (e, d) => {
    ck('注册拿到 token 并落本地存储', !e && !!store['bbt.cloud.token'], e);
    ck('注册走 POST', lastReq.method === 'POST');
    r();
  }));

  await new Promise(r => Cloud.pull(1, (e, snap, rev) => {
    ck('拉档返回 snapshot 与 revision', !e && snap.day === 9 && rev === 3, e);
    ck('GET 带 Bearer token', lastReq.header.Authorization === 'Bearer a.b.c', lastReq.header);
    r();
  }));

  await new Promise(r => Cloud.push(1, { day: 10 }, 4, (e, d) => {
    ck('推档带 revision 走 PUT', lastReq.method === 'PUT' && lastReq.data.revision === 4, lastReq.data);
    r();
  }));

  console.log('=== 边界：4xx / 5xx / 401 / 网络失败 ===');
  mode = 'client';
  await new Promise(r => Cloud.push(1, {}, 1, (e) => {
    ck('422 → client 类错误', e && e.type === 'client' && e.code === 422, e);
    r();
  }));
  mode = 'server';
  await new Promise(r => Cloud.push(1, {}, 1, (e) => {
    ck('500 → server 类错误', e && e.type === 'server' && e.code === 500, e);
    r();
  }));
  mode = 'auth';
  await new Promise(r => Cloud.pull(1, (e) => {
    ck('401 → auth 且清本地 token', e && e.type === 'auth' && !store['bbt.cloud.token'], e);
    r();
  }));
  mode = 'network';
  await new Promise(r => Cloud.health((e) => {
    ck('网络失败 → network 类，触发离线降级', e && e.type === 'network' && Cloud.state.online === false, e);
    r();
  }));
  mode = 'missing';
  await new Promise(r => Cloud.pull(1, (e, snap) => {
    ck('404 → 视为首次同步（null 而非错误）', !e && snap === null, e);
    r();
  }));

  console.log('=== 埋点队列 ===');
  mode = 'ok';
  Cloud.register('tester', 'pass1234', () => {
    for (let i = 0; i < 9; i++) Cloud.track('evt_' + i, i, i * 100);
    ck('未满 10 条不发请求', Cloud.state.queue.length === 9);
    Cloud.track('evt_9', 9, 900);
    ck('满 10 条自动 flush 清空队列', Cloud.state.queue.length === 0);
    setTimeout(() => {
      ck('埋点走 POST /api/events', lastReq.url.indexOf('/api/events') >= 0 && lastReq.method === 'POST');
      console.log(`\n${PASS} passed, ${FAIL} failed`);
      process.exit(FAIL ? 1 : 0);
    }, 20);
  });
})();
