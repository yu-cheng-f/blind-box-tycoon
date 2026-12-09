/* V6.5 布局能力回归：横向 flex / grid 网格 / 网页版色板
   这三样是「小游戏界面和网页版长得完全不一样」的根因，必须锁死：
   1) .gender 的男/女、三个存档位必须同一行
   2) .boxgrid / .lotgrid / .dex-grid 必须按 3/2/4 列排
   3) 主按钮是砖红 #c8452c（网页版 --gold），不是金色 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
globalThis.__SCREEN = { w: 390, h: 844, dpr: 1 };
globalThis.wx = globalThis.wx || {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 1 }; },
  onShow: function () {}, onHide: function () {}, onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
  getStorageSync: function () { return ''; }, setStorageSync: function () {}, loadImage: function () {},
  request: function (o) { o.fail && o.fail({}); }, vibrateShort: function () {}, hideKeyboard: function () {}
};
const { createDocument } = require(path.join(root, 'src/dom'));
const UI = require(path.join(root, 'src/ui'));
const shim = createDocument(globalThis);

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
const engine = UI.createEngine({ width: 0, height: 0, getContext: () => ctx2d() });

let pass = 0, fail = 0;
function ck(name, cond, extra) {
  if (cond) { pass++; console.log('OK   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra != null ? ' :: ' + extra : '')); }
}
function build(html) {
  const el = shim.document.createElement('div');
  el.innerHTML = html;
  const n = shim.toNode(el);
  engine.layout(n, 390);
  return n;
}
function find(n, pred, out) {
  out = out || [];
  if (!n) return out;
  if (pred(n)) out.push(n);
  (n.c || []).forEach(c => find(c, pred, out));
  return out;
}

/* 1) 性别两列 */
const g = build('<div class="field"><div class="gender">' +
  '<button class="on" id="m">男</button><button id="f">女</button></div></div>');
const gb = find(g, n => n.t === 'btn');
ck('1.1 性别只有两个按钮', gb.length === 2, gb.length);
ck('1.2 男/女同一行（y 相同）', gb.length === 2 && Math.abs(gb[0]._y - gb[1]._y) < 0.5,
  gb.map(x => x._y).join(','));
ck('1.3 男/女左右并排且等宽', gb.length === 2 && gb[1]._x > gb[0]._x + 100 &&
  Math.abs(gb[0]._w - gb[1]._w) < 1, gb.map(x => x._x + '/' + x._w).join(' '));
ck('1.4 选中态是金边（#d8b45c）', gb[0].s.borderColor === '#d8b45c', gb[0].s.borderColor);

/* 2) 三个存档位一行三列 */
const s3 = build('<div class="field"><div class="gender">' +
  '<button>槽 1 · 空</button><button>槽 2 · 空</button><button>槽 3 · 空</button></div></div>');
const sb = find(s3, n => n.t === 'btn');
ck('2.1 三个存档位同一行', sb.length === 3 && sb.every(x => Math.abs(x._y - sb[0]._y) < 0.5));
ck('2.2 三列等宽且不重叠', sb.length === 3 && sb[1]._x > sb[0]._x + sb[0]._w &&
  sb[2]._x > sb[1]._x + sb[1]._w, sb.map(x => Math.round(x._x)).join(','));

/* 3) grid 列数 */
[['boxgrid', 3], ['lotgrid', 2], ['dex-grid', 4], ['ach-grid', 3]].forEach(function (p) {
  const cells = [];
  for (let i = 0; i < 6; i++) cells.push('<div class="x">' + i + '</div>');
  const n = build('<div class="' + p[0] + '">' + cells.join('') + '</div>');
  const box = find(n, x => x.t === 'grid')[0];
  ck('3.' + p[0] + ' 是 grid 容器', !!box);
  if (box) {
    const firstRow = box.c.slice(0, p[1]);
    const sameY = firstRow.every(c => Math.abs(c._y - firstRow[0]._y) < 0.5);
    const incX = firstRow.every((c, i) => i === 0 || c._x > firstRow[i - 1]._x);
    ck('3.' + p[0] + ' 首行 ' + p[1] + ' 格并排', sameY && incX,
      firstRow.map(c => Math.round(c._x) + ',' + Math.round(c._y)).join(' | '));
    ck('3.' + p[0] + ' 第 ' + (p[1] + 1) + ' 格换行', box.c[p[1]] && box.c[p[1]]._y > firstRow[0]._y + 1);
  }
});

/* 4) .item 两端对齐：文字在左，价格被推到右边 */
const it = build('<div class="item"><span class="sub">老陈 · 鉴定</span><b class="money">2,000 文</b></div>');
const itRow = find(it, n => n.t === 'row')[0];
ck('4.1 item 是横向行', !!itRow);
if (itRow) {
  const a = itRow.c[0], b = itRow.c[itRow.c.length - 1];
  ck('4.2 右侧价格贴右边（只留内边距）', b._x + b._w >= 390 - 14, Math.round(b._x + b._w));
  ck('4.3 两段不重叠', b._x >= a._x + a._w - 0.5);
}

/* 5) 主按钮砖红，不是金色 */
const bt = build('<button class="btn" onclick="x()">签下契约 · 开张</button>');
const bb = find(bt, n => n.t === 'btn')[0];
ck('5.1 主按钮底色 = 网页版 --gold #c8452c', bb && bb.s.bg === '#c8452c', bb && bb.s.bg);
ck('5.2 主按钮文字居中', bb && bb.s.align === 'center', bb && bb.s.align);

/* 6) 建号首屏从顶部排、不是居中卡片 */
const bootHtml = '<div class="boot-in"><div class="boot-logo">箱中有宝</div>' +
  '<div class="boot-sub" id="boot-sub">签下这间仓库</div>' +
  '<div class="field"><label>主理人名号</label><input value="陈三宝"></div>' +
  '<button class="btn">签下契约 · 开张</button></div>';
const bn = build(bootHtml);
ck('6.1 首屏有副标题（textContent 文案能渲染）', find(bn, n => n.t === 'text' && /签下这间仓库/.test(n.s.text || '')).length === 1);
ck('6.2 表单在标题下方、纵向递增', (function () {
  const logo = find(bn, n => /箱中有宝/.test(n.s.text || ''))[0];
  const input = find(bn, n => n.t === 'btn')[0];
  return logo && input && input._y > logo._y;
})());

console.log('---');
console.log('通过 ' + pass + '，失败 ' + fail);
process.exit(fail ? 1 : 0);
