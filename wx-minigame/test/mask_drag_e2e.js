/* ============================================================
 * V7.8 弹层滚动端到端（真机触摸链路）
 * 走完整链路：wx.onTouchStart/Move/End → game.js 手势判定 → engine.mask(oy)
 * 场景：320×568 矮屏，长内容弹层超高 → 向上拖 → 断言：
 *   1) 弹层 maxScroll > 0（确实超屏）
 *   2) 拖动后 maskScroll 增大并夹到上限
 *   3) 底层场景 scroll 不被弹层手势带跑（防串层）
 *   4) 关闭弹层后重新打开，滚动位置归零
 * ============================================================ */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function ck(n, c, d) { if (c) { pass++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n + (d != null ? '  → ' + d : '')); } }

['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
let fc = 0;
globalThis.requestAnimationFrame = function (fn) { fc++; if (fc <= 800) return setTimeout(function () { fn(Date.now()); }, 4); return fc; };
globalThis.cancelAnimationFrame = function () {};
function ctx2d() {
  return new Proxy({ canvas: null, measureText: function (t) { return { width: String(t).length * 12 }; } }, {
    get: function (t, k) { return k in t ? t[k] : function () {}; },
    set: function (t, k, v) { t[k] = v; return true; }
  });
}
function mkCanvas() { const c = { width: 0, height: 0, _ctx: ctx2d() }; c.getContext = function () { return c._ctx; }; return c; }
const touchCbs = {};
globalThis.wx = {
  getSystemInfoSync: function () { return { windowWidth: 320, windowHeight: 568, pixelRatio: 2 }; },
  createCanvas: function () { return mkCanvas(); },
  createOffscreenCanvas: function (o) { const c = { width: (o && o.width) || 840, height: (o && o.height) || 380, _ctx: ctx2d() }; c.getContext = function () { return c._ctx; }; return c; },
  onShow: function () {}, onHide: function () {},
  onTouchStart: function (cb) { touchCbs.start = cb; }, onTouchMove: function (cb) { touchCbs.move = cb; }, onTouchEnd: function (cb) { touchCbs.end = cb; },
  getStorageSync: function () { return ''; }, setStorageSync: function () {}, removeStorageSync: function () {}, getStorageInfoSync: function () { return { keys: [] }; },
  loadImage: function (o) { if (o && o.fail) o.fail({}); }, loadSubpackage: function (o) { if (o && o.fail) o.fail({}); },
  request: function (o) { if (o && o.fail) o.fail({}); }, vibrateShort: function () {},
  showKeyboard: function () {}, onKeyboardInput: function () {}, onKeyboardConfirm: function () {},
  hideKeyboard: function () {}, offKeyboardInput: function () {}, offKeyboardConfirm: function () {},
  showModal: function () {}, setKeepScreenOn: function () {}, triggerGC: function () {},
  createWebAudioContext: undefined,
  getOpenDataContext: function () { return { canvas: mkCanvas(), postMessage: function () {} }; },
  createInnerAudioContext: function () { return { play: function () {}, stop: function () {}, destroy: function () {}, pause: function () {}, onError: function () {}, src: '', volume: 1, loop: false }; }
};

let loadErr = null;
try { require(path.join(root, 'game.js')); } catch (e) { loadErr = e; }
const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
const ev = function (y) { return { changedTouches: [{ clientX: 160, clientY: y }] }; };

(async function () {
  ck('game.js 加载不抛错', !loadErr, loadErr && loadErr.message);
  await sleep(240);
  try { globalThis.bootSkip(); } catch (e) {}
  await sleep(200);
  ck('已进入园区主场景', globalThis.__scrollState && globalThis.__scrollState().scene === 'scene-hall', JSON.stringify(globalThis.__scrollState && globalThis.__scrollState()));

  /* 打开一个内容够高的弹层：换装立绘按真实比例显示后内容已放得下矮屏，
     滚动机制改用 flash 注入 30 行长文本验证（与业务弹层同一套 mask 滚动链路）。 */
  function openLongMask() {
    const rows = [];
    for (let i = 0; i < 30; i++) rows.push('<div class="item">第 ' + (i + 1) + ' 行 · 弹层滚动测试内容</div>');
    globalThis.flash('长弹层', rows.join(''));
  }
  openLongMask();
  await sleep(220);
  const s0 = globalThis.__scrollState();
  ck('长内容弹层已打开', s0.maskOpen === true, JSON.stringify(s0));
  ck('矮屏(320x568)上弹层确实超屏（maxScroll>0）', s0.maskMax > 0, 'maskMax=' + s0.maskMax);
  const sceneScroll0 = s0.sceneScroll;

  /* 向上拖：手指 300 → 120（看下方内容） */
  touchCbs.start(ev(300));
  for (let y = 290; y >= 120; y -= 10) { touchCbs.move(ev(y)); await sleep(6); }
  touchCbs.end(ev(120));
  await sleep(160);
  const s1 = globalThis.__scrollState();
  ck('向上拖后弹层内容滚动量增大', s1.maskScroll > s0.maskScroll, s0.maskScroll + ' → ' + s1.maskScroll);
  ck('滚动量被夹在上限内（不越界）', s1.maskScroll <= s1.maskMax + 0.01, s1.maskScroll + ' / ' + s1.maskMax);
  ck('弹层手势不带动底层场景（防串层）', Math.abs(s1.sceneScroll - sceneScroll0) < 0.01, sceneScroll0 + ' → ' + s1.sceneScroll);

  /* 向下拖回顶 */
  touchCbs.start(ev(120));
  for (let y = 130; y <= 320; y += 10) { touchCbs.move(ev(y)); await sleep(6); }
  touchCbs.end(ev(320));
  await sleep(160);
  const s2 = globalThis.__scrollState();
  ck('向下拖回顶后滚动量归零', s2.maskScroll === 0, s2.maskScroll);

  /* 关闭再打开：滚动位置归零 */
  globalThis.closeMask();
  await sleep(120);
  ck('关闭后弹层不再打开', globalThis.__scrollState().maskOpen === false);
  /* 先滑一下再关，验证重开归零 */
  openLongMask();
  await sleep(160);
  touchCbs.start(ev(300));
  for (let y = 290; y >= 150; y -= 10) { touchCbs.move(ev(y)); await sleep(6); }
  touchCbs.end(ev(150));
  await sleep(160);
  const s3 = globalThis.__scrollState();
  ck('重开后先滑动产生位移', s3.maskScroll > 0, s3.maskScroll);
  /* 重新 flash 同一内容，滚动应归零 */
  openLongMask();
  await sleep(200);
  const s4 = globalThis.__scrollState();
  ck('同内容弹层重开滚动位置归零', s4.maskScroll === 0, s4.maskScroll);

  console.log('---');
  console.log('通过 ' + pass + '，失败 ' + fail);
  process.exit(fail ? 1 : 0);
})();

process.on('uncaughtException', function (e) { console.log('FAIL 未捕获异常 :: ' + (e && e.message)); fail++; });
