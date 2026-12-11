/* 博物馆「展签与来历」开关 + 正文内 tag 的回归。
 *
 * 真机 bug：博物馆页那个开关点不动。
 * 根因：它原本是塞在「每日门票 ¥176 · 逐件递减」这个 <p> 末尾的一个
 *      <span class="tag">，而 .tag 在 dom.js 里一律按块级处理 ——
 *      标签被挤出文字流、掉到下一行，只剩 16px 高、107px 宽，
 *      手指根本戳不中（真机上就是"点了没反应"）。
 * 修法：
 *   (1) renderMuseum 里把开关提成独立的 .item 整行，整行可点（≥40px）；
 *   (2) dom.js 允许「紧挨正文」的 tag 作为 chip 段留在文字流里（孤立 tag 仍是块级），
 *       顺便修好「…逐件递减 [展签 开]」这种行内小胶囊被挤掉行的问题。
 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
const fs = require('fs');
['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
globalThis.wx = globalThis.wx || {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  onShow: function () {}, onHide: function () {}, onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
  getStorageSync: function () { return ''; }, setStorageSync: function () {}, loadImage: function () {},
  request: function (o) { o.fail && o.fail({}); }, vibrateShort: function () {}, hideKeyboard: function () {}
};

let ok = 0, bad = 0;
function t(name, fn) {
  try { fn(); console.log('OK   ' + name); ok++; }
  catch (e) { console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; }
}
function assert(c, m) { if (!c) throw new Error(m || '断言失败'); }

require(path.join(root, 'src/adapter')).install();
const { createDocument } = require(path.join(root, 'src/dom'));
const { document, toNode } = createDocument(globalThis.window || globalThis);

const SRC = fs.readFileSync(path.join(root, 'src/game/data.js'), 'utf8');

/* ---- 1. 源码契约：展签开关是整行，不再是段落里的小标签 ---- */
t('源码契约：展签开关是独立整行 .item', function () {
  assert(/class="item" onclick="loreToggle\(\)"/.test(SRC),
    'renderMuseum 里没有「整行可点的展签开关」');
  assert(!/class="tag[^"]*"[^>]*onclick="loreToggle\(\)"/.test(SRC),
    '展签还是塞在段落里的 16px 小标签');
});

/* ---- 2. 节点层：整行开关带 onTap，且左右两栏 ---- */
t('节点层：展签行带 onTap、含左右两个子项', function () {
  document.body.innerHTML =
    '<section id="scene-museum"><div class="card">' +
      '<div class="item" onclick="loreToggle()">' +
        '<span>展签与来历 <span class="sub">· 关掉只留估值</span></span>' +
        '<span class="tag y">开</span>' +
      '</div>' +
    '</div></section>';
  const row = document.body.querySelector('.item');
  assert(row && row._onclick === 'loreToggle()', 'item 的 onclick 没解析出来');
  const n = toNode(row);
  assert(n && n.t === 'row', '展签行没排成横排，实际是 ' + (n && n.t));
  assert(typeof n.s.onTap === 'function', '展签行没有 onTap，整行点不动');
  assert(n.c && n.c.length === 2, '展签行应有「标题 + 状态胶囊」两项，实际 ' + (n.c && n.c.length));
});

/* ---- 3. 正文中间的 tag 变 chip 段，不再独占一行 ---- */
t('正文里的 tag 留在文字流里（chip 段）', function () {
  document.body.innerHTML =
    '<section><p id="p1">每日门票 ¥176 · 逐件递减 <span class="tag" onclick="loreToggle()">展签 开</span></p></section>';
  const p = document.getElementById('p1');
  const n = toNode(p);
  /* p 本身是纵向容器，正文那条 rich 在它的子节点里 */
  const rich = n.t === 'rich' ? n : (n.c || []).filter(function (x) { return x.t === 'rich'; })[0];
  assert(!!rich, '段落里没合成富文本，子节点=' + (n.c || []).map(function (x) { return x.t; }).join(','));
  const segs = rich.s.segs || [];
  const chip = segs.filter(function (s) { return s.chip; })[0];
  assert(!!chip, 'tag 没有变成 chip 段，段数=' + segs.length);
  assert(chip.bg && chip.bd, 'chip 段丢了底色/描边');
  assert(typeof chip.onTap === 'function', 'chip 段丢了点击');
});

/* ---- 4. 孤立的 tag 仍是独立块（卡片右上角「5 件」不能被拖进正文） ---- */
t('孤立 tag 仍是独立块', function () {
  document.body.innerHTML =
    '<section><div id="d1"><span class="tag y">金色稀有</span><span class="sub center">底部说明</span></div></section>';
  const div = document.getElementById('d1');
  const n = toNode(div);
  const kinds = (n.c || []).map(function (x) { return x.t; });
  assert(kinds.indexOf('tag') >= 0, '孤立 tag 没保留为 tag 节点：' + kinds.join(','));
});

/* ---- 5. 拍卖价格与说明分行：30px 主价后面不再跟一长串 small ---- */
t('源码契约：拍卖主价与说明分行', function () {
  assert(/<div class="price" style="font-size:30px">\+?.*money\(A\.price\)/.test(SRC) ||
         SRC.indexOf('<div class="price" style="font-size:30px">') >= 0, '找不到主价块');
  assert(!/money\(A\.price\)\+'<small>/.test(SRC),
    '主价后面还挂着 <small>，窄屏会折成「还没人／出价」');
});

console.log('\n' + ok + ' passed, ' + bad + ' failed');
process.exit(bad ? 1 : 0);
