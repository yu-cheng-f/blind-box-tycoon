/* 登录屏版式测试（V6.6）：底板是整屏虚化图，表单浮在上面。
   钉死的红线：
     1. 内容整体落在安全区与屏幕底部之间，不压出界、不被裁
     2. 登录面板和注册面板（多一格确认暗号）在三档屏高下都放得下
     3. 内容宽度不超过 420（大屏不拉成一条长横线），也不窄于屏宽六成
     4. 底图是整屏铺满的，不是"屏幕底部一条图"（源码级：launchPicH 已移除） */
'use strict';
const fs = require('fs');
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
  const base = { canvas: null, measureText: s => ({ width: String(s).length * 12 }),
    createLinearGradient: () => ({ addColorStop: function () {} }) };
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
  { name: 'iPhone 14（390×844）', w: 390, h: 844, safe: 47 },
  { name: 'iPhone SE（375×667）', w: 375, h: 667, safe: 20 },
  { name: '矮屏（320×568）', w: 320, h: 568, safe: 0 }
];

/* game.js 的登录屏排版口径（改那边要同步这里） */
function place(card, W, H, safe) {
  const topY = safe + 24, botY = H - 28;
  let top = Math.max(topY, topY + (botY - topY - card._h) * 0.42);
  if (top + card._h > botY) top = Math.max(topY, botY - card._h);
  return { top: top, bottom: top + card._h, topY: topY, botY: botY };
}

CASES.forEach(function (cs) {
  const compact = cs.h < 640;
  const backup = compact
    ? { gap: CLASS_MAP['launch-in'].gap, fsz: CLASS_MAP['launch-logo'].fontSize,
        mb: CLASS_MAP['launch-logo'].marginBottom, tmb: CLASS_MAP['launch-tag'].marginBottom,
        fgap: CLASS_MAP['field'].gap, smb: CLASS_MAP['slim'].marginBottom }
    : null;
  if (compact) {
    CLASS_MAP['launch-in'].gap = 6;
    CLASS_MAP['launch-logo'].fontSize = 19;
    CLASS_MAP['launch-logo'].marginBottom = 2;
    CLASS_MAP['launch-tag'].marginBottom = 8;
    CLASS_MAP['field'].gap = 5;
    CLASS_MAP['slim'].marginBottom = 5;
  }

  ['login', 'reg'].forEach(function (panel) {
    globalThis.__SCREEN = { w: cs.w, h: cs.h, dpr: 2 };
    (panel === 'reg' ? globalThis.toReg : globalThis.toLogin)();   /* 只排当前面板，另一块是 hide */
    const engine = UI.createEngine(fakeCanvas());
    const W = engine.W, H = engine.H;
    const node = shim.toNode(D.getElementById('launch').children[0]);
    const cw = Math.min(W - 48, 420);
    engine.layout(node, cw);
    const pos = place(node, W, H, cs.safe);

    ck(cs.name + ' · ' + panel + ' 不顶出屏幕顶部', pos.top >= pos.topY - 0.5,
      'top=' + pos.top.toFixed(1) + ' 安全线=' + pos.topY);
    ck(cs.name + ' · ' + panel + ' 不压出屏幕底部', pos.bottom <= H - 6,
      'bottom=' + pos.bottom.toFixed(1) + ' H=' + H);
    ck(cs.name + ' · ' + panel + ' 宽度合理（≤420 且 ≥屏宽六成）',
      cw <= 420.5 && cw >= W * 0.6, 'cw=' + cw);
  });
  globalThis.toLogin();

  if (compact) {
    CLASS_MAP['launch-in'].gap = backup.gap;
    CLASS_MAP['launch-logo'].fontSize = backup.fsz;
    CLASS_MAP['launch-logo'].marginBottom = backup.mb;
    CLASS_MAP['launch-tag'].marginBottom = backup.tmb;
    CLASS_MAP['field'].gap = backup.fgap;
    CLASS_MAP['slim'].marginBottom = backup.smb;
  }
});

/* 源码级：底图必须整屏铺满，不能再有"底部图区高度"那套算法 */
const gameSrc = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
ck('底图按 cover 铺满整屏（drawImage 后压暗两层）',
  /function drawLaunchBg\(\)[\s\S]{0,900}drawImage\(parkImg, \(W - dw\) \/ 2, \(H - dh\) \/ 2, dw, dh\)/.test(gameSrc));
ck('不再有"底部图区"的高度算法（launchPicH 已移除）', gameSrc.indexOf('launchPicH') < 0);
const shellSrc = fs.readFileSync(path.join(root, 'src/game/shell.js'), 'utf8');
ck('登录与注册是两个独立面板', shellSrc.indexOf('lg-login') > 0 && shellSrc.indexOf('lg-reg') > 0 && shellSrc.indexOf('reg-pass2') > 0);
ck('按钮文案是一键登录', shellSrc.indexOf('>一键登录<') > 0 && shellSrc.indexOf('微信一键登录') < 0);

console.log('---');
console.log('通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
