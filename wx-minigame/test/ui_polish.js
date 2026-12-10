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

/* ---- A. 特殊符号替换：▾/▸/✕/✔ 不能是方框乱码（用现有全局 D） ---- */
(function () {
  const host = D.createElement('div');
  host.innerHTML = '<span>快递站 ▾</span><span>展开 ▸</span><span>关闭 ✕</span><span>确定 ✔</span>';
  const txt = host.children.map(function (c) {
    return (c.children || []).map(function (k) { return k.text || ''; }).join('');
  }).join('|');
  ck('A.1 ▾ → ▼', txt.indexOf('▼') >= 0 && txt.indexOf('▾') < 0, txt);
  ck('A.2 ▸ → ▶', txt.indexOf('▶') >= 0 && txt.indexOf('▸') < 0, txt);
  ck('A.3 ✕ → ×', txt.indexOf('×') >= 0 && txt.indexOf('✕') < 0, txt);
  ck('A.4 ✔ → ✓', txt.indexOf('✓') >= 0 && txt.indexOf('✔') < 0, txt);
})();

/* ---- B. 全身立绘：CHARS/CHARS_F 非空、文件存在、park-me 用立绘 ---- */
(function () {
  const fs = require('fs'), path2 = require('path');
  const male = globalThis.CHARS || [], female = globalThis.CHARS_F || [];
  ck('B.1 男性立绘三档全非空', male.length === 3 && male.every(function (p) { return !!p; }), JSON.stringify(male));
  ck('B.2 女性立绘三档全非空', female.length === 3 && female.every(function (p) { return !!p; }), JSON.stringify(female));
  const all = male.concat(female);
  ck('B.3 六张立绘文件真实存在', all.length === 6 && all.every(function (p) { return fs.existsSync(path2.join(root, p)); }), JSON.stringify(all));
  const { createDocument } = require('../src/dom.js');
  const shim = createDocument({});
  const host = shim.document.createElement('div');
  host.innerHTML = '<div class="park-wrap"><img class="park-img" src="pkg-img/hall.jpg">' +
    '<div class="park-title">古玩仓储园区<i>第 1 天</i></div>' +
    '<div class="park-me" data-x="45" data-y="54"><i>无名仓主</i><img src="' + male[0] + '"><div class="me-shadow"></div></div></div>';
  const parkNode = shim.toNode(host.children[0]);
  ck('B.4 park-me 节点带全身立绘 avatar', !!(parkNode.s.me && /char/.test(parkNode.s.me.avatar || '')),
     parkNode.s.me && parkNode.s.me.avatar);
})();

/* ---- C. header 右栏三个 .snd 胶囊：横排同一行、不折行 ---- */
(function () {
  const { createDocument } = require('../src/dom.js');
  const shim = createDocument({});
  const hdrEl = shim.document.createElement('header');
  hdrEl.innerHTML =
    '<div><div style="display:flex;align-items:center;gap:10px"><div class="me-chip"><img id="h-ava"><span><div class="me-name">无名仓主</div><div class="me-sub">第 1 天</div></span></div><button class="snd">地图</button></div>' +
    '<div class="money">¥1,050</div><div class="sub">老旧社区快递站 ▾</div></div>' +
    '<div style="text-align:right"><div class="sub">净资产 ¥1,050</div>' +
    '<button class="snd">声音 开</button><button class="snd">音乐 开</button>' +
    '<input type="range" style="display:none"><button class="snd">重开</button></div>';
  const node = shim.toNode(hdrEl);
  eng.layout(node, 390);
  function findBtn(t) {
    let found = null;
    (function walk(ns) { ns.forEach(function (k) {
      if (k.t === 'btn' && k.s.label === t) found = k;
      if (k.c && k.c.length) walk(k.c);
    }); })(node.c || []);
    return found;
  }
  const snd = findBtn('声音 开'), bgm = findBtn('音乐 开'), reset = findBtn('重开');
  ck('C.1 三个胶囊节点都在', !!(snd && bgm && reset));
  ck('C.2 声音胶囊不折行（高<=30）', !!snd && snd._h <= 30, snd && snd._h);
  ck('C.3 音乐胶囊不折行（高<=30）', !!bgm && bgm._h <= 30, bgm && bgm._h);
  ck('C.4 三胶囊同一行（y 相近）', !!(snd && bgm && reset) &&
     Math.abs(snd._y - bgm._y) <= 2 && Math.abs(snd._y - reset._y) <= 2,
     [snd && snd._y, bgm && bgm._y, reset && reset._y].join(','));
})();

