/* 回归：行里手册整页砖红 + 底部导航无图标/高亮不跟随。
 * 手册：logic_07 注入的 <style> 在 Canvas 引擎无效，.book/.bk-* 必须进 CLASS_MAP，
 *       否则 .bk-mi 等 button 走默认砖红主按钮 → 目录/内文整页通红。
 * 底栏：nav button 里是 <img> + <span>，旧 button 分支只取 textOf 丢掉图标；
 *       bnav 又不在 DEEP_SIG，toggle 后代 on 类后缓存命中旧树，选中高亮不跟页走。
 */
'use strict';
const path = require('path');
const fs = require('fs');
const root = path.join(__dirname, '..');
let ok = 0, bad = 0;
function t(n, f) { try { f(); console.log('OK   ' + n); ok++; } catch (e) { console.log('FAIL ' + n + ' :: ' + (e && e.message)); bad++; } }
function assert(c, m) { if (!c) throw new Error(m || '断言失败'); }

const dom = fs.readFileSync(path.join(root, 'src/dom.js'), 'utf8');
const ui = fs.readFileSync(path.join(root, 'src/ui.js'), 'utf8');
const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const l7 = fs.readFileSync(path.join(root, 'src/game/logic_07.js'), 'utf8');

/* ---------- 1. 手册样式映射 ---------- */
t('CLASS_MAP 含手册纸册/目录/页脚全部类（不再回落砖红按钮）', function () {
  ['book', 'bk-top', 'bk-top-b', 'bk-top-s', 'bk-body', 'bk-toc', 'bk-mi', 'bk-mi-i',
   'bk-mi-s', 'bk-sec', 'bk-h', 'bk-h-i', 'bk-p', 'bk-b', 'bk-foot', 'bk-nav', 'bk-pg']
    .forEach(function (k) {
      assert(new RegExp("'" + k + "':\\s*\\{").test(dom), 'CLASS_MAP 缺少 .' + k);
    });
  assert(/'book':\s*\{[^}]*bg:\s*'#efe5d0'/.test(dom), '.book 不是米色纸底');
});
t('手册目录/内文子元素带样式类', function () {
  assert(/<i class="bk-mi-i">/.test(l7), '目录项数字框缺 bk-mi-i');
  assert(/<i class="bk-h-i">/.test(l7), '章节编号缺 bk-h-i');
  assert(/<p class="bk-p">/.test(l7), '章节正文缺 bk-p');
  assert(/<b class="bk-top-b">/.test(l7), '手册标题缺 bk-top-b');
  assert(/<b class="bk-b">/.test(l7), '加粗关键词缺 bk-b（会变米白看不清）');
});
t('目录项 bk-mi 走专用透明列表行（不是默认主按钮）', function () {
  assert(/el\._cls\.indexOf\('bk-mi'\) >= 0/.test(dom), 'button 分支缺 bk-mi 特判');
  assert(/bk-mi'\) >= 0[\s\S]{0,900}onTap: onTap, hitH: 32/.test(dom), 'bk-mi 行不可点/缺命中区');
});

/* ---------- 2. 底部导航图标 ---------- */
t('导航按钮解析 <img> 生成 27×27 图标节点 + 文字', function () {
  globalThis.__SCREEN = { w: 390, h: 844, dpr: 3 };
  const { createDocument } = require('../src/dom.js');
  const shim = createDocument(globalThis);
  shim.document.body.innerHTML = require('../src/game/shell.js');
  const nav = shim.document.getElementById('bnav');
  assert(nav && nav.children.length === 4, '底栏按钮数量不对');
  const n = shim.toNode(nav, null);
  assert(n.t === 'row' && n.c.length === 4, 'nav 未渲染成 4 列');
  n.c.forEach(function (col, i) {
    assert(col.t === 'col', '第' + (i + 1) + '个导航项不是竖排容器');
    const im = col.c[0], tx = col.c[1];
    assert(im && im.t === 'img', '第' + (i + 1) + '个导航项缺图标节点');
    assert(im.s.width === 27 && im.s.height === 27, '图标尺寸不是 27×27');
    assert(im.s._src && im.s._src.indexOf('data:image/webp') === 0, '图标 src 未传入');
    assert(im.s.bg && im.s.borderWidth === 1, '图标缺米色衬底/边框（深棕图标在深色栏上看不见）');
    assert(tx && tx.t === 'text' && tx.s.text, '第' + (i + 1) + '个导航项缺文字');
  });
  /* 静态骨架本身没有 onclick，点击是逻辑层启动时给 nav button 赋的函数（b.onclick=...）；
     这里只确认逻辑层绑定还在，运行时 toNode 会据此把 onTap 挂到 col 上 */
  const data = fs.readFileSync(path.join(root, 'src/game/data.js'), 'utf8');
  assert(/querySelectorAll\('nav button'\)\.forEach\(b => b\.onclick = \(\) => switchTab\(b\.dataset\.tab\)\)/.test(data),
    '逻辑层未给导航按钮绑 switchTab');
});
t('img 绘制在有图时也先铺 bg 衬底', function () {
  assert(/if \(s\._img\) \{\s*\/\*[^*]*\*\/\s*if \(s\.bg && s\.bg !== 'transparent'\)/.test(ui),
    'ui.js img 分支未在 s._img 时铺 bg');
});
t('bnav 进 DEEP_SIG，切换 tab 后选中高亮跟着刷新', function () {
  assert(/const DEEP_SIG = \{[^}]*'bnav':\s*1/.test(game), 'DEEP_SIG 缺 bnav');
});

/* ---------- 3. 加载链路 ---------- */
t('主循环画底栏前会 loadImages(navNode)', function () {
  assert(/if \(navNode\) \{\s*loadImages\(navNode\);\s*engine\.drawRoot\(navNode, H - navH\);/.test(game),
    'navNode 未加载图标');
});

console.log('\n' + ok + ' passed, ' + bad + ' failed');
process.exit(bad ? 1 : 0);
