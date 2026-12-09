/* ============================================================
 * V6.1 真机 API 剥离 + 全按钮点击压测
 * 目的：揪出「Node 有、真机小游戏没有」的环境冲突——上一轮 eval/new Function
 * 就是这么漏检的（Node 原生支持、真机禁用，测试全绿却真机崩）。
 * 做法：把 fetch/WebSocket/Blob/atob/btoa/XHR/Image/Audio/FileReader 等
 * 真机不存在（或实现不同）的全局全部剥离，再在「禁动态执行 + window/document
 * 只读 undefined + canvas 无 rAF + 无真 WebAudioContext」下完整加载 game.js，
 * 遍历所有 tab 渲染、逐个执行界面所有按钮的 onclick，抓任何异常。
 * ============================================================ */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function ck(name, cond, detail) {
  if (cond) { pass++; console.log('  OK   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? '  → ' + detail : '')); }
}

/* 1) 剥离真机没有的浏览器/Node 全局 API */
const STRIP = ['fetch', 'WebSocket', 'Blob', 'atob', 'btoa', 'XMLHttpRequest',
  'Image', 'Audio', 'FileReader', 'File', 'FormData', 'Headers', 'Request', 'Response', 'structuredClone'];
for (const k of STRIP) {
  try { Object.defineProperty(globalThis, k, { value: undefined, writable: true, configurable: true }); } catch (e) {}
}

/* 2) 禁动态执行（真机约束，V6.0 已修，这里确保回归） */
Object.defineProperty(globalThis, 'eval', { value: function () { throw new Error('eval disabled'); }, writable: true, configurable: true });
Object.defineProperty(globalThis, 'Function', { value: function () { return {}; }, writable: true, configurable: true });

/* 3) 基础库 3.x 只读 undefined */
['window', 'document', 'location', 'alert', 'confirm', 'WeixinJSBridge'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});

/* 4) rAF：跑几帧即停，避免死循环 */
let frames = 0;
globalThis.requestAnimationFrame = function (fn) { frames++; if (frames <= 6) return setTimeout(function () { fn(Date.now() + frames * 16); }, 0); return frames; };
globalThis.cancelAnimationFrame = function () {};

/* 5) wx mock —— 注意 createWebAudioContext 故意 undefined，强制走 FakeAudio 降级路径 */
function ctx2d() { return new Proxy({ canvas: null, measureText: function (t) { return { width: String(t).length * 12 }; },
    createLinearGradient: function () { return { addColorStop: function () {} }; },
    createRadialGradient: function () { return { addColorStop: function () {} }; },
    createPattern: function () { return {}; } }, { get: function (t, k) { return k in t ? t[k] : function () {}; }, set: function (t, k, v) { t[k] = v; return true; } }); }
function makeCanvas() { const c = { width: 0, height: 0, _ctx: ctx2d() }; c.getContext = function () { return c._ctx; }; return c; }
const touchCbs = {};
globalThis.wx = {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  createCanvas: function () { return makeCanvas(); },
  createOffscreenCanvas: function (o) { return { width: (o && o.width) || 840, height: (o && o.height) || 380, _ctx: ctx2d(), getContext: function () { return this._ctx; } }; },
  onShow: function () {}, onHide: function () {},
  onTouchStart: function (cb) { touchCbs.start = cb; }, onTouchMove: function (cb) { touchCbs.move = cb; }, onTouchEnd: function (cb) { touchCbs.end = cb; },
  getStorageSync: function () { return ''; }, setStorageSync: function () {}, removeStorageSync: function () {}, getStorageInfoSync: function () { return { keys: [] }; },
  loadImage: function (o) { if (o && o.fail) o.fail({}); }, loadSubpackage: function (o) { if (o && o.fail) o.fail({}); },
  request: function (o) { if (o && o.fail) o.fail({}); }, vibrateShort: function () {},
  showKeyboard: function () {}, onKeyboardInput: function () {}, onKeyboardConfirm: function () {}, hideKeyboard: function () {}, offKeyboardInput: function () {}, offKeyboardConfirm: function () {},
  showModal: function () {}, setKeepScreenOn: function () {}, triggerGC: function () {},
  createWebAudioContext: undefined,
  getOpenDataContext: function () { return { canvas: makeCanvas(), postMessage: function () {} }; },
  createInnerAudioContext: function () { return { play: function () {}, stop: function () {}, destroy: function () {}, pause: function () {}, onError: function () {}, src: '', volume: 1, loop: false }; }
};

/* 6) 抓日志 + 未捕获异常 */
const logs = [];
const ow = console.warn, oe = console.error, ol = console.log;
console.warn = function () { logs.push('WARN ' + [].slice.call(arguments).join(' ')); };
console.error = function () { logs.push('ERROR ' + [].slice.call(arguments).join(' ')); };
console.log = function () {};
const uncaught = [];
process.on('uncaughtException', function (e) { uncaught.push(e.message + ' @ ' + String(e.stack || '').split('\n')[1]); });

/* 7) 完整加载 game.js */
let loadErr = null;
try { require(path.join(root, 'game.js')); } catch (e) { loadErr = e; }

setTimeout(function () {
  console.log = ol; console.warn = ow; console.error = oe;
  const R = { tabErr: {}, clickFails: [], codes: 0 };

  if (loadErr) {
    ck('game.js 完整加载无异常', false, loadErr.message);
    ck('未捕获异步异常为 0', false, loadErr.message);
    console.log('---'); console.log('通过 ' + pass + '，失败 ' + fail);
    process.exit(1);
  }
  ck('game.js 完整加载无异常', true);
  ck('无「找不到可挂载」警报', logs.filter(function (l) { return l.indexOf('找不到可挂载') >= 0; }).length === 0,
    logs.filter(function (l) { return l.indexOf('找不到可挂载') >= 0; }).join(' | '));
  ck('无「f is not a function」警报', logs.filter(function (l) { return l.indexOf('f is not a function') >= 0; }).length === 0,
    logs.filter(function (l) { return l.indexOf('f is not a function') >= 0; }).join(' | '));

  try { globalThis.newGame({ name: '测', repo: '仓', gender: 'm', slot: 0 }); } catch (e) { R.tabErr.newGame = e.message; }

  function walk(el, set) { if (!el) return; if (el._onclick) set.add(el._onclick); (el.children || []).forEach(function (c) { walk(c, set); }); }
  const tabs = ['hall', 'market', 'ach', 'courier', 'auction', 'museum', 'store', 'invest', 'me'];
  const D = globalThis.__DOC;
  const allCodes = new Set();

  tabs.forEach(function (t) {
    try { globalThis.switchTab(t); } catch (e) { R.tabErr['switch_' + t] = e.message; }
    try { globalThis.renderAll(); } catch (e) { R.tabErr['render_' + t] = e.message; }
    walk(D.body, allCodes);
    Object.keys(D._reg || {}).forEach(function (k) { walk(D._reg[k], allCodes); });
  });
  try { globalThis.showBoot('create'); } catch (e) { R.tabErr.showBoot = e.message; }
  walk(D.body, allCodes);
  Object.keys(D._reg || {}).forEach(function (k) { walk(D._reg[k], allCodes); });
  R.codes = allCodes.size;

  /* 逐个执行所有按钮 onclick（等价点遍界面每个按钮） */
  allCodes.forEach(function (code) {
    try { D._evalInline(code); } catch (e) { R.clickFails.push(String(code).slice(0, 50) + ' :: ' + e.message); }
  });

  setTimeout(function () {
    ck('所有 tab 渲染无同步异常', Object.keys(R.tabErr).length === 0, JSON.stringify(R.tabErr).slice(0, 200));
    ck('收集到界面按钮（onclick）' + R.codes + ' 个', R.codes > 30, '仅 ' + R.codes);
    ck('所有按钮 onclick 执行零崩溃', R.clickFails.length === 0, R.clickFails.slice(0, 8).join(' | '));
    ck('FakeAudio 完整（低版本基础库开箱不崩）', R.clickFails.filter(function (x) { return /createBiquadFilter|createBufferSource|createDelay|createBuffer/.test(x); }).length === 0,
      R.clickFails.filter(function (x) { return /create[A-Z]/.test(x); }).join(' | '));
    ck('未捕获异步异常为 0', uncaught.length === 0, uncaught.slice(0, 5).join(' | '));
    const badLogs = logs.filter(function (l) { return /ERROR|TypeError|ReferenceError|is not a function|Cannot read|Cannot set|undefined is not|not defined/.test(l); });
    ck('无可疑运行日志', badLogs.length === 0, badLogs.slice(0, 6).map(function (x) { return x.slice(0, 120); }).join(' | '));

    console.log('---');
    console.log('通过 ' + pass + '，失败 ' + fail);
    process.exit(fail ? 1 : 0);
  }, 300);
}, 130);