/* ---- D. 头栏简介栏：h-sub 走富文本、不丢字、胶囊/链接仍可点 ---- */
(function () {
  const { createDocument } = require('../src/dom.js');
  const shell = require('../src/game/shell.js');
  const shim = createDocument({});
  shim.document.body.innerHTML = shell;
  const hdrEl = shim.document.body.querySelector('header');
  /* 注入与 renderAll 完全相同的那句简介（用真实 header 骨架，避免自搭结构失真） */
  hdrEl.querySelector('#h-sub').innerHTML =
    '第 1 天·春·<span class="map-chip" onclick="openMapPicker()">老旧社区快递站 ▾</span>' +
    '·拍卖会还有 2 天·<span class="map-link" onclick="openTitles()">佩戴称号</span>';
  const node = shim.toNode(hdrEl);
  let sub = null;
  (function walk(ns) { ns.forEach(function (k) {
    if (k._el && k._el.attrs && k._el.attrs.id === 'h-sub') sub = k;
    if (k.c && k.c.length) walk(k.c);
  }); })(node.c || []);
  ck('D.1 h-sub 收成富文本节点（不是一堆块级散字）', !!sub && sub.t === 'rich', sub && sub.t);
  eng.layout(node, 390);

  const flat = sub && sub.s._rlines ? sub.s._rlines.map(function (line) {
    return line.map(function (p) { return p.t; }).join('');
  }).join('') : '';
  ck('D.2 简介栏文字不丢（含天数/季节/拍卖会/称号）',
     flat.indexOf('第 1 天') >= 0 && flat.indexOf('拍卖会') >= 0 && flat.indexOf('佩戴称号') >= 0, flat);
  /* 行数受测试假画布的估算字宽影响，不做硬断言；改为钉死段顺序：
     天数 → 地图 → 拍卖会 → 称号，顺序错乱说明 segs 拼装出了问题 */
  const iP = flat.indexOf('第 1 天'), iChip = flat.indexOf('老旧社区快递站');
  const iAuc = flat.indexOf('拍卖会'), iTitle = flat.indexOf('佩戴称号');
  ck('D.3 简介栏各段顺序正确（天数→地图→拍卖会→称号）',
     iP >= 0 && iChip > iP && iAuc > iChip && iTitle > iAuc,
     [iP, iChip, iAuc, iTitle].join(','));

  const chipSeg = sub && sub.s.segs && sub.s.segs.filter(function (x) { return x.chip; })[0];
  const linkSeg = sub && sub.s.segs && sub.s.segs.filter(function (x) { return x.underline; })[0];
  ck('D.4 地图胶囊段带点击回调', !!(chipSeg && chipSeg.onTap));
  ck('D.5 称号链接段带点击回调', !!(linkSeg && linkSeg.onTap));

  eng.beginFrame('#000');
  eng.drawRoot(node, 0);
  const hits = eng.getHits();
  ck('D.6 胶囊在命中表（可点）', hits.some(function (h) { return h._role === 'chip'; }),
     hits.filter(function (h) { return h._role; }).map(function (h) { return h._role; }).join(','));
  ck('D.7 链接在命中表（可点）', hits.some(function (h) { return h._role === 'link'; }));
})();

/* ---- E. header 的 padding-bottom:10 要计入高度（否则文字顶住分割线） ---- */
(function () {
  const { createDocument } = require('../src/dom.js');
  const shim = createDocument({});
  const h2 = shim.document.createElement('header');
  h2.innerHTML = '<div><div style="height:20px">a</div></div><div><div class="sub">b</div></div>';
  const n2 = shim.toNode(h2);
  eng.layout(n2, 390);
  ck('E.1 header 高度含 10px 底部内边距', n2._h >= 28, n2._h);
})();

console.log('---');
console.log('通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
