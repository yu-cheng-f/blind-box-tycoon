/* 合规探针：真实跑启动序列，看健康忠告弹窗是否渲染出 48 字原文与适龄提示，
   并确认点掉忠告后落在登录屏、且登录不是唯一出路（有游客入口）。
   独立进程运行，避免 module 缓存互相污染。仅被 compliance.js 调用。 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
globalThis.wx = globalThis.wx || {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  onShow: function () {}, onHide: function () {},
  onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
  getStorageSync: function () { return ''; }, setStorageSync: function () {}, removeStorageSync: function () {},
  getStorageInfoSync: function () { return { keys: [] }; },
  loadImage: function () {}, request: function (o) { o.fail && o.fail({}); },
  vibrateShort: function () {}, hideKeyboard: function () {}
};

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

/* 注入静态骨架，让 #law / #launch 等节点存在 */
const shell = require(path.join(root, 'src/game/shell.js'));
shim.document.body.innerHTML = shell;

try {
  globalThis.appStart();
} catch (e) {
  console.log('APPSTART_ERR ' + (e && e.message));
  process.exit(2);
}

const law = shim.document.getElementById('law');
const lawIn = shim.document.getElementById('law-in');
const lawHTML = (lawIn && lawIn.innerHTML) || '';
const hasLaw = lawHTML.indexOf('抵制不良游戏') >= 0 && lawHTML.indexOf('享受健康生活') >= 0;
const hasAge = lawHTML.indexOf('适龄提示') >= 0;
const lawShown = !!(law && !law._cls.includes('hide'));

/* 点掉忠告 → 应落到登录屏，且登录屏有游客入口（不能强制登录） */
globalThis.lawOk();
const launch = shim.document.getElementById('launch');
function textOf(el) {
  let t = el && (el._raw || el._text) || '';
  if (!t && el) (el.children || []).forEach(function (c) {
    t += (c.text != null) ? c.text : textOf(c);
  });
  return t;
}
const launchHTML = textOf(launch);
const launchShown = !!(launch && !launch._cls.includes('hide'));
const hasGuest = launchHTML.indexOf('游客') >= 0;
const hasWx = launchHTML.indexOf('微信') >= 0;

console.log('lawp=' + (lawHTML.match(/law-p/g) || []).length +
  ' law=' + hasLaw + ' age=' + hasAge + ' shown=' + lawShown +
  ' launch=' + launchShown + ' guest=' + hasGuest + ' wx=' + hasWx);
console.log(hasLaw && hasAge && lawShown && launchShown && hasGuest ? 'LAW_OK' : 'LAW_MISSING');
process.exit(hasLaw && hasAge && lawShown && launchShown && hasGuest ? 0 : 1);
