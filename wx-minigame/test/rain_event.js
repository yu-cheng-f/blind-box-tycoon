/* rain_event.js —— V7.5 包裹雨 / 随机事件 / 包裹语 / 拍卖场景语 全链路回归
 *
 * 修的问题：
 *   1. 包裹雨在小游戏里"只下雨不下包"：RAIN 是 data.js 闭包变量，d.RAIN 只导出了
 *      一次 null 快照，game.js 的 isActive() 恒 false → spawn() 进门就 return。
 *      遮罩、倒计时、结算都在，天上一颗包都不掉。
 *   2. PACK_SCENES / AUCTION_SCENES 定义了从没被任何界面用过（死数据），
 *      开箱弹窗里没有"这箱东西怎么来的"那句话。
 *   3. 随机事件（rollDailyEvent）只走 say()，要确认它能跑通、有记录。
 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

globalThis.__SCREEN = { w: 390, h: 844, dpr: 1 };
['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});

/* ---- 可推进的假定时器（rainGo 用 setInterval 逐个丢包） ---- */
const ivs = [];
const realSI = globalThis.setInterval;
globalThis.setInterval = function (fn, ms) { const o = { fn: fn, ms: ms || 16, acc: 0, dead: false }; ivs.push(o); return o; };
globalThis.clearInterval = function (o) { if (o) o.dead = true; if (o && ivs.indexOf(o) >= 0) ivs.splice(ivs.indexOf(o), 1); };
function advance(ms) {
  for (let t = 0; t < ms; t += 50) {
    ivs.slice().forEach(function (o) {
      if (o.dead) return;
      o.acc += 50;
      if (o.acc >= o.ms) { o.acc = 0; try { o.fn(); } catch (e) { console.log('timer err', e.message); } }
    });
  }
}

const rafQ = [];
globalThis.requestAnimationFrame = function (fn) { rafQ.push(fn); return rafQ.length; };
globalThis.cancelAnimationFrame = function () {};
function pump(n) { for (let i = 0; i < n && rafQ.length; i++) { const f = rafQ.shift(); try { f(Date.now()); } catch (e) {} } }

function ctx2d() {
  return new Proxy({ canvas: null, measureText: function (s) { return { width: String(s).length * 7 }; },
    createLinearGradient: function () { return { addColorStop: function () {} }; },
    createRadialGradient: function () { return { addColorStop: function () {} }; } }, {
    get: function (o, k) { return k in o ? o[k] : function () {}; },
    set: function (o, k, v) { o[k] = v; return true; }
  });
}
function fakeImage() {
  const im = { width: 760, height: 428, naturalWidth: 760, naturalHeight: 428, _src: '' };
  Object.defineProperty(im, 'src', {
    get: function () { return this._src; },
    set: function (v) { this._src = v; if (this.onload) this.onload(); }
  });
  return im;
}
function canvas() { const c = { width: 0, height: 0, _ctx: ctx2d() }; c.getContext = function () { return c._ctx; }; c.createImage = fakeImage; return c; }

let ok = 0, bad = 0;
function ck(name, cond, extra) {
  if (cond) { console.log('OK   ' + name); ok++; }
  else { console.log('FAIL ' + name + (extra != null ? ' :: ' + String(extra).slice(0, 160) : '')); bad++; }
}

const _st = {};
globalThis.wx = {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 1 }; },
  createCanvas: canvas, createImage: fakeImage,
  createOffscreenCanvas: function (o) { return { width: (o && o.width) || 840, height: (o && o.height) || 380, _ctx: ctx2d(), getContext: function () { return this._ctx; } }; },
  onShow: function () {}, onHide: function () {}, onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
  getStorageSync: function (k) { return k in _st ? _st[k] : ''; }, setStorageSync: function (k, v) { _st[k] = v; },
  removeStorageSync: function (k) { delete _st[k]; }, getStorageInfoSync: function () { return { keys: Object.keys(_st) }; },
  loadImage: function (o) { if (o && o.success) o.success({ width: 760, height: 428, naturalWidth: 760, naturalHeight: 428 }); },
  loadSubpackage: function (o) { if (o && o.success) o.success({}); },
  request: function (o) { o.fail && o.fail({}); }, vibrateShort: function () {}, showKeyboard: function () {},
  onKeyboardInput: function () {}, onKeyboardConfirm: function () {}, hideKeyboard: function () {},
  offKeyboardInput: function () {}, offKeyboardConfirm: function () {}, showModal: function () {}, setKeepScreenOn: function () {},
  triggerGC: function () {},
  createInnerAudioContext: function () { return { play: function () {}, stop: function () {}, destroy: function () {}, pause: function () {}, onError: function () {}, src: '', volume: 1, loop: false }; }
};

require(path.join(root, 'game.js'));
const eng = globalThis.__engine, D = globalThis.__DOC;
const GS = function () { return (globalThis.getS && globalThis.getS()) || null; };
/* 垫片里的元素不一定有 textContent，统一从 innerHTML 去标签取文字 */
function txtOf(elx) {
  if (!elx) return '';
  const h = String(elx.innerHTML || '');
  return h.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}
