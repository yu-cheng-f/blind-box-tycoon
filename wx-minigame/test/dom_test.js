/* dom.js 冒烟测试：解析真实渲染产物 → 映射 ui 节点树 → 命中 onclick */
'use strict';
const { createDocument, parseHTML, parseStyle, CLASS_MAP } = require('../src/dom.js');
const { h } = require('../src/ui.js');

let P = 0, F = 0;
function ck(name, cond, extra) {
  if (cond) { P++; console.log('OK  ', name); }
  else {
    F++;
    let s = '';
    if (extra != null) { try { s = JSON.stringify(extra).slice(0, 120); } catch (e) { s = String(extra.t || extra); } }
    console.log('FAIL', name, s);
  }
}

/* mock 全局函数表 G（逻辑层导出后就是它） */
const calls = [];
const G = {
  parkTap: (k) => calls.push(['parkTap', k]),
  openWardrobe: () => calls.push(['openWardrobe']),
  switchTab: (t) => calls.push(['switchTab', t]),
  closeMask: () => calls.push(['closeMask'])
};

const { document, $, toNode, evalInline } = createDocument(G);

/* ---- 1. renderHall 真实产物（摘自 data.js，含 onload/嵌套引号 onclick） ---- */
const hallHTML =
  '<div class="park-strip"><span>行情 ×1.03 · 平稳</span>' +
    '<span>包裹 3/8</span>' +
    '<span>竞价 2 天后</span>' +
    '<span style="color:#d8b45c">净资产 ¥12.4万</span></div>' +
  '<div class="park-wrap" id="park-wrap">' +
    '<img id="park-img" class="park-img" src="https://CDN/park.jpg" alt="" onload="layoutPark()">' +
    '<div class="park-title">古玩仓储园区<i>老城西仓 · 第 128 天</i></div>' +
    '<div id="hot-auc" class="hot" onclick="parkTap(\'auction\')"><b>竞价场</b><span>今天休市</span></div>' +
    '<div id="hot-me" class="park-me" onclick="openWardrobe()" title="点击换装"><i>陈三宝</i></div>' +
  '</div>' +
  '<p class="sub center" style="margin:0">点建筑进入 · 点小人换装</p>';

const hall = document.createElement('div');
hall.id = 'scene-hall';
document.body.appendChild(hall);
hall.innerHTML = hallHTML;

ck('getElementById 注册（scene-hall）', document.getElementById('scene-hall') === hall);
ck('嵌套 id 注册（hot-auc）', document.getElementById('hot-auc') != null);
ck('$ 选择器等价 getElementById', $('#hot-auc') === document.getElementById('hot-auc'));
ck('class 解析（park-strip）', hall.children[0]._cls.indexOf('park-strip') >= 0);
ck('嵌套文本（行情 ×1.03）', hall.children[0].children[0].children[0].text === '行情 ×1.03 · 平稳');
ck('内联 style 解析 color', hall.children[0].children[3].style.color === '#d8b45c');
ck('onclick 属性捕获', typeof document.getElementById('hot-auc')._onclick === 'string' &&
  document.getElementById('hot-auc')._onclick.indexOf('parkTap') >= 0);
ck('img src 捕获', document.getElementById('park-img').attrs.src === 'https://CDN/park.jpg');

/* ---- 2. innerHTML 覆盖重建：innerHTML 再赋值后旧 id 不残留悬空引用 ---- */
hall.innerHTML = '<div id="only-kid" class="card notice"><span class="sub">重建成功</span></div>';
ck('innerHTML 重建（only-kid）', document.getElementById('only-kid') != null);
ck('重建后子节点数=1', hall.children.length === 1, hall.children.length);

/* ---- 3. classList 行为（原版大量使用） ---- */
const mask = document.createElement('div'); mask.id = 'mask'; document.body.appendChild(mask);
mask.className = 'mask hide';
ck('classList.contains(hide)', mask.classList.contains('hide'));
mask.classList.remove('hide');
ck('classList.remove 后 contains=false', !mask.classList.contains('hide'));
mask.classList.add('hide');
ck('classList.add 回来', mask.classList.contains('hide'));

