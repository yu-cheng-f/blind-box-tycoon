/* 回归：交易所标签点不动 / 包裹雨下完卡几秒才结算 / 买卖弹层排版乱
 * 1) INV_TAB 是 data.js 闭包内的 let，内联 onclick 的解释器只读写 globalThis，
 *    旧写法 onclick="INV_TAB='fund'; renderAll()" 改的是全局同名变量，页面标签永远停在股票；
 *    且房产分支 S.estMkt 在新档未初始化，切过去会 undefined.theme/reading 'flat' 直接崩。
 *    修：setInvTab(t) 导出到全局统一改状态+重绘；新档/renderInvest 兜底 S.estMkt = {}。
 * 2) 包裹雨 watcher 里 !document.querySelector('.rain-box:not(.got)') 在 Canvas 模式下永远拿到
 *    兜底桩对象（truthy），条件恒假 → 只能等 total*760+7000 的兜底定时器，最后一盒落地后还干等。
 *    修：统一 rainApi() 取 Canvas 接口，Canvas 模式只看 api.done()；done() 不再等飘字；
 *    最后一盒生成当拍就置 allSpawned。
 * 3) 买卖弹层 .tr-quick / .tr-inline / .tf-* 等类在 CLASS_MAP 里全缺失：
 *    「¼ 半 全」走默认主按钮 → 三块砖红通栏巨砖竖叠；<small> 不缩小和价格一样大。
 *    修：补映射 + tr-quick/tr-inline 内的按钮/输入框专用样式 + <small> 块级小灰字。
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
const dataSrc = fs.readFileSync(path.join(root, 'src/game/data.js'), 'utf8');
const rainSrc = fs.readFileSync(path.join(root, 'src/rainfx.js'), 'utf8');

/* ---------- 静态约束 ---------- */
(function staticChecks() {
  ck('data.js 定义并导出 setInvTab', /function setInvTab\(t\)/.test(dataSrc) && /d\.setInvTab=setInvTab/.test(dataSrc));
  ck('交易所标签 onclick 改走 setInvTab', /onclick="setInvTab\(/.test(dataSrc) && !/onclick="INV_TAB=/.test(dataSrc));
  ck('新档与 renderInvest 兜底 S.estMkt', /S\.estMkt = \{\}/.test(dataSrc) && /function renderInvest\(\)\{[\s\S]{0,200}S\.estMkt = S\.estMkt \|\| \{\}/.test(dataSrc));
  ck('包裹雨统一走 rainApi()，不再拿 querySelector 的兜底桩判空',
    /function rainApi\(\)/.test(dataSrc) && /const fxMode = !!api;/.test(dataSrc) && !/!document\.querySelector\('\.rain-box:not\(\.got\)'\)\s*&&/.test(dataSrc));
  ck('rainfx done() 只看箱子，不等 +1 飘字', /function done\(\) \{ return boxes\.length === 0; \}/.test(rainSrc));
  ck('dom.js 补了 tr-quick / tr-inline / tf-row 映射',
    /'tr-quick':\s*\{\s*dir:\s*'row'/.test(domSrc) && /'tr-inline':\s*\{\s*dir:\s*'row'/.test(domSrc) &&
    /'tf-row':\s*\{\s*dir:\s*'row'/.test(domSrc));
  ck('tr-quick 内 button 走透明小按钮', /indexOf\('tr-quick'\) >= 0\) \{[\s\S]{0,320}bg: 'transparent', color: '#c8b88a'/.test(domSrc));
  ck('tr-inline 内 input 透明右对齐 flex:1', /const inTr = !!\(el\.parent[\s\S]{0,400}flex: inTr \? 1 : undefined/.test(domSrc));
  ck('<small> 作为块级注脚缩小变灰', /const isSmall = c\.tag === 'small'/.test(domSrc) && /isSmall && out\.length\) out\.push\(\{ t: '\\n'/.test(domSrc));
})();

/* ---------- 运行时：买卖弹层排版 ---------- */
(function tradeRuntime() {
  function noopCtx() {
    return new Proxy({}, {
      get(t, k) {
        if (k === 'measureText') return () => ({ width: 10 });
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
    '<div class="box">' +
      '<div class="price">15.28<small>现价 · 数字互联</small></div>' +
      '<div class="tr-wrap">' +
        '<div class="tr-kv"><span>可用现金</span><b>¥5,000</b></div>' +
        '<div class="tr-inline"><span>¥</span><input id="tr-amt" type="number" value="1250"></div>' +
        '<div class="tr-quick"><button onclick="tradeSetAmt(\'x\',\'buy\',0.25)">¼</button><button>半</button><button>全</button></div>' +
        '<div class="tr-prev" id="tr-prev">成交价 <b>15.29</b> 可买 <b>81.42</b> 股</div>' +
      '</div>' +
    '</div>';
  const rootNode = shim.toNode(host.children[0]);
  const eng = UI.createEngine({ getContext: () => noopCtx(), width: 0, height: 0 });
  eng.beginFrame('#000');
  eng.drawRoot({ t: 'col', s: {}, c: [rootNode], _x: 0, _y: 0, _w: 390, _h: 700 }, 0);

  const btns = [];
  const richs = [];
  (function walk(n, d) {
    if (!n || d > 12) return;
    if (n.t === 'btn' && ['¼', '半', '全'].indexOf(n.s && n.s.label) >= 0) btns.push(n);
    if (n.t === 'rich') richs.push(n);
    (n.c || []).forEach(c => walk(c, d + 1));
  })(rootNode, 0);
  ck('¼/半/全 渲染为三个并排小按钮', btns.length === 3 &&
    btns[0]._ay === btns[1]._ay && btns[1]._ay === btns[2]._ay &&
    btns.every(b => b._w < 130 && b._h < 40),
    JSON.stringify(btns.map(b => ({ l: b.s.label, x: Math.round(b._ax), y: Math.round(b._ay), w: Math.round(b._w), h: Math.round(b._h) }))));
  ck('快捷按钮不再走默认砖红主按钮底色', btns.length === 3 && btns.every(b => b.s.bg === 'transparent' && b.s.borderWidth === 1),
    btns[0] && btns[0].s.bg);

  let inp = null;
  (function walk(n, d) {
    if (!n || inp || d > 12) return;
    if (n.t === 'btn' && n.s && (n.s.flex === 1) && n.s.bg === 'transparent' && n.s.borderWidth === 0) inp = n;
    (n.c || []).forEach(c => walk(c, d + 1));
  })(rootNode, 0);
  ck('tr-inline 输入框透明无框、flex:1 撑满该行', !!inp);

  const priceRich = richs.find(r => (r.s.segs || []).some(g => g.t === '15.28'));
  let smallSeg = null, hasNl = false;
  if (priceRich) {
    const segs = priceRich.s.segs;
    const i = segs.findIndex(g => g.t === '现价 · 数字互联');
    if (i > 0 && segs[i - 1].t === '\n') hasNl = true;
    smallSeg = segs.find(g => g.t === '现价 · 数字互联');
  }
  ck('<small> 紧跟换行、12px 灰字，不再和价格同字号', !!smallSeg && hasNl && smallSeg.fs === 12 && smallSeg.color === '#8f8a80',
    smallSeg ? JSON.stringify({ fs: smallSeg.fs, color: smallSeg.color, nl: hasNl }) : 'no small seg');
})();

console.log('\n结果: ' + P + ' 过 / ' + F + ' 挂');
process.exit(F ? 1 : 0);
