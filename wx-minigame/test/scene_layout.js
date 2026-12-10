/* 场景大图/横幅/入口命中区回归（V7.1）
   这一轮修的是"界面塌方"类问题，全靠在真机同款环境里实测尺寸：
     1. .banner 必须 150px 高满宽（网页版 .banner{height:150px}），不能是 340×340 方块
     2. .park-wrap 必须满宽、按屏幕高度算（网页版 calc(100dvh-300px)），不能是方形
     3. 普通 img 必须按图片真实宽高比，不能一律 340×340
     4. 登录屏「去注册 / 先逛逛·游客开始」要带 hitH，命中区比 17px 视觉高更大
   钉死这些，防止以后调布局又把大图打回方形、把入口点成"点不动"。 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

globalThis.__SCREEN = { w: 390, h: 844, dpr: 1 };
['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
const rafQ = [];
globalThis.requestAnimationFrame = function (fn) { rafQ.push(fn); return rafQ.length; };
globalThis.cancelAnimationFrame = function () {};
function pump(n) { for (let i = 0; i < n && rafQ.length; i++) { const f = rafQ.shift(); try { f(Date.now()); } catch (e) {} } }
function ctx2d() {
  return new Proxy({ canvas: null, measureText: function (s) { return { width: String(s).length * 12 }; },
    createLinearGradient: function () { return { addColorStop: function () {} }; },
    createRadialGradient: function () { return { addColorStop: function () {} }; } }, {
    get: function (o, k) { return k in o ? o[k] : function () {}; },
    set: function (o, k, v) { o[k] = v; return true; }
  });
}
function fakeImage() {
  const im = { width: 760, height: 428, naturalWidth: 760, naturalHeight: 428, _src: '' };
  /* 真机 img.src 赋值后异步 onload；这里同步回调，等价"图已加载完"的状态 */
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
  else { console.log('FAIL ' + name + (extra != null ? ' :: ' + extra : '')); bad++; }
}

const _st = {};
globalThis.wx = {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 1 }; },
  createCanvas: canvas,
  createImage: fakeImage,
  createOffscreenCanvas: function (o) { return { width: (o && o.width) || 840, height: (o && o.height) || 380, _ctx: ctx2d(), getContext: function () { return this._ctx; } }; },
  onShow: function () {}, onHide: function () {}, onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
  getStorageSync: function (k) { return k in _st ? _st[k] : ''; }, setStorageSync: function (k, v) { _st[k] = v; },
  removeStorageSync: function (k) { delete _st[k]; }, getStorageInfoSync: function () { return { keys: Object.keys(_st) }; },
  loadImage: function (o) { if (o && o.success) o.success({ width: 760, height: 428, naturalWidth: 760, naturalHeight: 428 }); },
  loadSubpackage: function (o) { if (o && o.success) o.success({}); },
  request: function (o) { o.fail && o.fail({}); }, vibrateShort: function () {}, showKeyboard: function () {},
  onKeyboardInput: function () {}, onKeyboardConfirm: function () {}, hideKeyboard: function () {},
  offKeyboardInput: function () {}, offKeyboardConfirm: function () {}, showModal: function () {}, setKeepScreenOn: function () {},
  triggerGC: function () {}, createInnerAudioContext: function () { return { play: function () {}, stop: function () {}, destroy: function () {}, pause: function () {}, onError: function () {}, src: '', volume: 1, loop: false }; }
};

require(path.join(root, 'game.js'));
const eng = globalThis.__engine, D = globalThis.__DOC;
globalThis.appStart(); globalThis.lawOk(); pump(4);

