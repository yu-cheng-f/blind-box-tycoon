/* V6.8 账号存档隔离回归：多账号不得共用一套 ckpm_slot_1..3。
   旧实现切号只改账号表，SLOT_KEYS 不变；换号开张 newGame() 会直接覆盖上一个号的进度。 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
const _st = {};
globalThis.wx = {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  onShow: function () {}, onHide: function () {}, onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
  getStorageSync: function (k) { return k in _st ? _st[k] : ''; },
  setStorageSync: function (k, v) { _st[k] = String(v); },
  removeStorageSync: function (k) { delete _st[k]; },
  getStorageInfoSync: function () { return { keys: Object.keys(_st) }; },
  loadImage: function () {}, request: function (o) { o.fail && o.fail({}); },
  vibrateShort: function () {}, hideKeyboard: function () {},
  login: function (o) { o.success && o.success({ code: 'MOCKCODE' }); }
};

let ok = 0, bad = 0;
function ck(name, cond, extra) {
  if (cond) { console.log('OK   ' + name); ok++; }
  else { console.log('FAIL ' + name + (extra != null ? ' :: ' + extra : '')); bad++; }
}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return ('0000000'+h.toString(16)).slice(-8)}
function slot(i) {
  try { return JSON.parse(localStorage.getItem(SLOT_KEYS[i]) || 'null'); } catch (e) { return null; }
}
function clearAll() {
  Object.keys(_st).forEach(function (k) { delete _st[k]; });
  for (let i = 0; i < SLOT_KEYS.length; i++) SLOT_KEYS[i] = 'ckpm_slot_' + (i + 1);
}
function set(id, v) { const e = shim.document.getElementById(id); if (e) e.value = v; }
function reg(ph, pw) {
  toReg(); set('reg-phone', ph); set('reg-pass', pw); set('reg-pass2', pw);
  set('reg-code', String(captchaMake())); doReg();
}
function login(ph, pw) {
  toLogin(); set('acc-phone', ph); set('acc-pass', pw); doLogin();
}
function open(nm) {
  const nameEl = shim.document.getElementById('boot-name'); if (nameEl) nameEl.value = nm;
  const repo = shim.document.getElementById('boot-repo');
  if (repo) repo.value = nm + '的仓库';
  bootCommit();
}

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

(async function () {
  /* --- 1. 新注册两个号，槽 key 必须不同 --- */
  clearAll();
  reg('13800138001', '123456');
  const aKeys = SLOT_KEYS.slice();
  ck('1.1 注册后切到账号专属槽', aKeys[0].indexOf('ckpm_a_') === 0, aKeys[0]);
  open('张三');
  const aSave = slot(0);
  ck('1.2 A 开张写入专属槽', !!aSave && aSave.name === '张三', aSave && aSave.name);
  const aRaw = localStorage.getItem(aKeys[0]);

  reg('13900139002', '654321');
  const bKeys = SLOT_KEYS.slice();
  ck('1.3 换号后槽 key 改变', bKeys[0] !== aKeys[0], aKeys[0] + ' / ' + bKeys[0]);
  ck('1.4 B 看不到 A 的档', slot(0) === null, slot(0));
  open('李四');
  ck('1.5 B 开张没覆盖 A', localStorage.getItem(aKeys[0]) === aRaw);
  ck('1.6 B 的档落在自己槽', !!slot(0) && slot(0).name === '李四', slot(0) && slot(0).name);

  /* --- 2. 重新登录 A，必须读回自己的档 --- */
  login('13800138001', '123456');
  ck('2.1 登录 A 切回 A 的槽', SLOT_KEYS[0] === aKeys[0], SLOT_KEYS[0]);
  ck('2.2 登录 A 读回 A 的进度', !!slot(0) && slot(0).name === '张三', slot(0) && slot(0).name);
  login('13900139002', '654321');
  ck('2.3 登录 B 读回 B 的进度', !!slot(0) && slot(0).name === '李四', slot(0) && slot(0).name);

  /* --- 3. 老号一次性迁移：默认槽有档，首次登录应搬进专属槽 --- */
  clearAll();
  localStorage.setItem('ckpm_slot_1', JSON.stringify({ name: '老仓主', day: 42, cash: 99999 }));
  const o = { n: '13700137000', list: { '13700137000': { h: hash('123456'), at: Date.now() } } };
  localStorage.setItem('bbt_acc', JSON.stringify(o));
  login('13700137000', '123456');
  ck('3.1 老号登录切到专属槽', SLOT_KEYS[0].indexOf('ckpm_a_') === 0);
  ck('3.2 老档迁入专属槽', !!slot(0) && slot(0).day === 42, slot(0) && slot(0).day);
  ck('3.3 迁移只做一次（原始档仍在）', !!localStorage.getItem('ckpm_slot_1'));

  /* --- 4. 游客身份独立一套槽 --- */
  clearAll();
  guestGo();
  const guestKeys = SLOT_KEYS.slice();
  ck('4.1 游客切到独立槽', guestKeys[0].indexOf('ckpm_a_') === 0, guestKeys[0]);
  reg('13600136003', '123456');
  ck('4.2 注册后不再用游客槽', SLOT_KEYS[0] !== guestKeys[0]);

  console.log('\n通过 ' + ok + '，失败 ' + bad);
  process.exit(bad ? 1 : 0);
})();
