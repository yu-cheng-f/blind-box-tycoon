/* 启动序列测试（V6.6）：健康忠告弹窗 → 登录屏（登录 / 注册 两个面板）→ 选档/定名。
   钉死的红线：
     1. 冷启动第一屏必须是忠告弹窗，48 字原文 + 适龄提示齐全
     2. 点掉后才进登录屏；登录屏必须有游客入口（不得强制登录）
     3. 登录只认已注册名号；注册是单独一屏，重名/两次暗号不一致都要拦住
     4. 登录/注册过的名号直接沿用，开局表单不再问第二遍
     5. 游客 / 一键登录成功 / 一键登录失败降级 三条路都能走到开局界面 */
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
    ['ckpm_slot_1', 'ckpm_slot_2', 'ckpm_slot_3', 'ckpm_cur_slot', 'bbt_acc', 'bbt_wxid', 'bbt_ns_mig']
      .forEach(k => localStorage.removeItem(k));
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.indexOf('ckpm_a_') === 0) localStorage.removeItem(k);
    }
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
function slotName(i) {
  try {
    const o = JSON.parse(localStorage.getItem(SLOT_KEYS[i]) || 'null');
    return (o && o.name) || '';
  } catch (e) { return ''; }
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

  /* ---- 2. 点掉 → 登录屏（默认登录面板） ---- */
  globalThis.lawOk();
  ck('2.1 忠告已关闭', !vis('law'));
  ck('2.2 登录屏已出现', vis('launch'));
  ck('2.3 默认停在登录面板，注册面板收起', vis('lg-login') && !vis('lg-reg'),
    'login=' + vis('lg-login') + ' reg=' + vis('lg-reg'));

  const launchBody = D.getElementById('launch');
  const lb = labels(shim.toNode(launchBody), []).join('|');
  ck('2.4 登录面板入口齐全（登录/一键/注册/游客）',
    lb.indexOf('登录') >= 0 && lb.indexOf('一键登录') >= 0 &&
    lb.indexOf('去注册') >= 0 && lb.indexOf('游客') >= 0, lb.slice(0, 140));
  ck('2.5 按钮文案不再写「微信一键登录」', lb.indexOf('微信一键登录') < 0, lb.slice(0, 80));

  const btnCount = (function walk(n, c) {
    if (!n) return c;
    if (n.t === 'btn' || (n.s && n.s.onTap)) c++;
    (n.c || []).forEach(function (k) { c = walk(k, c); });
    return c;
  })(shim.toNode(launchBody), 0);
  ck('2.6 可点节点 ≥6（2 输入 + 2 按钮 + 去注册 + 游客）', btnCount >= 6, btnCount);

  const lt = collectText(launchBody);
  ck('2.7 登录屏不放小人/建筑热区', lt.indexOf('park-me') < 0 && lt.indexOf('hot-') < 0);

  /* ---- 3. 登录：没注册过的手机号不许直接进 ---- */
  D.getElementById('acc-phone').value = 'A';
  D.getElementById('acc-pass').value = '123456';
  globalThis.doLogin();
  ck('3.1 手机号格式错误被拦', vis('launch') && tx(D.getElementById('launch-msg')).indexOf('手机号') >= 0);

  D.getElementById('acc-phone').value = '13800138000';
  D.getElementById('acc-pass').value = '123';
  globalThis.doLogin();
  ck('3.2 密码太短被拦', vis('launch') && tx(D.getElementById('launch-msg')).indexOf('密码') >= 0);

  D.getElementById('acc-pass').value = '888888';
  globalThis.doLogin();
  ck('3.3 未注册的手机号不能登录（登录≠注册）',
    vis('launch') && tx(D.getElementById('launch-msg')).indexOf('去注册') >= 0, tx(D.getElementById('launch-msg')));

  /* ---- 4. 注册是单独一屏 ---- */
  globalThis.toReg();
  ck('4.1 点「去注册」切到注册面板', vis('lg-reg') && !vis('lg-login'),
    'login=' + vis('lg-login') + ' reg=' + vis('lg-reg'));
  ck('4.2 注册面板有确认密码与验证码', !!D.getElementById('reg-pass2') && !!D.getElementById('reg-code') && !!D.getElementById('reg-captcha'));
  ck('4.3 注册面板有回登录的入口', labels(shim.toNode(D.getElementById('lg-reg')), []).join('|').indexOf('去登录') >= 0);

  D.getElementById('reg-phone').value = '13800138000';
  D.getElementById('reg-pass').value = '888888';
  D.getElementById('reg-pass2').value = '8888888';
  globalThis.doReg();
  ck('4.4 两次密码不一致被拦', vis('lg-reg') && tx(D.getElementById('reg-msg')).indexOf('不一样') >= 0,
    tx(D.getElementById('reg-msg')));

  /* ---- 4.5 验证码算错被拦 ---- */
  D.getElementById('reg-pass2').value = '888888';
  D.getElementById('reg-code').value = '999';
  globalThis.doReg();
  ck('4.5 验证码算错被拦', vis('lg-reg') && tx(D.getElementById('reg-msg')).indexOf('验证码') >= 0,
    tx(D.getElementById('reg-msg')));

  /* ---- 5. 注册成功 → 开局单独取名号 ---- */
  const ans = globalThis.captchaMake();
  D.getElementById('reg-code').value = String(ans);
  globalThis.doReg();
  ck('5.1 注册后进入选档/定名', !vis('launch') && vis('boot'));
  ck('5.2 开局表单有独立名号输入框', D.getElementById('boot-body').innerHTML.indexOf('boot-name') >= 0);
  ck('5.3 开局表单不带手机号', collectText(D.getElementById('boot-body')).indexOf('13800138000') < 0);

  const nameEl = D.getElementById('boot-name');
  if(nameEl) nameEl.value = '沈万三';
  globalThis.bootCommit();
  ck('5.4 开张用的是开局自己取的名号', slotName(0) === '沈万三', slotName(0));
  ck('5.5 开张后离开开局界面', !vis('boot'));

  /* ---- 6. 重号注册被劝回登录 ---- */
  clearSave();
  globalThis.appStart(); globalThis.lawOk();
  globalThis.toReg();
  D.getElementById('reg-phone').value = '13800138000';
  D.getElementById('reg-pass').value = '888888';
  D.getElementById('reg-pass2').value = '888888';
  D.getElementById('reg-code').value = String(globalThis.captchaMake());
  globalThis.doReg();
  ck('6.1 先注册一个号', !vis('launch'));

  globalThis.openLaunch();
  globalThis.toReg();
  D.getElementById('reg-phone').value = '13800138000';
  D.getElementById('reg-pass').value = '123456';
  D.getElementById('reg-pass2').value = '123456';
  D.getElementById('reg-code').value = String(globalThis.captchaMake());
  globalThis.doReg();
  ck('6.2 同手机号再注册被劝回登录面板', vis('lg-login') && !vis('lg-reg'), 'login=' + vis('lg-login'));
  ck('6.3 提示文案说明已注册', tx(D.getElementById('launch-msg')).indexOf('已经注册') >= 0,
    tx(D.getElementById('launch-msg')));
  ck('6.4 手机号已带进登录面板', D.getElementById('acc-phone').value === '13800138000');

  /* ---- 7. 登录：错密码拒绝，对密码放行 ---- */
  D.getElementById('acc-pass').value = '999999';
  globalThis.doLogin();
  ck('7.1 错密码被拒并提示', vis('launch') && tx(D.getElementById('launch-msg')).indexOf('密码不对') >= 0,
    tx(D.getElementById('launch-msg')));

  D.getElementById('acc-pass').value = '888888';
  globalThis.doLogin();
  ck('7.2 对密码放行', !vis('launch') && vis('boot'));

  /* ---- 8. 一键登录成功 ---- */
  clearSave();
  globalThis.openLaunch();
  wxLoginMode = 'ok';
  globalThis.wxGo();
  await sleep(420);
  ck('8.1 一键登录后进入开局界面', !vis('launch') && vis('boot'));
  ck('8.2 本机落了微信身份', !!localStorage.getItem('bbt_wxid'), localStorage.getItem('bbt_wxid'));
  ck('8.3 一键登录没有名号，表单保留取名框', D.getElementById('boot-body').innerHTML.indexOf('boot-name') > 0);

  /* ---- 9. 一键登录失败 → 游客兜底，不能卡在登录屏 ---- */
  clearSave();
  globalThis.openLaunch();
  wxLoginMode = 'fail';
  globalThis.wxGo();
  await sleep(620);
  ck('9.1 一键登录失败后自动降级游客进入', !vis('launch') && vis('boot'));

  /* ---- 10. 纯游客入口 ---- */
  clearSave();
  globalThis.openLaunch();
  globalThis.guestGo();
  await sleep(60);
  ck('10.1 游客可直接开始', !vis('launch') && vis('boot'));
  ck('10.2 游客没有账号名号，保留取名框', D.getElementById('boot-body').innerHTML.indexOf('boot-name') > 0);

  /* ---- 11. 调试出口仍然只撤遮罩、不重复弹忠告 ---- */
  globalThis.appStart();
  globalThis.bootSkip();
  ck('11.1 #quick/bootSkip 会撤掉所有启动遮罩', !vis('law') && !vis('launch'));

  console.log('---');
  console.log('通过 ' + ok + '，失败 ' + bad);
  process.exit(bad ? 1 : 0);
})();
