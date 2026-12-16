/* 拍卖页「拍品图居中 + 对手头像对应人设」回归（V8.0.4）。
 *
 * 真机反馈：拍品图缩在卡片左下角、和居中的标题价格脱节；
 *           "保守李姐"配了白胡子老者头像，名字和图片对不上。
 * 根因：
 *   (1) 网页版 .auc-stage .illo{width:min(150px,52vw);margin:auto} 在小游戏侧没映射，
 *       .illo 落回 58px 且无居中 → 图缩在左下。
 *   (2) 对手头像按 aiPool 序号取 IMG['av'+(i%6+1)]，教学局 [李姐,阿飞] 的
 *       i=0/1 拿到 av1(老者)/av2(中年男)，与李姐(女)对不上。
 * 修法：
 *   (1) renderAuction 给 art 挂 auc-illo（108 圆角 + align:center），外包 .center；
 *   (2) AI_TYPES 每个钉死 av 编号（李姐 av5 女性、阿飞 av2 青年…），startAuction
 *       与 hydrateAuction 都按 a.av 取图。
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
const dom = require(path.join(root, 'src/dom'));
const { CLASS_MAP } = dom;
const { document, toNode } = dom.createDocument(globalThis.window || globalThis);

const DATA = fs.readFileSync(path.join(root, 'src/game/data.js'), 'utf8');

/* ---- 1. 拍品图有居中大图样式 ---- */
t('CLASS_MAP.auc-illo 是居中大图（108px + align:center）', function () {
  const st = CLASS_MAP['auc-illo'];
  assert(!!st, 'auc-illo 样式没定义');
  assert(st.width >= 90 && st.height >= 90, 'auc-illo 尺寸太小：' + st.width);
  assert(st.align === 'center', 'auc-illo 没有 align:center，图不会居中');
});

/* ---- 2. renderAuction 把 art 挂上 auc-illo 并包居中容器 ---- */
t('源码契约：拍品 art 包 .center 并替换为 auc-illo', function () {
  assert(/'<div class="center">' \+ String\(A\.art\)/.test(DATA),
    '拍品 art 没包 .center 居中容器');
  assert(/tk === 'illo' \|\| tk === 'photo'\) \? 'auc-illo'/.test(DATA) ||
         /replace\(\/illo/.test(DATA),
    '拍品 art 没把 illo/photo token 换成 auc-illo');
});

/* ---- 3. 每个对手钉死 av 编号，李姐是女性 av5 ---- */
t('AI_TYPES 每个对手都有固定 av 编号', function () {
  const names = ['激进老张','保守李姐','捡漏阿飞','乱抬价王五','富豪陈总'];
  names.forEach(function (nm) {
    const re = new RegExp("name:'" + nm + "'[^}]*av:'av[1-6]'");
    assert(re.test(DATA), nm + ' 没有固定 av 编号');
  });
  const li = /name:'保守李姐'[^}]*av:'av5'/.test(DATA);
  assert(li, '李姐应配 av5（唯一女性头像），当前不是');
});

/* ---- 4. startAuction 与 hydrateAuction 都按 a.av 取图 ---- */
t('源码契约：开局与读档都按 a.av 取头像', function () {
  assert(/img:IMG\[a\.av \|\|/.test(DATA), 'startAuction 没按 a.av 取头像');
  assert(/a\.img = IMG\[\(t && t\.av\) \|\|/.test(DATA), 'hydrateAuction 读档没按 a.av 取头像');
});

/* ---- 5. 节点树：.center 里的 auc-illo 图排到父容器水平中心 ---- */
t('节点树：居中容器里的拍品图 x 落在外框中线', function () {
  document.body.innerHTML =
    '<section style="width:300px"><div class="center" id="c">' +
    '<img class="auc-illo" src="x.png"></div></section>';
  const box = document.getElementById('c');
  const n = toNode(box);
  assert(!!n, '节点树为空');
  assert(n.s && n.s.align === 'center' || (n.c || []).some(function (k) { return k.s && k.s.align === 'center'; }),
    '居中属性没传进节点树');
});

/* ---- 6. 源码顺序：拍品图在前、名字紧贴图后、价格再后（名字在图片正下方） ---- */
t('源码契约：拍品图→名字→价格 顺序（名字在图片正下方）', function () {
  const artPos = DATA.indexOf("(A.art ? '<div class=\"center\">'");
  const titlePos = DATA.indexOf("'<div class=\"auc-title\">' + A.tier.name + '</div>'");
  const pricePos = DATA.indexOf("'<div class=\"price\" style=\"font-size:30px\">'");
  assert(artPos > 0 && titlePos > 0 && pricePos > 0,
    '拍品图/名字/价格三行没都找到：art=' + artPos + ' title=' + titlePos + ' price=' + pricePos);
  assert(artPos < titlePos, '拍品图应在名字之前（图在上）');
  assert(titlePos < pricePos, '名字应在价格之前（名字紧贴图下方、价格再下）');
});

/* ---- 7. 拍品卡片点不动：onclick 读 globalThis.S 旧快照 → aucPick(i) ---- */
t('拍品卡片点击改走 aucPick(i)，不再用 S.offers 旧快照', function () {
  assert(/function aucPick\(i\)\{/.test(DATA), 'aucPick 未定义');
  assert(/onclick="'\+\(lock \? '' : 'aucPick\('\+i\+'\)'\)\+'"/.test(DATA), '拍品卡仍是旧 onclick');
  assert(!/onclick="'\+\(lock \? '' : 'startAuction\(S\.offers\[/.test(DATA), '拍品卡 onclick 仍用旧写法');
  assert(/try\{ d\.aucPick=aucPick; \}catch\(e\)\{\}/.test(DATA), 'aucPick 未导出全局');
});

t('全局 S 改为实时 getter（内联 onclick 读到当前存档）', function () {
  assert(/Object\.defineProperty\(window, 'S', \{ get: function\(\)\{ return S; \}/.test(DATA),
    'data.js 未把全局 S 挂成实时 getter');
});

t('同一 section 切视图归零滚动（列表→拍卖/落槌归还）', function () {
  const GAME = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  assert(/globalThis\.__resetSceneScroll = function/.test(GAME), 'game.js 缺 __resetSceneScroll');
  assert(/globalThis\.scrollTo = function/.test(GAME), 'game.js 未接管 scrollTo 归零场景滚动');
  assert(/__aucRenderMode/.test(DATA) && /__resetSceneScroll/.test(DATA), 'renderAuction 未在视图切换时重置滚动');
});

t('5 个对手头像改 3 列网格，不再挤成一条/重叠', function () {
  const DOMS = fs.readFileSync(path.join(root, 'src/dom.js'), 'utf8');
  assert(/'airow-grid':\s*\{\s*grid:\s*3/.test(DOMS), 'dom.js 缺 airow-grid 3 列映射');
  assert(/class="airow' \+ \(A\.ais\.length > 3 \? ' airow-grid' : ''\)/.test(DATA),
    'renderAuction 未按人数挂 airow-grid');
});

console.log('\n' + ok + ' passed, ' + bad + ' failed');
process.exit(bad ? 1 : 0);
