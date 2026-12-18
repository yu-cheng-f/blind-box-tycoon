/* 回归：房产卡片排版塌成一条竖字 + 巨图占满半屏
 * 1) 房产图标 .hs-ico{width:46px;height:46px;object-fit:contain} 在 dom.js 的 CLASS_MAP 里没有映射，
 *    素材是 240×353 竖图、宽高皆空 → 落 340 兜底，渲染成 314×462 巨图把整行挤爆。
 * 2) 卡片文字区 span style="flex:1" 是 flex 子项；右侧按钮组 .row 里的 .skbtn 也是 flex:1，
 *    ui.js 的 natW('row') 跳过 flex 子项 → 按钮组自然宽恒为 0，被左侧 flex:1 吃光后按钮宽 0 看不见。
 * 3) ui.js 图片绘制只认 fit:'cover'，没有 'contain'，房产图标会被拉变形。
 */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let P = 0, F = 0;
function ck(name, cond, extra) {
  if (cond) { P++; console.log('OK   ' + name); }
  else { F++; console.log('FAIL ' + name + (extra != null ? ' :: ' + extra : '')); }
}

const domSrc = fs.readFileSync(path.join(root, 'src/dom.js'), 'utf8');
const uiSrc = fs.readFileSync(path.join(root, 'src/ui.js'), 'utf8');

/* ---------- 静态约束 ---------- */
(function staticChecks() {
  ck('dom.js CLASS_MAP 给 .hs-ico 钉 46×46 contain 且不参与 flex 分配',
    /'hs-ico':\s*\{\s*width:\s*46,\s*height:\s*46,[^}]*fit:\s*'contain'[^}]*flex:\s*0/.test(domSrc));
  ck('ui.js 图片绘制支持 fit:contain（整图缩进方框不裁不拉扁）',
    /s\.fit === 'contain'/.test(uiSrc) && /Math\.min\(n\._w \/ iw0, n\._h \/ ih0\)/.test(uiSrc));
  const iNat = uiSrc.indexOf('function natW');
  const iRow = uiSrc.indexOf("case 'row':", iNat);
  const rowSeg = uiSrc.slice(iRow, iRow + 700);
  ck('natW(row) 不再跳过 flex:1 子项（否则按钮组自然宽恒 0）',
    rowSeg.indexOf("case 'row'") >= 0 && rowSeg.indexOf('.flex || 0) > 0') < 0 && rowSeg.indexOf('natW(k, cap)') >= 0,
    rowSeg.slice(0, 140));
  const iMin = uiSrc.indexOf('function minW');
  const iRow2 = uiSrc.indexOf("case 'row':", iMin);
  const rowSeg2 = uiSrc.slice(iRow2, iRow2 + 300);
  ck('minW(row) 同步计入 flex 子项', rowSeg2.indexOf('.flex || 0) > 0') < 0 && rowSeg2.indexOf('minW(k, cap)') >= 0,
    rowSeg2.slice(0, 140));
})();

/* ---------- 运行时：房产卡片布局 ---------- */
(function estateRuntime() {
  function noopCtx() {
    return new Proxy({}, {
      get(t, k) {
        if (k === 'measureText') return (x) => ({ width: String(x).length * 10 });
        if (k === 'createLinearGradient') return () => ({ addColorStop() {} });
        return () => {};
      },
      set() { return true; }
    });
  }
  globalThis.__SCREEN = { w: 390, h: 780, dpr: 1 };
  const { createDocument } = require('../src/dom.js');
  const UI = require('../src/ui.js');
  const shim = createDocument({});
  const host = shim.document.createElement('div');
  host.innerHTML =
    '<div class="card">' +
      '<div class="item" style="gap:10px">' +
        '<img class="hs-ico" src="pkg-img/hs1.jpg" alt="">' +
        '<span style="flex:1;min-width:0"><b>单间公寓</b> <span class="sub">低价入门 · 租金低 · 空置率极低</span><br>' +
          '<span class="sub">市价 ¥8.00万 · 日租 ¥60–¥90 · 空置率 8%</span></span>' +
        '<span class="row" style="gap:4px"><button class="skbtn" onclick="buyConfirmEstate(\'flat\')">买</button></span>' +
      '</div>' +
    '</div>';
  const rootNode = shim.toNode(host.children[0]);
  const eng = UI.createEngine({ getContext: () => noopCtx(), width: 0, height: 0 });
  eng.beginFrame('#000');
  eng.drawRoot({ t: 'col', s: {}, c: [rootNode], _x: 0, _y: 0, _w: 390, _h: 700 }, 0);

  const nodes = { img: null, col: null, row: null, btn: null };
  (function walk(n) {
    if (!n) return;
    if (n.t === 'img') nodes.img = n;
    if (n.t === 'btn') nodes.btn = n;
    if (n.t === 'row') nodes.row = n;
    if (n.t === 'col' && n.s && n.s.flex === 1) nodes.col = n;
    (n.c || []).forEach(walk);
  })(rootNode);

  ck('房产图标 46×46 contain，不再落 340 兜底变巨图',
    nodes.img && nodes.img._w === 46 && nodes.img._h === 46 && nodes.img.s.fit === 'contain',
    nodes.img && JSON.stringify({ w: nodes.img._w, h: nodes.img._h, fit: nodes.img.s.fit }));
  ck('中间文字列 flex:1 拿到合理宽度（不再被压成 0 宽竖排）',
    nodes.col && nodes.col._w >= 220 && nodes.col._ax === 70,
    nodes.col && JSON.stringify({ x: nodes.col._ax, w: nodes.col._w }));
  ck('右侧「买」按钮可见且在屏内（宽 > 0，右缘不出屏）',
    nodes.btn && nodes.btn._w >= 20 && nodes.btn._h >= 30 && nodes.btn._ax + nodes.btn._w <= 390,
    nodes.btn && JSON.stringify({ x: nodes.btn._ax, w: nodes.btn._w, h: nodes.btn._h }));
  ck('按钮组与文字列不重叠', nodes.row && nodes.col && nodes.row._ax >= nodes.col._ax + nodes.col._w,
    nodes.row && nodes.col && JSON.stringify({ colRight: nodes.col._ax + nodes.col._w, rowX: nodes.row._ax }));
})();

console.log('\nRESULT ' + P + ' passed, ' + F + ' failed');
if (F) process.exit(1);