/* ---- 4. textContent / style 赋值（投资页数据绑定用） ---- */
const ce = document.createElement('span'); ce.id = 'day-chg'; document.body.appendChild(ce);
ce.textContent = '+3.42%';
ce.style.color = '#e05a4a';
ck('textContent 赋值', ce.textContent === '+3.42%');
ck('style.color 赋值', ce.style.color === '#e05a4a');

/* ---- 5. onclick 求值（with(G) 方案） ---- */
evalInline("parkTap('auction')");
evalInline("closeMask();switchTab('courier')");
ck('单语句 onclick', calls[0][0] === 'parkTap' && calls[0][1] === 'auction', calls);
ck('多语句 onclick', calls[1][0] === 'closeMask' && calls[2][0] === 'switchTab' && calls[2][1] === 'courier', calls);
const errLog = [];
const { evalInline: ei2 } = createDocument(G).evalInline ? createDocument(G) : {};
/* 出错不抛出，只 warn —— 用一个未定义函数验证 */
try { evalInline('notExistFn()'); ck('未知函数容错不抛', true); }
catch (e) { ck('未知函数容错不抛', false, e.message); }

/* ---- 6. toNode 转换：卡片/按钮/标签/文本 ---- */
const card = document.createElement('div');
card.className = 'card';
card.innerHTML =
  '<h3 class="sec-h">人才班底</h3>' +
  '<div class="item"><span class="sub">老陈 · 鉴定</span><button class="btn" onclick="switchTab(\'auction\')">雇佣</button></div>' +
  '<span class="tag y">金色稀有</span>' +
  '<span class="sub center">底部说明</span>';
const n = toNode(card);
ck('toNode 根是 col', n.t === 'col');
const kids = n.c;
ck('h3 映射为文本(bold)', kids[0].t === 'text' && kids[0].s.fontWeight === 'bold', kids[0].s);
/* V6.5：.item 在网页版是 display:flex（左内容 + 右价格），Canvas 侧对齐成 row */
ck('item 是横向行(row)', kids[1].t === 'row' && kids[1].c.length > 0);
const btnNode = kids[1].c.find(x => x.t === 'btn');
ck('button → btn 且带 onTap', btnNode != null && typeof btnNode.s.onTap === 'function');
btnNode.s.onTap();
ck('btn onTap 触发 switchTab', calls[calls.length - 1][1] === 'auction', calls);
const tagNode = kids[2];
ck('tag.y 映射金色标签', tagNode.t === 'tag' && tagNode.s.color === '#d8b45c', tagNode && tagNode.s);
const subNode = kids[3];
ck('sub center 映射居中小字', subNode.t === 'text' && subNode.s.align === 'center' && subNode.s.fontSize === 12, subNode.s);

/* ---- 7. styleOfClass：card 样式表命中 ---- */
ck('CLASS_MAP.card 有背景', !!CLASS_MAP.card.bg);

/* ---- 8. document.querySelectorAll 兜底不炸 ---- */
ck('querySelectorAll([data-px]) 返回数组', Array.isArray(document.querySelectorAll('[data-px]')));
ck('querySelectorAll(nav button) 返回数组', Array.isArray(document.querySelectorAll('nav button')));

/* ---- 9. 混合节点：div 里文本+子元素并存 ----
   V7.2 起「纯字级内联混排」会并成一个 rich 节点（同一行不同色/加粗）；
   带块级样式的子元素仍走 col 容器。两种都算通过，重点是内容不丢。 */
const mixed = document.createElement('div');
mixed.innerHTML = '<div class="park-title">古玩仓储园区<i>老城西仓 · 第 128 天</i></div>';
const mt = toNode(mixed.children[0]);
const mtOk = (mt.t === 'rich' && (mt.s.segs || []).length >= 2) || (mt.t === 'col' && mt.c.length >= 1);
ck('文本+子元素并存 → rich 或 col，内容不丢', mtOk, mt);

console.log(`\n${P} passed, ${F} failed`);
process.exit(F ? 1 : 0);
