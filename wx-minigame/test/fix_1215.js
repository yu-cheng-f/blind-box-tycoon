/* 12-15 真机反馈回归：
 * (1) 底部导航「园区/行情/成就/我的」点了不切换 —— 两个根因叠加：
 *     a. 赋值式 onclick（b.onclick = () => switchTab(...)）存的是函数，tapEl 却一律
 *        交给 evalInline，而 doEval 遇非字符串直接 return → 点了没反应。
 *     b. nav 按钮命中高仅 ~27px（10px 字 + 6px 上下内边距），真机手指点不准。
 *     修法：tapEl 识别函数型 onclick 直接调用；nav 按钮加 hitH:44。
 * (2) 新手引导 tutClick() 里的 tgt.click() 方法原本不存在 → TypeError；
 *     补 EP.click = function(){ tapEl(this); }。
 * (3) 包裹雨弹窗被横向拉长 / 乱 / 关不掉 —— rain-mask 等 7 个 class 全无 CSS 映射，
 *     且 game.js 用 engine.mask()（居中卡片）画全屏雨层。修法：补齐 rain-* 映射，
 *     改走 engine.overlay()（全屏）+ 根节点 _availH 让 rain-stage 用 fillH 撑满。
 * (4) 演示期交易所不锁：DEMO_UNLOCK_INVEST 开关。
 */
'use strict';
const path = require('path');
const fs = require('fs');
const root = path.join(__dirname, '..');
let ok = 0, bad = 0;
function t(n, f) { try { f(); console.log('OK   ' + n); ok++; } catch (e) { console.log('FAIL ' + n + ' :: ' + (e && e.message)); bad++; } }
function assert(c, m) { if (!c) throw new Error(m || '断言失败'); }

const { createDocument, CLASS_MAP } = require(path.join(root, 'src/dom.js'));
const domSrc = fs.readFileSync(path.join(root, 'src/dom.js'), 'utf8');
const gameSrc = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const dataSrc = fs.readFileSync(path.join(root, 'src/game/data.js'), 'utf8');

/* ---- 行为测试：赋值式函数 onclick 能触发 ---- */
const calls = [];
const G = {
  switchTab: function (t) { calls.push(['switchTab', t]); },
  hitIt: function () { calls.push(['hitIt']); }
};
const { document, toNode } = createDocument(G);

t('函数型 onclick（nav button）经 onTap 能触发 switchTab', function () {
  document.body.innerHTML = '<nav id="bnav"><button data-tab="market">行情</button></nav>';
  const btn = document.body.querySelector('button');
  assert(btn, 'nav button 未解析出来');
  btn.onclick = function () { G.switchTab(btn.dataset.tab); };
  const n = toNode(btn);
  assert(n && n.s && typeof n.s.onTap === 'function', 'onTap 未绑定');
  n.s.onTap();
  assert(calls.length === 1 && calls[0][0] === 'switchTab' && calls[0][1] === 'market',
    '函数型 onclick 没被调用: ' + JSON.stringify(calls));
});

t('el.click() 存在且能触发内联串 onclick（新手引导 tutClick 依赖）', function () {
  document.body.innerHTML = '<div id="t">点我</div>';
  const el = document.body.querySelector('#t');
  assert(typeof el.click === 'function', 'MiniElement 缺 click() 方法');
  el._onclick = 'hitIt()';
  el.click();
  assert(calls.some(function (c) { return c[0] === 'hitIt'; }), 'el.click() 未触发 onclick');
});

/* ---- 静态回归 ---- */
t('底部导航按钮命中区 hitH:44（防真机点不准）', function () {
  assert(/el\.parent\.tag === 'nav'[\s\S]{0,1400}hitH:\s*44/.test(domSrc), 'nav button 映射缺 hitH:44');
});

t('parcel rain 系列 class 已映射', function () {
  ['rain-mask', 'rain-title', 'rain-cnt', 'rain-x', 'rain-note', 'rain-foot', 'rain-announce', 'rain-stage'].forEach(function (c) {
    assert(CLASS_MAP[c], 'CLASS_MAP 缺 ' + c);
  });
  assert(CLASS_MAP['rain-x'].hitH >= 34, 'rain-x 命中区太小');
  assert(CLASS_MAP['rain-stage'].fillH, 'rain-stage 应 fillH 撑满中段');
});

t('包裹雨改用 engine.overlay 全屏渲染（不再走居中卡片 mask）', function () {
  assert(/if \(rainOn\) \{ const rn = cachedNode\(rainEl\); engine\.overlay\(rn\);/.test(gameSrc), 'rainOn 仍走 engine.mask');
  assert(/_availH = H/.test(fs.readFileSync(path.join(root, 'src/ui.js'), 'utf8')), 'overlay 未设置 _availH，fillH 不生效');
  assert(/rainStage/.test(fs.readFileSync(path.join(root, 'src/game/shell.js'), 'utf8')) && /class=\\"rain-stage\\"/.test(fs.readFileSync(path.join(root, 'src/game/shell.js'), 'utf8')), 'rainStage 缺 rain-stage 类');
});

t('演示期交易所解锁开关存在且为开', function () {
  assert(/const DEMO_UNLOCK_INVEST = true/.test(dataSrc), 'DEMO_UNLOCK_INVEST 未开');
  assert(/if\(DEMO_UNLOCK_INVEST\) return true;/.test(dataSrc), 'investUnlocked 未接开关');
});

console.log('\n通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
