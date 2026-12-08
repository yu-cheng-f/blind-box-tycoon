/* click_e2e.js —— 端到端点击链路真机级测试
 * 现有测试都直接调 onTap，从没走完整的：
 *   wx.onTouchEnd → engine.onTouch → 命中表 → onTap → tapEl → evalInline(with globalThis) → onclick 逻辑函数
 * 本测试用 Module._load 钩子把 UI engine 实例漏出来（不改产品代码），
 * 在「canvas 无 rAF / window·document 冻结只读」的恶劣环境下实跑一帧，
 * 取命中表里的真实按钮，模拟触摸坐标点击，验证 onclick 确实被调用。 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

let ok = 0, bad = 0;
function t(name, fn) { try { fn(); console.log('OK   ' + name); ok++; } catch (e) { console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; } }
function assert(c, m) { if (!c) throw new Error(m || '断言失败'); }

/* ---------- 恶劣环境：window/document 冻结且只读 undefined ---------- */
['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});

let frameCalls = 0;
globalThis.requestAnimationFrame = function (fn) {
  frameCalls++;
  if (frameCalls <= 4) return setTimeout(function () { fn(Date.now()); }, 0);
  return frameCalls;
};
globalThis.cancelAnimationFrame = function (id) { clearTimeout(id); };

function ctx2d() {
  return new Proxy({ canvas: null, measureText: t => ({ width: String(t).length * 12 }) }, {
    get(t, k) { if (k in t) return t[k]; return function () {}; },
    set(t, k, v) { t[k] = v; return true; }
  });
}
function makeCanvas() {
  const c = { width: 0, height: 0, _ctx: ctx2d() };
  c.getContext = function () { return c._ctx; };   /* 故意无 rAF */
  return c;
}

/* 捕获 wx 触摸回调 */
const touchCbs = {};
globalThis.wx = {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  createCanvas: function () { return makeCanvas(); },
  createOffscreenCanvas: function (o) { const c = { width: o && o.width || 840, height: o && o.height || 380, _ctx: ctx2d() }; c.getContext = function () { return c._ctx; }; return c; },
  onShow: function () {}, onHide: function () {},
  onTouchStart: function (cb) { touchCbs.start = cb; },
  onTouchMove: function (cb) { touchCbs.move = cb; },
  onTouchEnd: function (cb) { touchCbs.end = cb; },
  getStorageSync: function () { return ''; }, setStorageSync: function () {}, removeStorageSync: function () {}, getStorageInfoSync: function () { return { keys: [] }; },
  loadImage: function (o) { if (o && o.fail) o.fail({}); }, loadSubpackage: function (o) { if (o && o.fail) o.fail({}); },
  request: function (o) { if (o && o.fail) o.fail({}); }, vibrateShort: function () {},
  showKeyboard: function () {}, onKeyboardInput: function () {}, onKeyboardConfirm: function () {},
  hideKeyboard: function () {}, offKeyboardInput: function () {}, offKeyboardConfirm: function () {},
  showModal: function () {}, setKeepScreenOn: function () {}, triggerGC: function () {},
  createWebAudioContext: undefined,
  getOpenDataContext: function () { return { canvas: makeCanvas(), postMessage: function () {} }; },
  createInnerAudioContext: function () { return { play: function () {}, stop: function () {}, destroy: function () {}, pause: function () {}, onError: function () {}, src: '', volume: 1, loop: false }; }
};

/* ---------- Module._load 钩子：拦截 ./src/ui，把 engine 实例漏到全局 ---------- */
const Module = require('module');
const origLoad = Module._load;
let leakedEngine = null;
Module._load = function (request, parent, isMain) {
  const mod = origLoad.apply(this, arguments);
  if (/src\/ui$/.test(request) && mod && mod.createEngine) {
    const origCreate = mod.createEngine;
    mod.createEngine = function () { const e = origCreate.apply(this, arguments); leakedEngine = e; return e; };
  }
  return mod;
};

let loadErr = null;
try { require(path.join(root, 'game.js')); } catch (e) { loadErr = e; }
Module._load = origLoad;   /* 还原钩子 */

t('game.js 在恶劣环境下整体加载不抛错', function () {
  assert(!loadErr, '加载抛错: ' + (loadErr && loadErr.message));
});
t('UI engine 实例已建立', function () { assert(leakedEngine && leakedEngine.onTouch, 'engine 未建立'); });
t('wx 触摸回调已注册（onTouchEnd 存在）', function () { assert(typeof touchCbs.end === 'function', 'onTouchEnd 未注册'); });

/* 等主循环跑几帧，命中表填充 */
setTimeout(function () {
  t('主循环确已调度多帧（命中表已刷新）', function () { assert(frameCalls >= 2, '仅 ' + frameCalls + ' 帧'); });

  const hits = leakedEngine.getHits();
  t('命中表非空（有可点按钮）', function () { assert(hits.length > 0, '命中表为空 → 点击全无响应'); });

  /* 取第一个按钮，读它的命中盒，模拟触摸点落在盒中心 */
  const btn = hits[0];
  const bx = btn._x + btn._w / 2, by = btn._y + btn._h / 2;
  let tapped = false;
  const origTap = btn.s.onTap;
  btn.s.onTap = function () { tapped = true; if (origTap) origTap.apply(this, arguments); };
  t('命中按钮带可执行 onTap', function () { assert(typeof origTap === 'function', 'onTap 缺失'); });

  /* 模拟一次真实触摸（坐标在按钮中心） */
  const evt = { changedTouches: [{ clientX: bx, clientY: by }] };
  t('触摸回调不抛异常', function () {
    try { touchCbs.start(evt); touchCbs.end(evt); } catch (e) { throw new Error(e && e.message); }
  });
  t('engine.onTouch 命中并触发 onTap（端到端点击链路通）', function () {
    assert(tapped, '点落在按钮中心却没触发 onTap → 点击链路断了');
  });

  /* 命中盒外点击不应触发（防误触）——先重置标志，且用一个必然命中的探针计数 */
  let outTap = 0;
  btn.s.onTap = function () { outTap++; };
  tapped = false;
  const evtOut = { changedTouches: [{ clientX: -50, clientY: -50 }] };
  try { touchCbs.start(evtOut); touchCbs.end(evtOut); } catch (e) {}
  t('命中盒外点击不误触发', function () { assert(outTap === 0, '盒外点击误触发了目标按钮 ' + outTap + ' 次'); });

  console.log('---');
  console.log('通过 ' + ok + '，失败 ' + bad);
  process.exit(bad ? 1 : 0);
}, 120);

process.on('uncaughtException', function (e) { console.log('FAIL 未捕获异常 :: ' + (e && e.message)); bad++; });
