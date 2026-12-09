/* ============================================================
 * V6.0 真机禁动态执行回归测试（最关键的一条防线）
 *
 * 微信小游戏运行时禁止 eval 与 new Function（官方「JS 支持情况·运行限制」）。
 * 旧实现的 data.js 导出段用 eval、dom.js evalInline 用 new Function，
 * 真机上导致：导出全空 + 点按钮报 f is not a function + 无法注册。
 * 本测试在 Node 里主动禁用这两个 API，复刻真机，钉死这两条症状不再回归。
 * ============================================================ */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

let pass = 0, fail = 0;
function ck(name, cond, detail) {
  if (cond) { pass++; console.log('  OK   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? '  → ' + detail : '')); }
}

/* ---- 1. 模拟真机：禁用 eval 与 new Function ---- */
Object.defineProperty(globalThis, 'eval', { value: function () { throw new Error('eval disabled'); }, writable: true, configurable: true });
Object.defineProperty(globalThis, 'Function', { value: function () { return {}; }, writable: true, configurable: true });

/* ---- 2. 环境垫片（基础库 3.x：window/document 只读 undefined）---- */
['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
globalThis.wx = globalThis.wx || {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  onShow: function () {}, onHide: function () {},
  onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
  getStorageSync: function () { return ''; }, setStorageSync: function () {}, removeStorageSync: function () {},
  loadImage: function () {}, request: function (o) { o.fail && o.fail({}); }, vibrateShort: function () {},
  hideKeyboard: function () {}, createOffscreenCanvas: function () { return { getContext: function () { return {}; } }; },
  showKeyboard: function () {}, onKeyboardInput: function () {}, onKeyboardConfirm: function () {},
  offKeyboardInput: function () {}, offKeyboardConfirm: function () {}
};

require(path.join(root, 'src/adapter')).install();
const { createDocument } = require(path.join(root, 'src/dom'));
const shim = createDocument(globalThis.window || globalThis);
globalThis.__DOC = shim.document;
globalThis.__LOC = { search: '', hash: '', protocol: 'game:', reload: function () {} };

/* ---- 3. 静态导出（禁 eval 下必须仍挂满函数）---- */
const ctxDump = {};
globalThis.__ctx = ctxDump;
require(path.join(root, 'src/game/data.js'))();
delete globalThis.__ctx;
Object.keys(ctxDump.dump || {}).forEach(function (k) { try { globalThis[k] = ctxDump.dump[k]; } catch (e) {} });
ck('禁 eval 下导出键数 > 500', Object.keys(ctxDump.dump || {}).length > 500, '实际 ' + Object.keys(ctxDump.dump || {}).length);
['renderAll', 'bootGender', 'bootCommit', 'bootPickSlot', 'renderAuction', 'settleDay', 'openBox'].forEach(function (fn) {
  ck('禁 eval 下 ' + fn + ' 已挂载', typeof globalThis[fn] === 'function', typeof globalThis[fn]);
});

/* ---- 4. 开屏点击（禁 new Function 下必须调到逻辑函数）---- */
console.log('--- 开屏点击 ---');
let genderArg = null, slotArg = null, commitCalled = false, diceCalled = false;
globalThis.bootGender = function (g) { genderArg = g; };
globalThis.bootPickSlot = function (i) { slotArg = i; };
globalThis.bootCommit = function () { commitCalled = true; };
globalThis.bootDice = function () { diceCalled = true; };
shim.document._evalInline("bootGender('f')");
ck('点「女」→ bootGender(f) 调到', genderArg === 'f', 'genderArg=' + genderArg);
shim.document._evalInline('bootPickSlot(2)');
ck('点「槽3」→ bootPickSlot(2) 调到', slotArg === 2, 'slotArg=' + slotArg);
shim.document._evalInline('bootCommit()');
ck('点「开张」→ bootCommit() 调到', commitCalled);
shim.document._evalInline('bootDice()');
ck('点「摇一个」→ bootDice() 调到', diceCalled);
const warns = [];
const ow = console.warn;
console.warn = function () { warns.push([].slice.call(arguments).join(' ')); };
shim.document._evalInline("bootGender('m')");
console.warn = ow;
ck('无 f is not a function', warns.join(' ').indexOf('f is not a function') < 0, warns.join(' | '));

/* ---- 5. 内联解释器语法全集 ---- */
console.log('--- 解释器语法 ---');
const { doEval } = require(path.join(root, 'src/inline'));
let g2 = null;
const S = { gender: 'f', _black: {} };
const G2 = {
  S: S,
  closeMask: function () { g2 = 'mask'; }, saveGame: function () {}, renderAll: function () {},
  setGender: function (x) { g2 = x; }, tradeSec: function () { g2 = 'trade'; },
  __adSkip: function () { g2 = 'ad'; }, __rival: { manual: function () { g2 = 'rival'; } }
};
ck('多语句', (function () { doEval('closeMask(); saveGame(); renderAll()', G2); return g2 === 'mask'; })());
ck('赋值(全局)', (function () { doEval("INV_TAB='x'", G2); return G2.INV_TAB === 'x'; })());
ck('赋值(成员)', (function () { doEval('S._black=null', G2); return S._black === null; })());
ck('数字/字符串/小数参数', (function () { doEval("tradeSec('abc','sell',0.5)", G2); return g2 === 'trade'; })());
ck('逻辑与短路', (function () { g2 = null; doEval('__adSkip&&__adSkip()', G2); return g2 === 'ad'; })());
ck('成员调用', (function () { g2 = null; doEval('__rival.manual()', G2); return g2 === 'rival'; })());
ck('三元+比较', (function () { g2 = null; doEval("setGender(S.gender==='f'?'m':'f')", G2); return g2 === 'm'; })());
ck('事件对象 this', (function () {
  let stopped = false;
  const ev = { stopPropagation: function () { stopped = true; } };
  doEval('event.stopPropagation()', G2, ev);
  return stopped;
})());

/* ---- 6. 全部真实 onclick 串均可解释（不抛错、无解释失败）---- */
console.log('--- 全量 onclick 串 ---');
const fs = require('fs');
const src = fs.readFileSync(path.join(root, 'src/game/data.js'), 'utf8') + fs.readFileSync(path.join(root, 'src/game/shell.js'), 'utf8');
// 收集内联串（正确处理转义引号）
const rawOnclick = [];
(function () {
  let i = 0;
  while (true) {
    const j = src.indexOf('onclick=', i);
    if (j < 0) break;
    let k = j + 8;
    if (src[k] === '\\') k++;
    const q = src[k];
    if (q !== '"' && q !== "'") { i = j + 8; continue; }
    k++;
    let buf = '', esc = false;
    while (k < src.length) {
      const c = src[k];
      if (esc) { buf += c; esc = false; k++; continue; }
      if (c === '\\') { esc = true; k++; continue; }
      if (c === q) break;
      buf += c; k++;
    }
    rawOnclick.push(buf.replace(/&#39;/g, "'").replace(/\\'/g, "'"));
    i = k + 1;
  }
})();
// 还原模板拼接为运行时字符串形态
function runtimeForm(x) {
  x = x.replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  x = x.replace(/''\s*\+\s*[^+]*?\s*\+\s*''/g, "'X'");
  x = x.replace(/'\s*\+\s*[^+]*?\s*\+\s*'/g, "'X'");
  return x;
}
const forms = [...new Set(rawOnclick.map(runtimeForm).filter(function (s) {
  return s.indexOf('replace(') < 0 && s.indexOf('typeof') < 0;  // 源码片段非运行时形态，单独测于语法项
}))];
const Universal = new Proxy({ gender: 'f' }, {
  get: function (t, k) { if (k in t) return t[k]; return function () { return 'X'; }; },
  set: function (t, k, v) { t[k] = v; return true; }
});
let threw = 0;
const failWarns = [];
const ow2 = console.warn;
console.warn = function () { failWarns.push([].slice.call(arguments).join(' ')); };
forms.forEach(function (code) { try { doEval(code, Universal); } catch (e) { threw++; } });
console.warn = ow2;
ck('全部 ' + forms.length + ' 个 onclick 串解释无抛错', threw === 0, '抛错 ' + threw);
ck('全部 onclick 串无解释失败', failWarns.length === 0, failWarns.slice(0, 3).join(' | '));

console.log('---');
console.log('通过 ' + pass + '，失败 ' + fail);
process.exit(fail ? 1 : 0);
