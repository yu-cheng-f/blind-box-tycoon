/* ============================================================
 * V6.0 完整 game.js 冷启动测试（禁 eval / new Function）
 * 复刻微信开发者工具真机：动态执行被禁、window/document 只读 undefined、
 * canvas 无 rAF。验证 game.js 全量加载不抛错，且截图中两类致命警报
 *   「[mod] 找不到可挂载的 renderAll/openBox/settleDay」
 *   「[dom] onclick 出错 ... f is not a function」
 * 均不再出现。
 * ============================================================ */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function ck(name, cond, detail) {
  if (cond) { pass++; console.log('  OK   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? '  → ' + detail : '')); }
}

/* 禁动态执行 */
Object.defineProperty(globalThis, 'eval', { value: function () { throw new Error('eval disabled'); }, writable: true, configurable: true });
Object.defineProperty(globalThis, 'Function', { value: function () { return {}; }, writable: true, configurable: true });
/* 基础库 3.x 只读 undefined */
['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
/* 全局 rAF（canvas 故意无 rAF） */
let frameCalls = 0;
globalThis.requestAnimationFrame = function (fn) { frameCalls++; if (frameCalls <= 3) return setTimeout(function () { fn(Date.now()); }, 0); return frameCalls; };
globalThis.cancelAnimationFrame = function () {};
function ctx2d() {
  return new Proxy({ canvas: null, measureText: function (t) { return { width: String(t).length * 12 }; } }, {
    get: function (t, k) { return k in t ? t[k] : function () {}; },
    set: function (t, k, v) { t[k] = v; return true; }
  });
}
function makeCanvas() { const c = { width: 0, height: 0, _ctx: ctx2d() }; c.getContext = function () { return c._ctx; }; return c; }
const touchCbs = {};
globalThis.wx = {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  createCanvas: function () { return makeCanvas(); },
  createOffscreenCanvas: function (o) { return { width: (o && o.width) || 840, height: (o && o.height) || 380, _ctx: ctx2d(), getContext: function () { return this._ctx; } }; },
  onShow: function () {}, onHide: function () {},
  onTouchStart: function (cb) { touchCbs.start = cb; },
  onTouchMove: function (cb) { touchCbs.move = cb; },
  onTouchEnd: function (cb) { touchCbs.end = cb; },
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

/* 抓日志 */
const logs = [];
const ow = console.warn, oe = console.error, ol = console.log;
console.warn = function () { logs.push('WARN ' + [].slice.call(arguments).join(' ')); };
console.error = function () { logs.push('ERROR ' + [].slice.call(arguments).join(' ')); };
console.log = function () {};
let loadErr = null;
try { require(path.join(root, 'game.js')); } catch (e) { loadErr = e; }
console.warn = ow; console.error = oe; console.log = ol;

ck('game.js 完整加载无异常', !loadErr, loadErr && loadErr.message);
ck('无「找不到可挂载」警报（逻辑函数已导出）', logs.filter(function (l) { return l.indexOf('找不到可挂载') >= 0; }).length === 0,
  logs.filter(function (l) { return l.indexOf('找不到可挂载') >= 0; }).join(' | '));
ck('无「f is not a function」警报（onclick 可求值）', logs.filter(function (l) { return l.indexOf('f is not a function') >= 0; }).length === 0,
  logs.filter(function (l) { return l.indexOf('f is not a function') >= 0; }).join(' | '));
ck('触摸监听已注册（点击链路活）', typeof touchCbs.end === 'function');

console.log('---');
console.log('通过 ' + pass + '，失败 ' + fail);
setTimeout(function () { process.exit(fail ? 1 : 0); }, 200);
