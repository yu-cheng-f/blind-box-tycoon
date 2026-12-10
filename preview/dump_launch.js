/* 导出登录屏（登录 / 注册两面板）的真实布局坐标，供 PIL 出图核对版式。 */
'use strict';
const fs = require('fs');
const path = require('path');
const root = '/workspace/wx-minigame';

const SW = +(process.env.SW || 390), SH = +(process.env.SH || 844);
const PANEL = process.env.PANEL || 'login';
globalThis.__SCREEN = { w: SW, h: SH, dpr: 1 };
const _st = {};
globalThis.wx = {
  getSystemInfoSync: () => ({ windowWidth: SW, windowHeight: SH, pixelRatio: 1 }),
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
      const fs2 = m[1] ? +m[1] : 14;
      let w = 0;
      for (const ch of String(s)) w += /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? fs2 : fs2 * 0.56;
      return { width: w };
    }
  };
  return new Proxy(base, { get(o, k) { return k in o ? o[k] : function () {}; }, set(o, k, v) { o[k] = v; return true; } });
}
const engine = UI.createEngine({ width: 0, height: 0, getContext: () => ctx2d(), createImage: () => ({}) });

function flatten(n, acc) {
  if (!n) return acc;
  acc.push({
    t: n.t, x: n._x, y: n._y, w: n._w, h: n._h,
    text: n.t === 'btn' ? (n.s.label || '') : (n.s.text || ''),
    lines: n.s.lines || null,
    fontSize: n.s.fontSize || 0, color: n.s.color || '', align: n.s.align || 'left',
    bg: n.s.bg || '', borderColor: n.s.borderColor || '', borderWidth: n.s.borderWidth || 0,
    radius: n.s.borderRadius || 0, padX: n.s.paddingX != null ? n.s.paddingX : (n.s.padding || 0),
    padY: n.s.paddingY != null ? n.s.paddingY : (n.s.padding || 0),
    bold: n.s.fontWeight === 'bold'
  });
  (n.c || []).forEach(c => flatten(c, acc));
  return acc;
}

const W = engine.W, H = engine.H;
globalThis.appStart();
globalThis.lawOk();
if (PANEL === 'reg') globalThis.toReg();
else globalThis.toLogin();

const node = shim.toNode(shim.document.getElementById('launch').children[0]);
const cw = Math.min(W - 48, 420);
const offX = (W - cw) / 2;
const SAFE_TOP = SH >= 667 ? 47 : 0;
engine.layout(node, cw);
const topY = SAFE_TOP + 24, botY = H - 28;
let top = Math.max(topY, topY + (botY - topY - node._h) * 0.42);
if (top + node._h > botY) top = Math.max(topY, botY - node._h);
engine.beginFrame('#171009');
engine.paint(node, offX, top);
const layout = flatten(node, []);

fs.writeFileSync(path.join(__dirname, 'layout_launch.json'), JSON.stringify({
  W, H, panel: PANEL, top: top, h: node._h, safeTop: SAFE_TOP, nodes: layout
}, null, 1));
console.log('launch layout ok  panel=' + PANEL, 'nodes:', layout.length, 'h=', Math.round(node._h), 'top=', Math.round(top));
process.exit(0);
