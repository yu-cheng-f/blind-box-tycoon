/* integration.js —— 整合冒烟：静态骨架 + DOM 垫片 + 9100 行真实逻辑层一起跑
 * 通过标准：#quick 快速开局跑通 newGame→renderAll→场景渲染，无未捕获异常 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

let P = 0, F = 0;
function ck(name, cond, extra) {
  if (cond) { P++; console.log('OK  ', name); }
  else { F++; console.log('FAIL', name, extra != null ? String(extra).slice(0, 160) : ''); }
}

/* ---------- 浏览器全局 stub ---------- */
const storage = {};
Object.defineProperty(globalThis, 'localStorage', { value: {
  getItem: k => (k in storage ? storage[k] : null),
  setItem: (k, v) => { storage[k] = String(v); },
  removeItem: k => { delete storage[k]; }
}, configurable: true });
Object.defineProperty(globalThis, 'navigator', { value: { vibrate() {}, userAgent: 'node-harness' }, configurable: true });
globalThis.location = { hash: '#quick', search: '', protocol: 'file:', reload() {} };
globalThis.requestAnimationFrame = fn => setTimeout(fn, 16);
globalThis.performance = globalThis.performance || { now: () => Date.now() };
const window = new Proxy({
  innerWidth: 412, innerHeight: 915,
  addEventListener() {}, removeEventListener() {}, scrollTo() {},
  webkitAudioContext: function () { return { createOscillator: () => ({ connect() {}, start() {}, stop() {}, frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, type: '' }), createGain: () => ({ connect() {}, gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, disconnect() {} }), destination: {}, currentTime: 0, state: 'running' }; }
}, {
  set(t, k, v) { t[k] = v; if (typeof v === 'function' || typeof v === 'object') globalThis[k] = v; return true; }
});
globalThis.window = window;

/* ---------- DOM 垫片 ---------- */
const { createDocument } = require('../src/dom.js');
const shim = createDocument(window);            /* G 之后会灌进 window */
globalThis.document = shim.document;
globalThis.$ = shim.$;

/* 静态骨架：H5 里 <div id="app">…</div> 那 33 个 id */
const SHELL = require('../src/game/shell.js');
shim.document.body.innerHTML = SHELL;
ck('静态骨架挂载（33 个 id 可查）', !!shim.document.getElementById('scene-hall') && !!shim.document.getElementById('mask-box'));

/* ---------- 加载 data.js（作用域导出） ---------- */
const ctx = {};
globalThis.__ctx = ctx;
require('../src/game/data.js')();
delete globalThis.__ctx;
ck('data.js 作用域导出 ≥ 300 个符号', ctx.dump && Object.keys(ctx.dump).length >= 300, ctx.dump && Object.keys(ctx.dump).length);
for (const k of Object.keys(ctx.dump)) {
  if (!(k in window)) { try { window[k] = ctx.dump[k]; } catch (e) { globalThis[k] = ctx.dump[k]; } }
}
ck('renderAll 已挂全局', typeof globalThis.renderAll === 'function');
ck('money/netWorth 已挂全局', typeof globalThis.money === 'function' && typeof globalThis.netWorth === 'function');

/* ---------- 依序加载逻辑块（IIFE 自动执行） ---------- */
const logicFiles = fs.readdirSync(path.join(__dirname, '../src/game')).filter(f => /^logic_\d+\.js$/.test(f)).sort();
const loadErrors = [];
for (const f of logicFiles) {
  try { require('../src/game/' + f); }
  catch (e) { loadErrors.push(f + ': ' + e.message); }
}
ck('logic 块加载顺序 ' + logicFiles.join(','), loadErrors.length === 0, loadErrors);
ck('模块插槽层就绪（window.G）', globalThis.G && Array.isArray(globalThis.G.seq));
ck('Bridge 就绪（window.Bridge）', globalThis.Bridge && typeof globalThis.Bridge.state === 'function');

/* ---------- #quick 已自启：S 存在且已进游戏 ---------- */
const S = ctx.dump.S;
ck('#quick 自动开局（S 存在）', S && typeof S.day === 'number', S && S.day);
ck('开局资源在合理区间（受手气卡系数影响）', S && S.money >= 300 && S.money <= 5000, S && S.money);

/* ---------- renderAll 全场景渲染 ---------- */
const renderErrors = [];
const sceneIds = ['hall', 'market', 'ach', 'courier', 'auction', 'museum', 'store', 'invest', 'me'];
for (const id of sceneIds) {
  try {
    window.switchTab(id); renderAll_safe();
  } catch (e) { renderErrors.push(id + ': ' + (e && e.message)); }
}
function renderAll_safe() { try { window.renderAll(); } catch (e) { renderErrors.push('renderAll: ' + e.message); } }
ck('九场景 renderAll 无异常', renderErrors.length === 0, renderErrors);

/* scene-hall 已被渲染层写入内容 */
const hall = shim.document.getElementById('scene-hall');
ck('园区场景已产出 HTML', hall.innerHTML.indexOf('园区') >= 0 || hall.children.length > 0, hall.innerHTML.slice(0, 80));

/* ---------- toNode 转换（真实渲染产物 → ui 节点树） ---------- */
/* 上一段循环停在最后一个 tab（me），hall 处于 hide 状态会折叠成空节点，
   这里切回 hall 再转换——顺带验证 toggle(cls,true/false) 的显隐语义是对的 */
try { window.switchTab('hall'); } catch (e) {}
let nodeErr = null, nodeRoot = null;
try { nodeRoot = shim.toNode(hall.children.length ? hall : shim.document.getElementById('mask-box')); }
catch (e) { nodeErr = e.message; }
ck('toNode 转换真实场景不炸', !nodeErr, nodeErr);
ck('toNode 产出有内容的树', nodeRoot && (nodeRoot.c.length > 0 || nodeRoot.t === 'text'));

/* ---------- 弹层流程：openMapPicker / showBoot ---------- */
let maskErr = null;
try { window.openMapPicker(); } catch (e) { maskErr = e.message; }
ck('openMapPicker 弹层不炸', !maskErr, maskErr);
const maskBox = shim.document.getElementById('mask-box');
ck('弹层内容已写入（地图选择）', maskBox.innerHTML.length > 20, maskBox.innerHTML.slice(0, 60));
try { window.closeMask(); } catch (e) { maskErr = e.message; }
ck('closeMask 不炸', !maskErr, maskErr);

/* ---------- 存档读写走垫片 localStorage ---------- */
ck('存档已写入 localStorage', Object.keys(storage).some(k => /save|slot|bbt/i.test(k)), Object.keys(storage));

console.log(`\n${P} passed, ${F} failed`);
process.exit(F ? 1 : 0);
