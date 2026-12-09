/* 登录屏版式测试：三档屏幕高度下，标题/输入/按钮都不能压到底部园区图上，
   也不能顶出屏幕顶部或被裁掉。Canvas 层没有 CSS 流式布局，位置全靠算——
   换机型最容易在这里翻车，所以单独钉死。 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

let ok = 0, bad = 0;
function ck(name, cond, extra) {
  if (cond) { console.log('OK   ' + name); ok++; }
  else { console.log('FAIL ' + name + (extra != null ? ' :: ' + extra : '')); bad++; }
}

['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
const _st = {};
globalThis.wx = globalThis.wx || {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  onShow: function () {}, onHide: function () {}, onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
  getStorageSync: function (k) { return k in _st ? _st[k] : ''; }, setStorageSync: function (k, v) { _st[k] = v; },
  removeStorageSync: function (k) { delete _st[k]; }, getStorageInfoSync: function () { return { keys: Object.keys(_st) }; },
  loadImage: function () {}, request: function (o) { o.fail && o.fail({}); },
  vibrateShort: function () {}, hideKeyboard: function () {}
};

/* 尺寸在下单前定死：ui.js 在 require 时就读取 __SCREEN */
function fakeCtx() {
  const base = { canvas: null, measureText: s => ({ width: String(s).length * 12 }) };
  return new Proxy(base, {
    get(o, k) { if (k in o) return o[k]; return function () {}; },
    set(o, k, v) { o[k] = v; return true; }
  });
}
function fakeCanvas() {
  return { width: 0, height: 0, getContext: function () { return fakeCtx(); },
           createImage: function () { return {}; }, requestAnimationFrame: function () {} };
}

require(path.join(root, 'src/adapter')).install();
const { createDocument, CLASS_MAP } = require(path.join(root, 'src/dom'));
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
globalThis.appStart();
globalThis.lawOk();

const UI = require(path.join(root, 'src/ui'));

const CASES = [
  { name: 'iPhone 14（390×844）', w: 390, h: 844 },
  { name: 'iPhone SE（375×667）', w: 375, h: 667 },
  { name: '矮屏（320×568）', w: 320, h: 568 }
];

CASES.forEach(function (cs) {
  /* 与 game.js 的矮屏收紧保持一致：H<640 时 gap/标题缩一档 */
  const compact = cs.h < 640;
  const backup = compact
    ? { gap: CLASS_MAP['launch-in'].gap, fsz: CLASS_MAP['launch-logo'].fontSize,
        mb: CLASS_MAP['launch-logo'].marginBottom, tmb: CLASS_MAP['launch-tag'].marginBottom }
    : null;
  if (compact) {
    CLASS_MAP['launch-in'].gap = 6;
    CLASS_MAP['launch-logo'].fontSize = 25;
    CLASS_MAP['launch-logo'].marginBottom = 2;
    CLASS_MAP['launch-tag'].marginBottom = 8;
  }
  const node = shim.toNode(D.getElementById('launch').children[0]);

  globalThis.__SCREEN = { w: cs.w, h: cs.h, dpr: 2 };
  /* 新引擎 = 新的排版坐标系；node 是纯数据树，可反复排 */
  const engine = UI.createEngine(fakeCanvas());
  const W = engine.W, H = engine.H;
  const ratio = H < 640 ? 0.27 : (H < 720 ? 0.36 : 0.44);
  const picH = Math.min(H * ratio, W * 1036 / 760);
  const picTop = H - picH;
  const SAFE_TOP = 0;   /* mock 无 safeArea */
  const contentH = engine.drawInset(node, 26, function (h) {
    const avail = picTop - 14, low = SAFE_TOP + 18;
    let ty = Math.max(low, (avail - h) / 2);
    if (ty + h > avail) ty = Math.max(low, avail - h);
    return ty;
  });
  /* 找回实际 top：drawInset 返回的是内容高，这里按同一公式复算 */
  const avail = picTop - 14, low = SAFE_TOP + 18;
  let top = Math.max(low, (avail - contentH) / 2);
  if (top + contentH > avail) top = Math.max(low, avail - contentH);

  ck(cs.name + ' · 内容不压到底部图上',
    top + contentH <= picTop - 4, 'bottom=' + (top + contentH).toFixed(1) + ' picTop=' + picTop.toFixed(1));
  ck(cs.name + ' · 内容不顶出屏幕',
    top >= 0 && top + contentH <= H, 'top=' + top.toFixed(1) + ' h=' + contentH.toFixed(1));
  ck(cs.name + ' · 图区高度合理（≥27% 屏高，≤44%）',
    picH >= H * 0.27 - 0.5 && picH <= H * 0.44 + 0.5, 'picH=' + picH.toFixed(1));

  if (compact) {
    CLASS_MAP['launch-in'].gap = backup.gap;
    CLASS_MAP['launch-logo'].fontSize = backup.fsz;
    CLASS_MAP['launch-logo'].marginBottom = backup.mb;
    CLASS_MAP['launch-tag'].marginBottom = backup.tmb;
  }
});

console.log('---');
console.log('通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