/* ---- 1. 登录屏入口按钮带 hitH（比 17px 视觉高更大，真机好点） ---- */
(function () {
  function find(kw) { return eng.getHits().find(function (n) { return JSON.stringify(n.s.label || n.s.text || '').indexOf(kw) >= 0; }); }
  const reg = find('去注册'), guest = find('游客');
  ck('1.1 「去注册」节点存在', !!reg);
  ck('1.2 「去注册」hitH >= 30（可点区大于视觉 17px）', reg && reg.s.hitH >= 30, reg && reg.s.hitH);
  ck('1.3 「先逛逛·游客开始」节点存在', !!guest);
  ck('1.4 「游客开始」hitH >= 30', guest && guest.s.hitH >= 30, guest && guest.s.hitH);
})();

/* 进入游戏 */
globalThis.guestGo();
const nm = D.getElementById('boot-name'); if (nm) nm.value = '测试';
globalThis.bootCommit && globalThis.bootCommit();
pump(3);

/* ---- 2. 园区页 park：满宽、按屏幕高算，不是 340 方块 ---- */
globalThis.switchTab('hall'); pump(6);
(function () {
  const node = globalThis.__toNode ? null : null;
  const parkEl = D.getElementById('scene-hall').querySelector('.park-wrap');
  const r = parkEl && parkEl._rect;
  ck('2.1 园区大图容器已布局', !!r && r.width > 0, r && JSON.stringify(r));
  ck('2.2 园区大图满宽（>=340），不是方形小图', !!r && r.width >= 340, r && r.width);
  ck('2.3 园区大图高度按屏幕算（>=460，网页版 min-height），不是 340 方', !!r && r.height >= 460, r && r.height);
  /* V7.5：.park-wrap{margin:0 -14px 10px} 是满宽出血，不是缩在 14px 里 */
  ck('2.4 园区大图左右出血到屏边（left<=0 且宽>=屏宽-2）',
     !!r && r.left <= 0.5 && r.width >= 388, r && (r.left + ' / ' + r.width));
  /* 用 fillH 吃满剩余高度：底部提示条要落在导航上方，页面不留大片黑 */
  /* 导航按钮的真实矩形（命中表可能被教程层清过，直接读布局矩形更稳） */
  const navBtnEl = D.getElementById('bnav') && D.getElementById('bnav').querySelector('button');
  const nb = navBtnEl && navBtnEl._rect;
  ck('2.5 底部导航停在屏幕底（top >= 780）', !!nb && nb.top >= 780, nb && nb.top);
  ck('2.6 园区图底边不压到导航（底 <= 导航顶）',
     !!r && !!nb && (r.top + r.height) <= nb.top + 1,
     r && nb && ((r.top + r.height) + ' vs ' + nb.top));
})();

/* ---- 3. 私人库房 banner：150 高、满宽，不是 340 方形 ---- */
globalThis.switchTab('store'); pump(6);
(function () {
  const bEl = D.getElementById('scene-store').querySelector('.banner');
  const r = bEl && bEl._rect;
  ck('3.1 私人库房横幅已布局', !!r, r && JSON.stringify(r));
  ck('3.2 横幅高度正好 150（网页版 .banner{height:150px}）', !!r && Math.abs(r.height - 150) <= 1, r && r.height);
  ck('3.3 横幅满宽（>340）', !!r && r.width > 340, r && r.width);
})();

/* ---- 4. 我的页小院：整块收成 home 节点（图 + 房名 + 四扇门叠图），
       高度必须按 home.jpg(760×428) 的真实比例，不能是正方形 ---- */
globalThis.switchTab('me'); pump(6);
(function () {
  const el = D.getElementById('scene-me').querySelector('.home-scene');
  const r = el && el._rect;
  ck('4.1 小院场景已布局', !!r && r.width > 340, r && JSON.stringify(r));
  const want = 760 / 428;
  const got = r ? r.width / r.height : 0;
  ck('4.2 小院高度按图片真实比例（760:428）', !!r && Math.abs(got - want) / want < 0.06,
     r && (r.width + 'x' + r.height + ' ratio ' + got.toFixed(2)));
})();

console.log('---');
console.log('通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
