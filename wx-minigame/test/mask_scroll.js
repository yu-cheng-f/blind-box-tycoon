/* ============================================================
 * V7.8 弹层滚动回归
 * 症状：换装造型间等长弹层内容超出屏幕，手指下滑不动。
 * 根因：网页版 .mask .box{max-height:calc(100dvh - 56px);overflow-y:auto} 能滚，
 *       小游戏 engine.mask() 只把卡片居中画出来，没有裁剪/滚动/命中裁剪。
 * 本测试验证：
 *   1) 内容不超高 → maxScroll=0，卡片垂直居中（与旧版一致）
 *   2) 内容超高 → maxScroll=高度差，卡片顶到 28，绘制被裁剪
 *   3) oy 偏移滚动后，滚出可视窗口的按钮不进命中表（防穿透误触）
 *   4) 命中项滚动后坐标随内容下移（滚动到底还能点到最末按钮）
 *   5) 窗口高度不同 maxScroll 跟着变（矮屏更容易触发滚动）
 *   6) wx.createOffscreenCanvas 缺失/抛错时 game.js 仍能完整加载
 * ============================================================ */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function ck(name, cond, detail) {
  if (cond) { pass++; console.log('  OK   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail != null ? '  → ' + detail : '')); }
}

/* ---- wx mock ---- */
function makeCtx() {
  return new Proxy({ canvas: null, measureText: function (t) { return { width: String(t).length * 7 }; } }, {
    get: function (t, k) { return k in t ? t[k] : function () {}; },
    set: function (t, k, v) { t[k] = v; return true; }
  });
}
function mkCanvas() {
  const c = { width: 0, height: 0, _ctx: makeCtx() };
  c.getContext = function () { return c._ctx; };
  return c;
}
global.wx = {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
  createCanvas: function () { return mkCanvas(); },
  createOffscreenCanvas: function (o) { const c = mkCanvas(); c.width = o && o.width; c.height = o && o.height; return c; },
  getStorageSync: function () { return ''; }, setStorageSync: function () {}, removeStorageSync: function () {},
  createWebAudioContext: null, vibrateShort: function () {}
};

const adapter = require('../src/adapter');
adapter.install();
const UI = require('../src/ui');

/* 改屏幕高度后新建引擎（createEngine 读 __SCREEN.h） */
function engineAt(h) {
  global.__SCREEN.h = h;
  return UI.createEngine(mkCanvas());
}
/* 造 N 行固定高文本，用来精确控制超高 */
function rows(n, hEach) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(UI.h('text', { text: '行 ' + i, fontSize: 13, height: hEach }));
  return out;
}

/* ---- 1. 内容不超高：maxScroll=0，居中 ---- */
(function () {
  const eng = engineAt(844);
  const card = UI.h('col', { padding: 18, bg: '#2a2217' }, [
    UI.h('text', { text: '短弹层', fontSize: 14 }),
    UI.h('btn', { label: '关上', fontSize: 13, onTap: function () {} })
  ]);
  const ms = eng.mask(card, 0);
  ck('1.1 短内容 maxScroll=0', ms === 0, ms);
  const cy = card._y + card._h / 2;
  ck('1.2 短内容垂直居中（误差<2px）', Math.abs(cy - eng.H / 2) < 2, cy + ' vs ' + eng.H / 2);
})();

/* ---- 2. 内容超高：maxScroll>0，顶到 28 ---- */
(function () {
  const eng = engineAt(667);                    /* 矮屏更容易超 */
  const kids = rows(12, 48);                    /* 12×48 + 间距，确定超过 611 */
  kids.push(UI.h('btn', { label: '关上衣柜', fontSize: 13, height: 40, onTap: function () {} }));
  const card = UI.h('col', { padding: 18, bg: '#2a2217', gap: 8 }, kids);
  const ms = eng.mask(card, 0);
  ck('2.1 长内容 maxScroll>0', ms > 0, ms);
  ck('2.2 长内容卡片顶到 28', card._y === 28, card._y);
  ck('2.3 maxScroll = 内容高 - (屏高-56)',
    Math.abs(ms - Math.max(0, card._h - (eng.H - 56))) <= 1,
    ms + ' / ' + (card._h - (eng.H - 56)));
  ck('2.4 卡片实际高度超过可视窗口', card._h > eng.H - 56, card._h + ' > ' + (eng.H - 56));
})();

/* ---- 3. 滚出窗口的命中被裁掉 ---- */
(function () {
  const eng = engineAt(667);
  const topBtn = UI.h('btn', { label: '顶部按钮', fontSize: 13, height: 40, onTap: function () { global.__hit = 'top'; } });
  const kids = [topBtn].concat(rows(14, 40));
  const bottomBtn = UI.h('btn', { label: '底部按钮', fontSize: 13, height: 40, onTap: function () { global.__hit = 'bottom'; } });
  kids.push(bottomBtn);
  const card = UI.h('col', { padding: 18, bg: '#2a2217', gap: 6 }, kids);

  /* 未滚动：顶部按钮可见，底部按钮滚出下边界 */
  let ms = eng.mask(card, 0);
  ck('3.1 未滚动 maxScroll>0', ms > 0, ms);
  global.__hit = null;
  const topHit = eng.onTouch(topBtn._x + topBtn._w / 2, topBtn._y + topBtn._h / 2);
  ck('3.2 未滚动时顶部按钮可点', topHit === true && global.__hit === 'top', global.__hit);

  /* 底部按钮在可视窗口下边界之外 → 命中被裁，点它不该触发 */
  global.__hit = null;
  const bY = bottomBtn._y + bottomBtn._h / 2;
  const outside = bY > 24 + (eng.H - 56) + 8;
  ck('3.3 未滚动时底部按钮确实在窗口外', outside, bY + ' vs ' + (24 + eng.H - 56 + 8));
  eng.onTouch(bottomBtn._x + bottomBtn._w / 2, Math.min(eng.H - 1, bY));
  ck('3.4 未滚动时点窗口外的底部按钮不触发', global.__hit !== 'bottom', global.__hit);

  /* 滚到底：底部按钮进入窗口 → 能点到 */
  eng.mask(card, ms);
  global.__hit = null;
  const bY2 = bottomBtn._y + bottomBtn._h / 2;
  ck('3.5 滚动到底后底部按钮进入窗口', bY2 >= 24 && bY2 <= 24 + (eng.H - 56) + 8, bY2);
  eng.onTouch(bottomBtn._x + bottomBtn._w / 2, bY2);
  ck('3.6 滚动到底后底部按钮可点', global.__hit === 'bottom', global.__hit);
})();

/* ---- 4. 命中坐标随滚动下移（内容真的动了） ---- */
(function () {
  const eng = engineAt(667);
  const mid = UI.h('btn', { label: '中部按钮', fontSize: 13, height: 40, onTap: function () {} });
  const kids = rows(5, 40).concat([mid]).concat(rows(12, 40));
  const card = UI.h('col', { padding: 18, gap: 6 }, kids);
  const ms = eng.mask(card, 0);
  const y0 = mid._y;
  eng.mask(card, 120);
  const y1 = mid._y;
  ck('4.1 滚动 120 后中部按钮 y 上移 120', Math.abs(y1 - (y0 - 120)) <= 1, y0 + ' → ' + y1);
  ck('4.2 内容真实位移', y1 < y0, y1 + ' < ' + y0);
})();

/* ---- 5. 矮屏 maxScroll 更大 ---- */
(function () {
  function calc(h) {
    const eng = engineAt(h);
    const card = UI.h('col', { padding: 16, gap: 6 }, rows(14, 40));
    return eng.mask(card, 0);
  }
  const tall = calc(844), short = calc(640);
  ck('5.1 矮屏 maxScroll 更大', short > tall, short + ' vs ' + tall);
})();

/* ---- 6. createOffscreenCanvas 缺失/抛错时 game.js 仍可加载 ---- */
(function () {
  const { spawnSync } = require('child_process');
  const probe = path.join(__dirname, '_no_offscreen_probe.js');
  ['missing', 'throws', 'normal'].forEach(function (env) {
    const r = spawnSync(process.execPath, [probe], {
      encoding: 'utf8', timeout: 30000,
      env: Object.assign({}, process.env, { ENV: env })
    });
    const ok = r.status === 0 && /PROBE_OK/.test(r.stdout || '');
    ck('6.' + env + ' createOffscreenCanvas[' + env + '] 下 game.js 正常加载',
      ok, ((r.stdout || '') + (r.stderr || '')).slice(0, 400));
  });
})();

console.log('---');
console.log('通过 ' + pass + '，失败 ' + fail);
process.exit(fail ? 1 : 0);
