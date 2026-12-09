/* 启动序列测试（V6.4）：健康忠告弹窗 → 登录屏 → 选档/定名。
   钉死的红线：
     1. 冷启动第一屏必须是忠告弹窗，48 字原文 + 适龄提示齐全
     2. 点掉后才进登录屏；登录屏必须有游客入口（不得强制登录）
     3. 游客 / 微信登录成功 / 微信登录失败降级 / 本地账号登录 四条路都能走到开局界面
     4. 登录名号会预填进"主理人名号" */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
let wxLoginMode = 'ok';
const _st = {};   /* wx 存储 mock：必须真存，否则验证不了"身份落本地" */
globalThis.wx = globalThis.wx || {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  onShow: function () {}, onHide: function () {}, onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
  getStorageSync: function (k) { return k in _st ? _st[k] : ''; },
  setStorageSync: function (k, v) { _st[k] = v; },
  removeStorageSync: function (k) { delete _st[k]; },
  getStorageInfoSync: function () { return { keys: Object.keys(_st) }; },
  loadImage: function () {},
  request: function (o) { o.fail && o.fail({}); }, vibrateShort: function () {}, hideKeyboard: function () {},
  login: function (o) {
    if (wxLoginMode === 'ok') o.success && o.success({ code: 'MOCKCODE123' });
    else o.fail && o.fail({ errMsg: 'login:fail' });
  }
};

