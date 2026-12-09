/* 界面跳转（tab 切换）真实链路测试
   小游戏没有页面栈，切页完全靠 classList.toggle('hide'/'navhide'/'hdhide')。
   Canvas 引擎若无这三个类的样式映射，切 tab 就等于什么都没发生——九个 scene 会堆在一起。
   本测试验证：类映射存在 → 切换后类确实变了 → 渲染层真的把它们折叠成 0 高。 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
globalThis.wx = globalThis.wx || {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  onShow: function () {}, onHide: function () {},
  onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
  getStorageSync: function () { return ''; }, setStorageSync: function () {}, removeStorageSync: function () {},
  getStorageInfoSync: function () { return { keys: [] }; },
  loadImage: function () {}, request: function (o) { o.fail && o.fail({}); },
  vibrateShort: function () {}, hideKeyboard: function () {},
  createOffscreenCanvas: function () { return { getContext: function () { return null; } }; }
};

let ok = 0, bad = 0;
function t(name, fn) {
  try { fn(); console.log('OK   ' + name); ok++; }
  catch (e) { console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; }
}
function assert(c, m) { if (!c) throw new Error(m || '断言失败'); }

require(path.join(root, 'src/adapter')).install();
const domMod = require(path.join(root, 'src/dom'));
const shim = domMod.createDocument(globalThis.window || globalThis);
globalThis.__DOC = shim.document;
globalThis.__LOC = { search: '', hash: '', protocol: 'game:', reload: function () {} };

/* 先注入静态骨架，再执行逻辑层：
   真机 game.js 的顺序就是「创建垫片 → 注入 shell → 执行 data.js」，
   data.js 顶层会给 nav button 绑 onclick，body 必须已就绪。 */
shim.document.body.innerHTML = require(path.join(root, 'src/game/shell.js'));

const ctxDump = {};
globalThis.__ctx = ctxDump;
require(path.join(root, 'src/game/data.js'))();
delete globalThis.__ctx;
Object.keys(ctxDump.dump || {}).forEach(function (k) { try { globalThis[k] = ctxDump.dump[k]; } catch (e) {} });

const D = shim.document;
function cls(id) { return (D.getElementById(id)._cls || []).join(' '); }
function has(id, c) { return cls(id).split(' ').indexOf(c) >= 0; }

t('T1 .hide/.navhide/.hdhide 均有 display:none 映射', function () {
  ['hide', 'navhide', 'hdhide'].forEach(function (c) {
    assert(domMod.CLASS_MAP[c], '缺少类映射: ' + c);
    assert(domMod.CLASS_MAP[c].display === 'none', c + ' 未映射为 display:none');
  });
});

t('T2 带 hide 的节点被折叠成 0 高空节点', function () {
  const el = D.createElement('div');
  el.className = 'card';
  el.innerHTML = '<div>有内容</div>';
  const shown = shim.toNode(el);
  assert(shown.s.display !== 'none', '未加 hide 时不应隐藏');
  el.classList.add('hide');
  const hidden = shim.toNode(el);
  assert(hidden.s.height === 0 && hidden.c.length === 0, 'hide 后应折叠为 0 高空节点');
});

t('T3 初始化：九个 scene 只有 hall 显示', function () {
  try { globalThis.newGame({ name: '测试', repo: '测试仓', gender: 'm', slot: 0 }); } catch (e) {}
  try { globalThis.switchTab('hall'); } catch (e) {}
  assert(!has('scene-hall', 'hide'), 'hall 应显示');
  ['market', 'ach', 'courier', 'auction', 'museum', 'store', 'invest', 'me'].forEach(function (n) {
    assert(has('scene-' + n, 'hide'), '初始化时 ' + n + ' 应隐藏');
  });
});

t('T4 切到行情：hall 隐藏、market 显示、返回条隐藏', function () {
  try { globalThis.switchTab('market'); } catch (e) {}
  assert(has('scene-market', 'hide') === false, 'market 应显示');
  assert(has('scene-hall', 'hide'), 'hall 应隐藏');
  assert(has('backbar', 'hide'), '园区 tab 不应显示返回条');
  assert(!has('bnav', 'navhide'), '园区 tab 底栏应保留');
});

t('T5 进二级场景（快递驿站）：底栏收起、返回条出现', function () {
  try { globalThis.switchTab('courier'); } catch (e) {}
  assert(has('scene-courier', 'hide') === false, 'courier 应显示');
  assert(has('bnav', 'navhide'), '二级场景应收起底栏');
  assert(has('backbar', 'hide') === false, '二级场景应显示返回条');
});

t('T6 返回园区：状态完全复原', function () {
  try { globalThis.leaveScene ? globalThis.leaveScene() : globalThis.switchTab('hall'); } catch (e) {}
  assert(!has('scene-hall', 'hide'), '返回后 hall 应显示');
  assert(has('scene-courier', 'hide'), '返回后 courier 应隐藏');
  assert(!has('bnav', 'navhide'), '返回后底栏应恢复');
  assert(has('backbar', 'hide'), '返回后返回条应隐藏');
});

t('T7 点底栏按钮真的切页，且高亮跟随', function () {
  const navs = D.querySelectorAll('nav button');
  assert(navs.length >= 4, '底栏按钮数量不足: ' + navs.length);
  const btn = {};
  navs.forEach(function (b) { btn[b.dataset.tab] = b; });
  assert(btn.market, '找不到 market 底栏按钮');
  assert(typeof btn.market.onclick === 'function', '底栏按钮未绑定 onclick（点了不会切）');
  btn.market.onclick();
  assert(!has('scene-market', 'hide'), '点行情后 market 应显示');
  assert(has('scene-hall', 'hide'), '点行情后 hall 应隐藏');
  assert(btn.market._cls.indexOf('on') >= 0, 'market 按钮应高亮');
  assert(btn.hall._cls.indexOf('on') < 0, 'hall 按钮不应再高亮');
});

t('T8 弹层能开也能关（.hide 映射生效）', function () {
  try { globalThis.openMapPicker(); } catch (e) {}
  assert(!has('mask', 'hide'), '打开后遮罩应可见');
  try { globalThis.closeMask(); } catch (e) {}
  assert(has('mask', 'hide'), '关闭后遮罩应重新隐藏');
});

console.log('\n通过 ' + ok + '，失败 ' + bad);
setTimeout(function () { process.exit(bad ? 1 : 0); }, 30);
