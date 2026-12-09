/* 布局坐标回填测试
   逻辑层有 5 处用 getBoundingClientRect（新手引导挖洞高亮、拍卖行定位等）。
   Canvas 版没有真实 DOM，若垫片返回写死的 {0,0,380,40}，高亮框会永远指在左上角，
   新手引导甚至可能因为点不到目标而卡住。本测试验证渲染层把真实坐标回填给了垫片。 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

/* ui.js 依赖 __SCREEN（主循环里由 game.js 设置） */
globalThis.__SCREEN = { w: 390, h: 844, dpr: 2 };

let ok = 0, bad = 0;
function t(name, fn) {
  try { fn(); console.log('OK   ' + name); ok++; }
  catch (e) { console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; }
}
function assert(c, m) { if (!c) throw new Error(m || '断言失败'); }

function ctx2d() {
  return new Proxy({ canvas: null, measureText: function (s) { return { width: String(s).length * 12 }; } }, {
    get: function (o, k) { return k in o ? o[k] : function () {}; },
    set: function (o, k, v) { o[k] = v; return true; }
  });
}
function makeCanvas() {
  const c = { width: 0, height: 0 };
  c.getContext = function () { return (c._ctx = c._ctx || ctx2d()); };
  return c;
}

const { createEngine } = require(path.join(root, 'src/ui.js'));
const { createDocument } = require(path.join(root, 'src/dom.js'));

/* dom 垫片需要 wx/localStorage 的最小平替 */
globalThis.wx = globalThis.wx || {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  getStorageSync: function () { return ''; }, setStorageSync: function () {}, removeStorageSync: function () {}
};
try { require(path.join(root, 'src/adapter')).install(); } catch (e) {}

const shim = createDocument(globalThis);
const D = shim.document;

t('R1 渲染后 getBoundingClientRect 返回真实坐标（非写死值）', function () {
  const wrap = D.createElement('div');
  wrap.style.cssText = 'padding:12px';
  wrap.innerHTML =
    '<div id="r-a" class="card">上面一块</div>' +
    '<div id="r-b" class="card" style="margin-top:40px">下面一块</div>';

  const node = shim.toNode(wrap);
  const engine = createEngine(makeCanvas());
  engine.beginFrame();
  engine.drawRoot(node, 0);

  const a = D.getElementById('r-a').getBoundingClientRect();
  const b = D.getElementById('r-b').getBoundingClientRect();

  assert(!(a.left === 0 && a.top === 0 && a.width === 380 && a.height === 40), '仍是写死的假坐标');
  assert(a.width > 0 && a.height > 0, 'A 宽高应大于 0: ' + JSON.stringify(a));
  assert(b.top > a.top, 'B 应在 A 下方（top ' + b.top + ' vs ' + a.top + '）');
  assert(b.top - a.top >= 30, 'B 的 margin-top 40 应体现在坐标差上，实际差 ' + (b.top - a.top));
});

t('R2 左右边界与宽高自洽', function () {
  const el = D.getElementById('r-b');
  const r = el.getBoundingClientRect();
  assert(Math.abs((r.left + r.width) - r.right) < 0.01, 'right 应等于 left+width');
  assert(Math.abs((r.top + r.height) - r.bottom) < 0.01, 'bottom 应等于 top+height');
  assert(r.left >= 0 && r.right <= 400, '应落在屏幕范围内: ' + JSON.stringify(r));
});

console.log('\n通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
