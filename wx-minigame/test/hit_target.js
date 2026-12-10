/* 小命中区加固测试（V7.0）
   开局屏「懒得想？摇一个」字号 11，Canvas 绘制高只有 16px，真机手指点不准，
   用户反馈"之前点不动"。修法：onTouch 命中判定支持 hitH 上下扩展，不改绘制。
   钉死两条：(1) 引擎对 hitH 的扩展行为正确；(2) boot-dice 节点确实带 hitH。 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

globalThis.__SCREEN = { w: 390, h: 844, dpr: 1 };

let ok = 0, bad = 0;
function ck(name, cond, extra) {
  if (cond) { console.log('OK   ' + name); ok++; }
  else { console.log('FAIL ' + name + (extra != null ? ' :: ' + extra : '')); bad++; }
}
function ctx2d() {
  return new Proxy({ canvas: null, measureText: function (s) { return { width: String(s).length * 12 }; },
    createLinearGradient: function () { return { addColorStop: function () {} }; } }, {
    get: function (o, k) { return k in o ? o[k] : function () {}; },
    set: function (o, k, v) { o[k] = v; return true; }
  });
}
function makeCanvas() { const c = { width: 0, height: 0 }; c.getContext = function () { return (c._ctx = c._ctx || ctx2d()); }; return c; }

/* 真机环境：window/document 只读 undefined */
['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
globalThis.wx = globalThis.wx || {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  onShow: function () {}, onHide: function () {}, onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
  getStorageSync: function () { return ''; }, setStorageSync: function () {}, removeStorageSync: function () {},
  loadImage: function () {}, request: function (o) { o.fail && o.fail({}); }, vibrateShort: function () {}, hideKeyboard: function () {}
};
require(path.join(root, 'src/adapter')).install();
const { createDocument, CLASS_MAP } = require(path.join(root, 'src/dom'));
const { createEngine } = require(path.join(root, 'src/ui'));
const shim = createDocument(globalThis.window || globalThis);
const D = shim.document;

let tapped = null;
globalThis.__diceHook = function () { tapped = 'dice'; };

/* 用垫片造真实节点树（与 rect.js 同款，避免手写裸节点坐标 NaN） */
const wrap = D.createElement('div');
wrap.style.cssText = 'padding:12px';
wrap.innerHTML = '<label>掌柜名号 <span class="boot-dice" onclick="__diceHook()">懒得想？摇一个</span></label>';
const node = shim.toNode(wrap);
const eng = createEngine(makeCanvas());
eng.beginFrame();
eng.drawRoot(node, 0);

/* 找到「摇一个」可点节点 */
let diceNode = null;
(function walk(n){
  if (!n) return;
  if (n.s && n.s.onTap && JSON.stringify(n.s.text || n.s.label || '').indexOf('摇') >= 0) diceNode = n;
  (n.c || []).forEach(walk);
})(node);
ck('摇一个节点已生成且可点', !!diceNode);
if (diceNode) {
  const cx = diceNode._x + diceNode._w / 2, cy = diceNode._y + diceNode._h / 2;
  ck('绘制高较小(<=24px)，确有加固必要', diceNode._h > 0 && diceNode._h <= 24, diceNode._h);
  ck('点绘制区正中命中', (function () { tapped = null; eng.onTouch(cx, cy); return tapped === 'dice'; })(), tapped);
  ck('点扩展区(下方6px)命中', (function () { tapped = null; eng.onTouch(cx, cy + 6); return tapped === 'dice'; })(), tapped);
  ck('点扩展区(上方6px)命中', (function () { tapped = null; eng.onTouch(cx, cy - 6); return tapped === 'dice'; })(), tapped);
  ck('命中区外(下方20px)不误触', (function () { tapped = null; eng.onTouch(cx, cy + 20); return tapped !== 'dice'; })(), tapped);
}

ck('CLASS_MAP.boot-dice.hitH >= 30', CLASS_MAP['boot-dice'] && CLASS_MAP['boot-dice'].hitH >= 30,
  CLASS_MAP['boot-dice'] && CLASS_MAP['boot-dice'].hitH);

console.log('---');
console.log('通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
