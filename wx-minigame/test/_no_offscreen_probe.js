/* ============================================================
 * V7.8 回归探针：基础库 wx.createOffscreenCanvas 不是函数时，
 * game.js 必须能完整加载，且 K 线取上下文走降级、不抛错。
 * 由 test/mask_scroll.js 以子进程方式调用（独立干净环境）。
 * 支持三种环境：
 *   ENV=missing   —— 完全没有 createOffscreenCanvas（用户截图里的报错）
 *   ENV=throws    —— 有但调用即抛（部分安卓基础库）
 *   ENV=normal    —— 正常（对照）
 * 输出 PROBE_OK 表示通过。
 * ============================================================ */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
const ENV = process.env.ENV || 'missing';

let pass = 0, fail = 0;
function ck(n, c, d) { if (c) pass++; else { fail++; console.error('  FAIL ' + n + (d ? ' → ' + d : '')); } }

function ctx2d() {
  return new Proxy({ canvas: null, measureText: function (t) { return { width: String(t).length * 12 }; } }, {
    get: function (t, k) { return k in t ? t[k] : function () {}; },
    set: function (t, k, v) { t[k] = v; return true; }
  });
}
function makeCanvas() { const c = { width: 0, height: 0, _ctx: ctx2d() }; c.getContext = function () { return c._ctx; }; return c; }

global.wx = {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  createCanvas: function () { return makeCanvas(); },
  onShow: function () {}, onHide: function () {},
  onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
  getStorageSync: function () { return ''; }, setStorageSync: function () {}, removeStorageSync: function () {},
  getStorageInfoSync: function () { return { keys: [] }; },
  loadImage: function (o) { if (o && o.fail) o.fail({}); }, loadSubpackage: function (o) { if (o && o.fail) o.fail({}); },
  request: function (o) { if (o && o.fail) o.fail({}); }, vibrateShort: function () {},
  showKeyboard: function () {}, onKeyboardInput: function () {}, onKeyboardConfirm: function () {},
  hideKeyboard: function () {}, offKeyboardInput: function () {}, offKeyboardConfirm: function () {},
  showModal: function () {}, setKeepScreenOn: function () {}, triggerGC: function () {},
  createWebAudioContext: undefined,
  getOpenDataContext: function () { return { canvas: makeCanvas(), postMessage: function () {} }; },
  createInnerAudioContext: function () { return { play: function () {}, stop: function () {}, destroy: function () {}, pause: function () {}, onError: function () {}, src: '', volume: 1, loop: false }; }
};
/* 按环境注入 createOffscreenCanvas */
if (ENV === 'throws') {
  global.wx.createOffscreenCanvas = function () { throw new Error('createOffscreenCanvas boom'); };
} else if (ENV === 'normal') {
  global.wx.createOffscreenCanvas = function (o) { const c = makeCanvas(); c.width = o && o.width; c.height = o && o.height; return c; };
}
/* ENV=missing：故意不定义 */

global.requestAnimationFrame = function () { return 0; };
global.cancelAnimationFrame = function () {};

const logs = [];
const oe = console.error, ow = console.warn, ol = console.log;
console.error = function () { logs.push([].slice.call(arguments).join(' ')); };
console.warn = function () { logs.push([].slice.call(arguments).join(' ')); };
console.log = function () {};
let loadErr = null;
try { require(path.join(root, 'game.js')); } catch (e) { loadErr = e; }
console.error = oe; console.warn = ow; console.log = ol;

ck('game.js 完整加载不抛错[' + ENV + ']', !loadErr, loadErr && (loadErr.message + ' @ ' + String(loadErr.stack || '').split('\n')[1]));
ck('业务全局 renderAll 已挂上[' + ENV + ']', typeof globalThis.renderAll === 'function');

/* 主动触发一次 K 线取上下文：旧代码在这里直接 wx.createOffscreenCanvas() 会抛 */
let ctxErr = null;
try {
  const fakeEl = { attrs: { id: 'probe-kline' } };
  const c = globalThis.__DOC && globalThis.__DOC._ctxFor ? globalThis.__DOC._ctxFor(fakeEl) : null;
  if (!c) throw new Error('_ctxFor 未返回上下文');
  if (typeof c.measureText !== 'function') throw new Error('降级 ctx 缺 measureText');
} catch (e) { ctxErr = e; }
ck('_ctxFor 降级不抛错且返回可用 ctx[' + ENV + ']', !ctxErr, ctxErr && ctxErr.message);

ck('无 createOffscreenCanvas 相关崩溃日志[' + ENV + ']',
  logs.filter(function (l) { return /createOffscreenCanvas is not a function/.test(l); }).length === 0,
  logs.filter(function (l) { return /createOffscreenCanvas is not a function/.test(l); }).join(' | '));

const ok = fail === 0;
console.log((ok ? 'PROBE_OK ' : 'PROBE_FAIL ') + '[' + ENV + '] 通过 ' + pass + '，失败 ' + fail);
process.exit(ok ? 0 : 1);
