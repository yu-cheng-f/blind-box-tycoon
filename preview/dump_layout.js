/* 导出启动屏/忠告弹窗的真实布局坐标（布局由 ui.js 引擎算，绘制交给 PIL）。
   产出 layout.json：每个节点的绝对 x/y/w/h 与样式，供 preview_paint.py 出图。 */
'use strict';
const fs = require('fs');
const path = require('path');
const root = '/workspace/wx-minigame';

globalThis.__SCREEN = { w: 390, h: 844, dpr: 1 };
const _st = {};
globalThis.wx = {
  getSystemInfoSync: () => ({ windowWidth: 390, windowHeight: 844, pixelRatio: 1 }),
  onShow() {}, onHide() {}, onTouchStart() {}, onTouchMove() {}, onTouchEnd() {},
  getStorageSync: k => (k in _st ? _st[k] : ''), setStorageSync: (k, v) => { _st[k] = v; },
  removeStorageSync: k => { delete _st[k]; }, getStorageInfoSync: () => ({ keys: Object.keys(_st) }),
  loadImage() {}, request(o) { o.fail && o.fail({}); }, vibrateShort() {}, hideKeyboard() {}
};
require(root + '/src/adapter').install();
const UI = require(root + '/src/ui');
const { createDocument } = require(root + '/src/dom');
const shim = createDocument(globalThis);
globalThis.__DOC = shim.document;
globalThis.__LOC = { search: '', hash: '', protocol: 'game:', reload() {} };
const dump = {};
globalThis.__ctx = dump;
require(root + '/src/game/data.js')();
delete globalThis.__ctx;
Object.keys(dump.dump || {}).forEach(k => { try { globalThis[k] = dump.dump[k]; } catch (e) {} });
shim.document.body.innerHTML = require(root + '/src/game/shell');

function ctx2d() {
  const base = {
    canvas: null, font: '14px sans-serif',
    measureText(s) {
      const m = /(\d+(?:\.\d+)?)px/.exec(this.font) || [];
      const fs = m[1] ? +m[1] : 14;
      let w = 0;
      for (const ch of String(s)) w += /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? fs : fs * 0.56;
      return { width: w };
    }
  };
  return new Proxy(base, { get(o, k) { return k in o ? o[k] : function () {}; }, set(o, k, v) { o[k] = v; return true; } });
}
const engine = UI.createEngine({ width: 0, height: 0, getContext: () => ctx2d(), createImage: () => ({}) });

function flatten(n, acc, ox, oy) {
  if (!n) return acc;
  const x = n._x, y = n._y;   /* draw() 已把绝对坐标写回 _x/_y，别再叠加父偏移 */
  acc.push({
    t: n.t, x, y, w: n._w, h: n._h,
    text: n.t === 'btn' ? (n.s.label || '') : (n.s.text || ''),
    lines: n.s.lines || null,
    fontSize: n.s.fontSize || 0, color: n.s.color || '', align: n.s.align || 'left',
    bg: n.s.bg || '', borderColor: n.s.borderColor || '', borderWidth: n.s.borderWidth || 0,
    radius: n.s.borderRadius || 0, padding: n.s.padding || 0, bold: n.s.fontWeight === 'bold'
  });
  (n.c || []).forEach(c => flatten(c, acc, x, y));
  return acc;
}

globalThis.appStart();
const lawNode = shim.toNode(shim.document.getElementById('law-in'));
engine.beginFrame('#1c150c');
engine.mask(lawNode);
const lawLayout = flatten(lawNode, [], 0, 0);

globalThis.lawOk();
const launchNode = shim.toNode(shim.document.getElementById('launch').children[0]);
const W = engine.W, H = engine.H;
const picH = Math.min(H * 0.44, W * 1036 / 760);
const picTop = H - picH;
engine.beginFrame('#1c150c');
const SAFE_TOP = 47;   /* 预览按 iPhone 刘海机 */
engine.drawInset(launchNode, 26, h => {
  const avail = picTop - 14, low = SAFE_TOP + 18;
  let ty = Math.max(low, (avail - h) / 2);
  if (ty + h > avail) ty = Math.max(low, avail - h);
  return ty;
});
const launchLayout = flatten(launchNode, [], 0, 0);

fs.writeFileSync(path.join(__dirname, 'layout.json'), JSON.stringify({
  W, H, picTop, picH, law: lawLayout, launch: launchLayout
}, null, 1));
console.log('layout.json ok  nodes:', lawLayout.length, launchLayout.length);
process.exit(0);
