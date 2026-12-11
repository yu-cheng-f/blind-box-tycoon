/* ============================================================
 * V7.7 真机只读 Window 属性回归（冷启动白屏）
 * 症状：TypeError: Cannot set property top of #<Window> which has only a getter
 *       at game.js:152 → Array.forEach → game.js:151 → require(game.js)
 * 根因：基础库 3.18.1 里 globalThis === window，Window 自带只读 top/name getter。
 *       V6.0 导出段改静态赋值时，把作用域里经 window 原型链可见的 top/name
 *       也导出了（Node 下 undefined 被 try 吞 → 测试全绿；真机下 top 是只读
 *       window 对象）。game.js 把 dump 铺回 globalThis 时无 try → 冷启动崩溃。
 * 本测试把 globalThis.top 做成真机同款只读 getter，验证：
 *   1) game.js 全量加载不抛错；2) 真正的业务全局仍挂上；3) 无「找不到可挂载」警报。
 * ============================================================ */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function ck(name, cond, detail) {
  if (cond) { pass++; console.log('  OK   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? '  → ' + detail : '')); }
}

/* ---- 真机同款：globalThis 自带只读 top / name getter（模拟 Window） ---- */
const WIN = globalThis;
Object.defineProperty(WIN, 'top', { get: function () { return WIN; }, configurable: false });
Object.defineProperty(WIN, 'name', { get: function () { return ''; }, set: function () {}, configurable: false });
try { WIN.window = WIN; } catch (e) {}

/* 禁动态执行 */
Object.defineProperty(globalThis, 'eval', { value: function () { throw new Error('eval disabled'); }, writable: true, configurable: true });
Object.defineProperty(globalThis, 'Function', { value: function () { return {}; }, writable: true, configurable: true });
/* document/location/navigator 只读 undefined（基础库 3.x 表现） */
['document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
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
globalThis.wx = {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  createCanvas: function () { return makeCanvas(); },
  createOffscreenCanvas: function (o) { return { width: (o && o.width) || 840, height: (o && o.height) || 380, _ctx: ctx2d(), getContext: function () { return this._ctx; } }; },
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

const logs = [];
const ow = console.warn, oe = console.error, ol = console.log;
console.warn = function () { logs.push('WARN ' + [].slice.call(arguments).join(' ')); };
console.error = function () { logs.push('ERROR ' + [].slice.call(arguments).join(' ')); };
console.log = function () {};
let loadErr = null;
try { require(path.join(root, 'game.js')); } catch (e) { loadErr = e; }
console.warn = ow; console.error = oe; console.log = ol;

ck('真机只读 top 下 game.js 完整加载不抛错', !loadErr,
  loadErr && (loadErr.message + ' @ ' + String(loadErr.stack || '').split('\n')[1]));
ck('业务全局 renderAll 仍挂上（未被只读属性带崩）', typeof globalThis.renderAll === 'function',
  typeof globalThis.renderAll);
ck('业务全局 openBox 仍挂上', typeof globalThis.openBox === 'function', typeof globalThis.openBox);
ck('无「找不到可挂载」警报', logs.filter(function (l) { return l.indexOf('找不到可挂载') >= 0; }).length === 0,
  logs.filter(function (l) { return l.indexOf('找不到可挂载') >= 0; }).join(' | '));
ck('只读 top 未被改写（仍指向 window 本体）', globalThis.top === WIN);

console.log('---');
console.log('通过 ' + pass + '，失败 ' + fail);
/* game.js 起的主循环定时器会吊住 node，测试跑完显式退出 */
process.exit(fail ? 1 : 0);