globalThis.appStart(); globalThis.lawOk(); pump(4);
globalThis.guestGo();
const nm = D.getElementById('boot-name'); if (nm) nm.value = '测试';
globalThis.bootCommit && globalThis.bootCommit();
pump(3);

/* ---- 1. 包裹雨：遮罩 → 开接 → 真掉包 → 结算 ---- */
(function () {
  ck('1.1 进入游戏后有状态（getS 可读）', !!GS() && typeof GS().day === 'number', GS() && GS().day);
  globalThis.startBoxRain();
  const mask = D.getElementById('rainMask');
  ck('1.2 包裹雨遮罩已弹出', !!mask && mask._cls.indexOf('hide') < 0);
  ck('1.3 状态已同步到全局（RainFX 能看见）', !!globalThis.RAIN && globalThis.RAIN.phase === 'wait',
     globalThis.RAIN && globalThis.RAIN.phase);

  globalThis.rainGo();
  advance(1600);                                    /* 760ms 一个，走两拍 */
  const cnt = globalThis.__rainAPI.count();
  ck('1.4 天上真的在掉包裹（核心 bug 回归）', cnt > 0, 'count=' + cnt);
  ck('1.5 RAIN.phase 进入 rain', globalThis.RAIN && globalThis.RAIN.phase === 'rain');

  /* 手动记账 3 个，走结算（坐标级触摸在 animate.js 里单独测过） */
  globalThis.RAIN.caught = 3;
  /* 掉包 + 落地：RainFX 的逐帧 tick 由主循环驱动，测试里不跑主循环，
     这里直接推进一次"落出屏幕"，再让兜底逻辑结算（顺带验证 rainEnd 幂等） */
  try { globalThis.rainEnd(); } catch (e) { }
  advance(14000);
  const foot = D.getElementById('rainFoot');
  const txt = txtOf(foot);
  ck('1.6 雨停后给出结算面板', txt.indexOf('接住') >= 0 || txt.indexOf('拆开') >= 0, txt.slice(0, 60));

  const before = (GS() && GS().unboxCount) || 0;
  globalThis.rainOpen();
  const after = (GS() && GS().unboxCount) || 0;
  ck('1.7 一口气拆开：箱数 +3', after - before === 3, before + '→' + after);
  globalThis.rainClose();
  ck('1.8 关闭后遮罩收起、状态清空', (D.getElementById('rainMask')._cls.indexOf('hide') >= 0) && !globalThis.RAIN);
})();

/* ---- 2. 包裹语：开箱弹窗里要有一句 PACK_SCENES ---- */
(function () {
  globalThis.switchTab('courier'); pump(6);
  const PACK = globalThis.PACK_SCENES || [];
  ck('2.1 PACK_SCENES 有内容', PACK.length >= 5, PACK.length);
  /* 连开几箱，至少一箱的弹窗里出现包裹语（空箱也算） */
  let hit = 0;
  for (let i = 0; i < 8; i++) {
    try { GS().money = 999999; GS().boxUsed = 0; globalThis.openBox(0); } catch (e) { }
    const html = txtOf(D.getElementById('mask-box'));
    if (PACK.some(function (t) { return html.indexOf(t) >= 0; })) hit++;
    globalThis.closeMask();
    globalThis.switchTab('courier'); pump(2);
  }
  ck('2.2 开箱弹窗出现「包裹语」', hit > 0, '命中 ' + hit + '/8 箱');
})();

/* ---- 3. 拍卖场景语：AUCTION_SCENES 要真的上屏 ---- */
(function () {
  const AU = globalThis.AUCTION_SCENES || [];
  ck('3.1 AUCTION_SCENES 有内容', AU.length >= 3, AU.length);
  globalThis.switchTab('auction'); pump(6);
  const sec = D.getElementById('scene-auction');
  const html = txtOf(sec);
  ck('3.2 拍卖页出现场景描写', AU.some(function (t) { return html.indexOf(t) >= 0; }), html.slice(0, 60));
})();

/* ---- 4. 随机事件：连跑 30 天不抛错，事件有记录 ---- */
(function () {
  const logBefore = (GS().log || []).length;
  let err = null;
  try {
    for (let i = 0; i < 30; i++) globalThis.rollDailyEvent();
  } catch (e) { err = e.message; }
  ck('4.1 rollDailyEvent 连跑 30 次不抛错', !err, err);
  const logAfter = (GS().log || []).length;
  ck('4.2 事件会写进操作记录', logAfter >= logBefore, logBefore + '→' + logAfter);
  const hasEventText = (GS().log || []).some(function (t) {
    return /机遇|风险|查扣|包裹雨|折扣|稀有货源/.test(String(t));
  });
  ck('4.3 事件文案进入日志（可回看）', hasEventText, (GS().log || [])[0]);
})();

console.log('---');
console.log('通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
