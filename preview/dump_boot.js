/* 导出「建号/开张」首屏的真实布局坐标，供 PIL 出图对比网页版。 */
'use strict';
const fs = require('fs');
const path = require('path');
const root = '/workspace/wx-minigame';

const SW = +(process.env.SW || 390), SH = +(process.env.SH || 844);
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
engine.beginFrame('#1c150c');

/* 可选：模拟已登录（WHO=名号），验证开局表单不再问第二遍名号 */
if (process.env.WHO) {
  const D = shim.document;
  globalThis.toReg();
  D.getElementById('reg-name').value = process.env.WHO;
  D.getElementById('reg-pass').value = '888888';
  D.getElementById('reg-pass2').value = '888888';
  globalThis.doReg();
}
/* 建号屏（forceCreate：不走"已有存档直接进"） */
globalThis.showBoot('create', 0);
const bootNode = shim.toNode(shim.document.getElementById('boot').children[0]);
const cw = Math.min(W - 32, 520);
const offX = (W - cw) / 2;
engine.beginFrame('#1c150c');
const SAFE_TOP = 47;
engine.layout(bootNode, cw);
let top = SAFE_TOP + 26;
if (bootNode._h > H - top - 34) top = Math.max(SAFE_TOP + 8, H - 34 - bootNode._h);
engine.paint(bootNode, offX, top);
const bootLayout = flatten(bootNode, []);

fs.writeFileSync(path.join(__dirname, 'layout.json'), JSON.stringify({
  W, H, screen: 'boot', bootTop: top, bootH: bootNode._h, boot: bootLayout
}, null, 1));
console.log('boot layout ok  nodes:', bootLayout.length, 'h=', Math.round(bootNode._h), 'top=', Math.round(top), 'cw=', cw);
process.exit(0);
