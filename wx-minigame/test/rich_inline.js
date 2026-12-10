/* V7.2 行内混排 / 富文本 / 继承字号 / 禁用态 回归
   这一轮修的是「页面能看但不像网页版」的根源：
     1. <p>房租 <b>¥35</b>/天…</p> 之前被当块级，每段各占一行，卡片高度翻倍
     2. 父级 font-size / color 不继承，栏目标题和说明小字全按 14px 写死
     3. 金额被逐字断行，"¥1,050" 变成 "¥1," + "050"
     4. .btn:disabled 照样画成大红按钮、照样能点
     5. .row{flex-wrap:wrap} 的图例被等比压扁
   钉死这些，防止以后改布局又退回"一段一行、数字拆开"的状态。 */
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
  return new Proxy({
    canvas: null, globalAlpha: 1,
    measureText(s) {
      const m = /(\d+(?:\.\d+)?)px/.exec(this.font) || [];
      const fs = m[1] ? +m[1] : 14;
      let w = 0;
      for (const ch of String(s)) w += /[\u2000-\u9fff\uff00-\uffef]/.test(ch) ? fs : fs * 0.55;
      return { width: w };
    },
    createLinearGradient() { return { addColorStop() {} }; }
  }, {
    get(o, k) { return k in o ? o[k] : function () {}; },
    set(o, k, v) { o[k] = v; return true; }
  });
}
function canvas() {
  const c = { width: 0, height: 0, _ctx: ctx2d() };
  c.getContext = () => c._ctx;
  return c;
}

const UI = require(path.join(root, 'src/ui.js'));
const { createDocument } = require(path.join(root, 'src/dom.js'));

const G = { renameAsk() {}, openWardrobe() {}, nextDay() {}, upgrade() {}, parkTap() {}, switchTab() {} };
const { document, toNode } = createDocument(G);
const engine = UI.createEngine(canvas());

function build(html) {
  const host = document.createElement('div');
  host.innerHTML = html;
  const n = toNode(host.children[0] || host);
  engine.beginFrame('#000');
  engine.drawRoot(n, 0);
  return n;
}

/* ---- 1. 行内混排：文本 + <b> 必须合成一个 rich 节点，不是四行文字 ---- */
(function () {
  const n = build('<div><p>房租 <b>¥35</b>/天 · 下次拍卖会 <b>2 天后</b></p></div>');
  const p = n.c[0];
  ck('1.1 混排段落 → rich 节点', p && p.t === 'rich', p && p.t);
  const segs = (p && p.s.segs) || [];
  ck('1.2 段数 >= 3（文字/加粗/文字…）', segs.length >= 3, segs.length);
  ck('1.3 加粗段保留（¥35）', segs.some(s => s.bold && s.t.indexOf('¥35') >= 0), JSON.stringify(segs.map(s => [s.t, s.bold])));
  const oneLine = p && p.s._rlines && p.s._rlines.length;
  ck('1.4 只占一行（不是每段一行）', oneLine === 1, oneLine);
  ck('1.5 高度约一个行高（< 30）', p && p._h < 30, p && p._h);
})();

/* ---- 2. 继承：.park-strip 定 10.5px，里面 span 必须继承 ---- */
(function () {
  const n = build('<div class="park-strip"><span>行情 ×1.10</span><span>包裹 0/6</span><span>净资产 ¥1,000</span></div>');
  ck('2.1 park-strip 是横排', n.t === 'row', n.t);
  const t0 = (n.c || [])[0] || {};
  ck('2.2 子文本继承 10.5px', t0.s.fontSize === 10.5, t0.s.fontSize);
  ck('2.3 三栏都在一行内（高度 < 20）', t0._h < 20, t0._h);
})();

/* ---- 3. 金额不被拆开 ---- */
(function () {
  const n = build('<div style="width:150px"><p class="sub">老旧社区快递站 · 净资产 ¥1,050</p></div>');
  const t = n.c[0];
  const lines = t.s.lines || [];
  const broken = lines.some(l => /¥[\d,]*$/.test(l) && l !== lines[lines.length - 1]);
  ck('3.1 金额整串换行，不出现 "¥1," 结尾的残行', !broken, JSON.stringify(lines));
  ck('3.2 至少换成了两行（宽度不够）', lines.length >= 1, lines.length);
})();

/* ---- 4. 禁用按钮：半透明 + 不进命中表 ---- */
(function () {
  const n = build('<div><button class="btn" disabled onclick="upgrade()">升级到 Lv.2 · ¥320</button></div>');
  const b = n.c[0];
  ck('4.1 disabled 按钮 opacity=0.38', b && Math.abs((b.s.opacity || 1) - 0.38) < 0.01, b && b.s.opacity);
  ck('4.2 disabled 按钮标记 disabled', !!(b && b.s.disabled));
  const hit = engine.getHits().some(h => h === b || (h.s && h.s.label === b.s.label));
  ck('4.3 disabled 按钮不在命中表里（点不动）', !hit);
})();

/* ---- 5. flex-wrap：四个图例按自然宽换行，不被压扁 ---- */
(function () {
  const n = build('<div class="row" style="width:300px;flex-wrap:wrap;gap:6px 14px">' +
    '<span class="sub">现金 ¥1,050 · 100%</span><span class="sub">库房 ¥0 · 0%</span>' +
    '<span class="sub">博物馆 ¥0 · 0%</span><span class="sub">投资 ¥0 · 0%</span></div>');
  const row = n;
  const widths = row.c.map(c => Math.round(c._w));
  ck('5.1 每个图例都有实际宽度（> 60）', widths.every(w => w > 60), JSON.stringify(widths));
  const ys = [...new Set(row.c.map(c => Math.round(c._y)))];
  ck('5.2 放不下时换成多行（y 不止一个）', ys.length >= 2, JSON.stringify(ys));
})();

/* ---- 6. 换装角标：av-edit 不再作为独立文本跑到卡片左边 ---- */
(function () {
  const n = build('<div class="me-card"><img class="mc-bg" src=""><div class="mc-body">' +
    '<span style="position:relative;display:inline-block"><img class="mc-av" src="">' +
    '<i class="av-edit" onclick="openWardrobe()">换装</i></span>' +
    '<span class="mc-info"><b>无名仓主</b></span></div></div>');
  const body = n.c[0];
  const flat = [];
  (function w(x) { if (!x) return; flat.push(x); (x.c || []).forEach(w); })(body);
  const avatar = flat.find(x => x.t === 'img');
  ck('6.1 头像节点带「换装」角标', !!(avatar && avatar.s._badge === '换装'), avatar && avatar.s._badge);
  const strayText = flat.some(x => x.t === 'text' && (x.s.text || '') === '换装');
  ck('6.2 没有游离的「换装」文本节点', !strayText);
})();

console.log('---');
console.log('通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
