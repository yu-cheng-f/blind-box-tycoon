/* 合规探针：真实调用 showBoot('create')，看开屏是否真的渲染出忠告与适龄提示。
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

/* 注入静态骨架，让 #boot / #boot-body 等节点存在 */
const shell = require(path.join(root, 'src/game/shell.js'));
shim.document.body.innerHTML = shell;

try {
  globalThis.showBoot('create');
} catch (e) {
  console.log('SHOWBOOT_ERR ' + (e && e.message));
  process.exit(2);
}

const bb = shim.document.getElementById('boot-body');
const html = (bb && bb.innerHTML) || '';
const hasLaw = html.indexOf('抵制不良游戏') >= 0 && html.indexOf('享受健康生活') >= 0;
const hasAge = html.indexOf('适龄提示') >= 0;
console.log('lawnodes=' + (html.match(/boot-law/g) || []).length + ' law=' + hasLaw + ' age=' + hasAge);
console.log(hasLaw && hasAge ? 'LAW_OK' : 'LAW_MISSING');
process.exit(hasLaw && hasAge ? 0 : 1);