let ok = 0, bad = 0;
function ck(name, cond, extra) {
  if (cond) { console.log('OK   ' + name); ok++; }
  else { console.log('FAIL ' + name + (extra != null ? ' :: ' + extra : '')); bad++; }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

require(path.join(root, 'src/adapter')).install();
const { createDocument } = require(path.join(root, 'src/dom'));
const shim = createDocument(globalThis.window || globalThis);
globalThis.__DOC = shim.document;
globalThis.__LOC = { search: '', hash: '', protocol: 'game:', reload: function () {} };
const ctxDump = {};
globalThis.__ctx = ctxDump;
require(path.join(root, 'src/game/data.js'))();
delete globalThis.__ctx;
Object.keys(ctxDump.dump || {}).forEach(function (k) { try { globalThis[k] = ctxDump.dump[k]; } catch (e) {} });

shim.document.body.innerHTML = require(path.join(root, 'src/game/shell.js'));
const D = shim.document;
const vis = id => { const e = D.getElementById(id); return !!(e && !e._cls.includes('hide')); };
const tx = e => (e && (e._text || e._raw)) || '';
const clearSave = () => {
  try {
    ['ckpm_slot_1', 'ckpm_slot_2', 'ckpm_slot_3', 'ckpm_cur_slot', 'bbt_acc', 'bbt_wxid']
      .forEach(k => localStorage.removeItem(k));
  } catch (e) {}
};
function collectText(e) {
  let s = (e && (e._raw || e._text)) || '';
  ((e && e.children) || []).forEach(function (c) { s += c.text != null ? c.text : collectText(c); });
  return s;
}
function labels(n, out) {
  if (!n) return out;
  if (n.s && n.s.label) out.push(n.s.label);
  if (n.s && n.s.text) out.push(n.s.text);
  (n.c || []).forEach(function (c) { labels(c, out); });
  return out;
}

(async () => {
  clearSave();

  /* ---- 1. 冷启动第一屏 = 忠告弹窗 ---- */
  globalThis.appStart();
  const lawHTML = D.getElementById('law-in').innerHTML;
  const lawPlain = lawHTML.replace(/<[^>]+>/g, '');   /* 一句一个 div，比对前先去标签 */
  ck('1.1 冷启动先弹忠告（#law 可见）', vis('law') && !vis('launch'), 'law=' + vis('law') + ' launch=' + vis('launch'));
  ck('1.2 忠告原文 48 字齐全', lawPlain.indexOf('抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。') >= 0);
  ck('1.3 适龄提示 8+ 在弹窗内', lawHTML.indexOf('适龄提示 8+') >= 0);
  ck('1.4 弹窗有可点的确认按钮', lawHTML.indexOf('lawOk()') >= 0);

  /* ---- 2. 点掉 → 登录屏 ---- */
  globalThis.lawOk();
  ck('2.1 忠告已关闭', !vis('law'));
  ck('2.2 登录屏已出现', vis('launch'));

  const launchBody = D.getElementById('launch');
  const lb = labels(shim.toNode(launchBody), []).join('|');
  ck('2.3 登录屏三入口齐全（注册/微信/游客）',
    lb.indexOf('注册 / 登录') >= 0 && lb.indexOf('微信一键登录') >= 0 && lb.indexOf('游客') >= 0, lb.slice(0, 120));

  const btnCount = (function walk(n, c) {
    if (!n) return c;
    if (n.t === 'btn' || (n.s && n.s.onTap)) c++;
    (n.c || []).forEach(function (k) { c = walk(k, c); });
    return c;
  })(shim.toNode(launchBody), 0);
  ck('2.4 可点节点 ≥5（2 输入 + 2 按钮 + 游客）', btnCount >= 5, btnCount);

  const lt = collectText(launchBody);
  ck('2.5 首屏只有图，没有小人/建筑热区', lt.indexOf('park-me') < 0 && lt.indexOf('hot-') < 0);

  /* ---- 3. 输入校验 ---- */
  D.getElementById('acc-name').value = 'A';
  D.getElementById('acc-pass').value = '123456';
  globalThis.accGo();
  ck('3.1 名号太短被拦', vis('launch') && tx(D.getElementById('launch-msg')).indexOf('名号') >= 0);

  D.getElementById('acc-name').value = '沈万三';
  D.getElementById('acc-pass').value = '123';
  globalThis.accGo();
  ck('3.2 暗号太短被拦', vis('launch') && tx(D.getElementById('launch-msg')).indexOf('暗号') >= 0);

  /* ---- 4. 本地注册 → 开局界面，名号预填 ---- */
  D.getElementById('acc-pass').value = '888888';
  globalThis.accGo();
  ck('4.1 注册后进入选档/定名', !vis('launch') && vis('boot'));
  ck('4.2 登录名号已预填进表单', D.getElementById('boot-name').value === '沈万三',
    D.getElementById('boot-name').value);

  /* ---- 5. 再登录：错暗号拒绝，对暗号放行 ---- */
  globalThis.openLaunch();
  D.getElementById('acc-name').value = '沈万三';
  D.getElementById('acc-pass').value = '999999';
  globalThis.accGo();
  ck('5.1 错暗号被拒并提示', vis('launch') && tx(D.getElementById('launch-msg')).indexOf('暗号不对') >= 0,
    tx(D.getElementById('launch-msg')));

  D.getElementById('acc-pass').value = '888888';
  globalThis.accGo();
  ck('5.2 对暗号放行', !vis('launch') && vis('boot'));

  /* ---- 6. 微信快捷登录成功 ---- */
  clearSave();
  globalThis.openLaunch();
  wxLoginMode = 'ok';
  globalThis.wxGo();
  await sleep(420);
  ck('6.1 微信登录后进入开局界面', !vis('launch') && vis('boot'));
  ck('6.2 本机落了微信身份', !!localStorage.getItem('bbt_wxid'), localStorage.getItem('bbt_wxid'));

  /* ---- 7. 微信登录失败 → 游客兜底，不能卡在登录屏 ---- */
  clearSave();
  globalThis.openLaunch();
  wxLoginMode = 'fail';
  globalThis.wxGo();
  await sleep(620);
  ck('7.1 微信失败后自动降级游客进入', !vis('launch') && vis('boot'));

  /* ---- 8. 纯游客入口 ---- */
  clearSave();
  globalThis.openLaunch();
  globalThis.guestGo();
  await sleep(60);
  ck('8.1 游客可直接开始', !vis('launch') && vis('boot'));

  /* ---- 9. 调试出口仍然只撤遮罩、不重复弹忠告 ---- */
  globalThis.appStart();
  globalThis.bootSkip();
  ck('9.1 #quick/bootSkip 会撤掉所有启动遮罩', !vis('law') && !vis('launch'));

  console.log('---');
  console.log('通过 ' + ok + '，失败 ' + bad);
  process.exit(bad ? 1 : 0);
})();
