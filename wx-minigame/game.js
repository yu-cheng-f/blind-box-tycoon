/* ============================================================
 * 微信小游戏移植 · 主循环（Phase 2 核心）
 * 链路：adapter 垫片 → DOM 垫片挂静态骨架 → 加载 V4.99 逻辑层 →
 *       每帧把「可见层」转成 ui 节点树画上 Canvas：
 *         头栏 / 走马灯 / 二级返回条 / 可滚动场景 / 底部导航 / 弹层 / 开屏 / 包裹雨
 *       交互：触摸点击 + 纵向拖动滚动 + wx 键盘（输入框）+ K 线离线画布回贴
 *       生命周期：wx.onHide/onShow → document.hidden → 行情暂停 + BGM 停播
 * ============================================================ */
'use strict';

require('./src/adapter').install();
const UI = require('./src/ui');
const { createDocument, CLASS_MAP } = require('./src/dom');
const SHELL = require('./src/game/shell');
const Rank = require('./src/rank');
const Cloud = require('./src/cloud');
const CloudUI = require('./src/cloudui');
const rainfx = require('./src/rainfx');
const fxmod = require('./src/fx');

const canvas = wx.createCanvas();
const engine = UI.createEngine(canvas);
const W = engine.W, H = engine.H;

/* ---------- 动画覆盖层：庆祝粒子 + 包裹雨（V5.01） ---------- */
const FX = fxmod.create(engine);
const RainFX = rainfx.create(engine, {
  isActive: function () {
    return !!(typeof RAIN !== 'undefined' && RAIN && RAIN.phase === 'rain' && !RAIN.ended);
  },
  onCatch: function () {
    RAIN.caught++;
    const cnt = shim.document.getElementById('rainCnt');
    if (cnt) cnt.textContent = '接住 ×' + RAIN.caught;
    if (typeof sfx === 'function') sfx('click');
  }
});

/* ---------- DOM 垫片 + 静态骨架 ---------- */
/* V5.10：真机基础库 3.x 的 window 只读且 undefined，若直接传入会导致
   onclick 求值表 G 是空对象，开屏所有按钮静默失效。回落到 globalThis——
   逻辑层 dump 的函数挂在这里，evalInline 的 with(G) 才能调到。 */
const shim = createDocument(globalThis);   /* V5.14：求值表恒为 globalThis，与逻辑层 window 遮蔽一致 */
/* V5.06：基础库 3.18.1 的全局 document 是只读属性且值为 undefined，
   既不能覆盖也无法镜像。逻辑层各文件已用 `var document/location` 在函数作用域
   遮蔽全局，这里提供垫片源。必须在 require 逻辑层之前设置。 */
globalThis.__DOC = shim.document;
globalThis.__LOC = globalThis.location || { search: '', hash: '', protocol: 'game:', reload: function () {} };
/* V5.03：document/$ 也可能被 3.x 基础库锁成只读，走 defGlobal 兜底
   V5.04：基础库 3.18.1 实测自带「残缺版」document——对象存在但没有
   querySelector 等方法。defGlobal 遇到它只能保留残缺品，逻辑层
   document.querySelector 直接 TypeError。
   解法：全局引用改不了，就把环境自带的对象本身改造成垫片——
   把 shim.document 的自有属性以 getter/setter 转发的方式镜像过去，
   逻辑层读到的 document.querySelector/body/hidden 全部等于垫片实现，
   且后续对 shim.document 的更新（hidden 联动、_navButtons 注入）自动生效。 */
(function () {
  const dg = globalThis.__defGlobal || function (k, v) { globalThis[k] = v; };
  function mirrorDoc(host) {
    const keys = Object.getOwnPropertyNames(shim.document);
    let ok = 0, fail = 0;
    keys.forEach(function (k) {
      const desc = Object.getOwnPropertyDescriptor(shim.document, k);
      const d = { configurable: true, enumerable: true };
      if (desc && (desc.get || desc.set)) { d.get = desc.get; d.set = desc.set; }
      else {
        d.get = function () { return shim.document[k]; };
        d.set = function (x) { shim.document[k] = x; };
      }
      try { Object.defineProperty(host, k, d); ok++; }
      catch (e) {
        try { host[k] = shim.document[k]; ok++; }
        catch (e2) { fail++; console.warn('[game] document.' + k + ' 混入失败'); }
      }
    });
    return fail === 0;
  }
  let placed = false;
  try {
    dg('document', shim.document);
    placed = globalThis.document === shim.document;
  } catch (e) {}
  if (!placed && globalThis.document && typeof globalThis.document === 'object') {
    /* 环境自带 document（只读引用）→ 镜像垫片 */
    if (mirrorDoc(globalThis.document)) {
      console.log('[game] 环境自带 document 已镜像为完整垫片');
    } else {
      console.warn('[game] document 镜像部分失败：逻辑层 DOM 调用可能报错');
    }
  }
  dg('$', shim.$);
})();
shim.document.body.innerHTML = SHELL;
shim.document._navButtons = shim.document.body.querySelectorAll('nav button');

/* K 线等 canvas 元素：离线画布承接 2d 绘制，渲染后回贴主画布。
   V7.8：3.18.1 部分环境（开发者工具/旧基础库）wx.createOffscreenCanvas 不是函数，
   旧代码直接调用会在 bootCommit/chooseTalent 里抛「createOffscreenCanvas is not a function」。
   这里做特性检测：优先 createOffscreenCanvas，退化到 wx.createCanvas（同进程离屏），
   再不行用内存假 ctx 兜底——K 线画不出来，但绝不阻断开局/人才选择主流程。 */
const kBlits = {};   /* id -> { el, oc } */
function makeOffscreenCanvas(w, h) {
  try {
    if (typeof wx.createOffscreenCanvas === 'function') {
      return wx.createOffscreenCanvas({ type: '2d', width: w, height: h });
    }
  } catch (e) {}
  try {
    if (typeof wx.createCanvas === 'function') {
      const c = wx.createCanvas();
      if (c && c.getContext) { c.width = w; c.height = h; return c; }
    }
  } catch (e2) {}
  /* 最后兜底：空壳 ctx，绘制调用全部 no-op（避免 TypeError 打断逻辑）。
     measureText 必须回对象，否则读 .width 得 undefined → 折行算出 NaN。 */
  const noop = function () {};
  const stub = {
    measureText: function (t) { return { width: String(t == null ? '' : t).length * 6 }; },
    createLinearGradient: function () { return { addColorStop: noop }; },
    createRadialGradient: function () { return { addColorStop: noop }; },
    getImageData: function () { return { data: [] }; }
  };
  return {
    width: w, height: h,
    getContext: function () { return new Proxy(stub, { get: function (t, k) { return k in t ? t[k] : noop; } }); }
  };
}
shim.document._ctxFor = function (el) {
  const id = el.attrs.id || ('cv' + Math.random());
  if (!kBlits[id]) {
    kBlits[id] = { el: el, oc: makeOffscreenCanvas(840, 380) };
  }
  return kBlits[id].oc.getContext('2d');
};

/* 输入框：小游戏无 DOM input，点击时唤起 wx 键盘，输入回写 el.value */
shim.document._onInputNeed = function (el) {
  wx.showKeyboard({ defaultValue: el._value || '', maxLength: 64, multiple: false, confirmHold: true, title: '' });
  const onInput = function (res) { el._value = res.value; shim.document._dirty = true; };
  const onConfirm = function () {
    if (wx.offKeyboardInput) wx.offKeyboardInput(onInput);
    if (wx.offKeyboardConfirm) wx.offKeyboardConfirm(onConfirm);
    wx.hideKeyboard({});
  };
  wx.onKeyboardInput(onInput);
  wx.onKeyboardConfirm(onConfirm);
};

/* ---------- 逻辑层加载：data.js 作用域导出 → 全局；逻辑块依序执行 ---------- */
const ctxDump = {};
globalThis.__ctx = ctxDump;
require('./src/game/data.js')();
delete globalThis.__ctx;
/* V7.7：真机基础库 3.x 里 globalThis 就是 window，Window 自带一批只读 getter
   （top/name/length/self/...）。V6.0 把导出段改成静态赋值时，机械地把作用域里
   经 window 原型链可见的 top/name 也导出了（Node 下是 undefined 被 try 吞掉，
   测试全绿；真机下 top 是只读的 window 对象）。这里逐个 try，跳不过就跳过，
   绝不能让一个只读属性把整个逻辑层加载打断——表现：冷启动 TypeError 白屏。 */
Object.keys(ctxDump.dump).forEach(function (k) {
  try { globalThis[k] = ctxDump.dump[k]; } catch (e) {}   /* V5.14：唯一落点 globalThis；只读 getter 直接跳过 */
  /* 基础库 window 若是独立且可写对象，顺手镜像一份供表现层读取；失败无害 */
  try { if (globalThis.window && globalThis.window !== globalThis) globalThis.window[k] = ctxDump.dump[k]; } catch (e) {}
});
const syncWin = globalThis.__syncWindowGlobals || function () {};
require('./src/game/logic_00.js'); syncWin();
require('./src/game/logic_01.js'); syncWin();
require('./src/game/logic_03.js'); syncWin();
require('./src/game/logic_04.js'); syncWin();
require('./src/game/logic_05.js'); syncWin();
require('./src/game/logic_06.js'); syncWin();
require('./src/game/logic_07.js'); syncWin();
require('./src/game/logic_08.js'); syncWin();
require('./src/game/logic_09.js'); syncWin();

/* ---------- 好友身家榜：主域上报 + 右下浮标 + 面板 ---------- */
/* 注意：逻辑层导出的 S 是加载时的快照，newGame 换档后不再同步；
   净资产走 netWorth()（闭包内的实时 S），天数走当前槽存档（每天结算会落盘） */
let lastTickTxt = '', tickShift = 0;
/* 子场景的「返回园区」条右侧留白：浮标停这儿，别压正文按钮（每帧更新，null=默认右下） */
let UIDOCK = null;
const rank = Rank.createRank(engine, {
  dpr: __SCREEN.dpr,
  navH: 58,
  dock: function () { return UIDOCK; },
  getScore: function () { return (typeof netWorth === 'function') ? netWorth() : 0; },
  getDay: function () {
    try {
      if (typeof SLOT_KEYS === 'undefined' || typeof curSlot !== 'function') return 0;
      const raw = localStorage.getItem(SLOT_KEYS[curSlot()]);
      if (!raw) return 0;
      const o = JSON.parse(raw);
      return (o && o.day) || 0;
    } catch (e) { return 0; }
  }
});

/* ---------- 云同步（F12）：本地优先，后端连不上照玩 ---------- */
/* 开发者工具里 127.0.0.1 会被「request 合法域名」校验拦下来，控制台刷红错。
   当前为答辩联调本地后端，已注释掉开发者工具的空地址降级，直连本地 8000 端口。
   使用前必须在「详情→本地设置」勾选「不校验合法域名、web-view、TLS 版本以及 HTTPS 证书」，
   否则会重新出现合法域名红错。真机需备案 HTTPS 域名。 */
(function () {
  var host = 'http://127.0.0.1:8000';
  try {
    // var si = wx.getSystemInfoSync && wx.getSystemInfoSync();
    // if (si && si.platform === 'devtools') host = '';
  } catch (e) {}
  Cloud.cfg(host);
})();
/* 逻辑层（wxGo/doLogin/doReg）拿不到模块，这里挂一份供登录时后台换 openid / 建云端账号。
   连不上就静默失败——本地存档永远是主档。 */
globalThis.__cloudApi = Cloud;
const cloudUI = CloudUI.createCloudUI(engine, Cloud, {
  navH: 58,
  dock: function () { return UIDOCK; },
  getSlot: function () { return (typeof curSlot === 'function') ? curSlot() : 1; },
  getRev: function () {
    /* revision 存本地，首次为 1；云端会校验 revision+1 */
    try { return Number(localStorage.getItem('bbt.cloud.rev') || 0) || 0; } catch (e) { return 0; }
  },
  getSnapshot: function () {
    try {
      if (typeof SLOT_KEYS === 'undefined' || typeof curSlot !== 'function') return {};
      const raw = localStorage.getItem(SLOT_KEYS[curSlot()]);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }
});

/* ---------- 可见层收集 ---------- */
globalThis.__rank = rank;      /* 调试/自动化测试入口（无副作用） */
globalThis.__engine = engine;  /* 同上：测试用它取命中表，验证按钮真的能点到 */
globalThis.__cloud = cloudUI;

/* ---------- V5.01 动画/音频钩子：逻辑层检测到就走小游戏通道 ---------- */
/* V5.14：钩子挂到 globalThis（逻辑层 window 就是它）。旧写法 globalThis.window.__fxBurst
   在 window 为只读 undefined / 冻结对象时会直接抛 TypeError，中断 game.js 顶层执行。 */
globalThis.__fxBurst = FX.burst;                           /* celebrate() 粒子 */
globalThis.__rainAPI = {                                   /* spawnRainBox() 下落动画 */
  spawn: RainFX.spawn,
  done: function () { return RainFX.done(); },
  count: function () { return RainFX.count(); }
};
if (globalThis.__AUDIO_REAL) globalThis.__BGM_LIVE = true; /* bgmStart 走实时合成 */

function hasCls(el, c) { return el && el._cls.indexOf(c) >= 0; }
function el(id) { return shim.document.getElementById(id); }
function collectText(elx) {
  let t = '';
  (elx.children || []).forEach(function (c) {
    if (c.text != null) t += c.text;
    else if (c.tag) t += collectText(c);
  });
  return t.trim();
}

/* 节点缓存：innerHTML + class 没变就复用上一帧的树（图片/行高缓存都保住）。
   V6.4：登录屏的输入值/提示语是子节点 textContent，不会改父节点 _raw，
   只按 _raw 判缓存会导致“打了字屏幕上不显示、暗号错误提示不出来”。
   弹层容器（登录屏、忠告、建号、modal）额外算一份子树签名。 */
const nodeCache = new Map();   /* el -> {key, node} */
/* boot-in（建号表单）必须进深签名：男女/槽位切换是 toggle 后代 button 的 on class，
   根元素 _raw/_cls 不变，若不递归收集后代 class，cachedNode 一直命中旧缓存，
   画面选中态永不刷新 —— 表现为「男女切不了、存档位点不了」。 */
/* hdr：顶栏资金/净资产/天数/称号靠 textContent 逐帧更新，<header> 原本无 id 不进深签名，
   缓存 key 只看根元素 → 钱花了/赚了顶栏数字纹丝不动。加 id 后必须走深签名。 */
/* rainMask：雨停后 rainFoot/rainStage 反复改 innerHTML 换「退出／一口气拆开」按钮，
   根节点 _raw/_cls 不变 → 缓存命中旧树 → 新按钮不进命中表 → 包裹雨弹窗关不掉。
   与 hdr/boot-in 同源，进深签名。 */
/* bnav：底部导航当前项是 toggle 后代 button 的 on class，nav 根元素自己的 class 不变
   （只有进子场景才切 navhide）→ 不在深签名时缓存一直命中旧树，选中高亮永远停在上一页。 */
const DEEP_SIG = { 'launch-in': 1, 'law-in': 1, 'boot-body': 1, 'boot-in': 1, 'mask-box': 1, 'hdr': 1, 'rainMask': 1, 'bnav': 1 };
function deepSig(e) {
  let s = '';
  (function walk(n) {
    if (!n) return;
    if (n.tag === 'input') s += '\u0001' + (n._value || '');
    /* 类名也要进签名：登录⇄注册是靠 toggle('hide') 切的，只看文字不会重建，
       结果就是「点了去注册，界面纹丝不动」 */
    s += '\u0003' + ((n._cls && n._cls.join('.')) || '');
    /* V8.0.12 顶栏音乐按钮切的是 #bgmBar 的内联 display（关→滑条展开），
       类名/文字都不变，不进签名的话缓存命中毒旧树，滑条永远出不来 */
    s += '\u0004' + ((n.style && n.style.display) || '');
    s += '\u0002' + (n._text || n.text || '');
    (n.children || []).forEach(walk);
  })(e);
  return s;
}
function cachedNode(elx) {
  if (!elx) return null;
  const id = elx.attrs && elx.attrs.id;
  /* boot-in 只有 class 没有 id，但它里面装的是建号表单（男女/槽位靠 toggle 后代 class 切换），
     必须做深签名，否则 toggle 后根 key 不变、缓存命中、选中态永不刷新。 */
  const deep = (id && DEEP_SIG[id]) || elx._cls.indexOf('launch-in') >= 0 ||
    elx._cls.indexOf('boot-in') >= 0;
  const key = (elx._raw || elx._text || '') + '|' + elx._cls.join(',') +
    (deep ? '|' + deepSig(elx) : '');
  const hit = nodeCache.get(elx);
  if (hit && hit.key === key) return hit.node;
  const node = shim.toNode(elx);
  nodeCache.set(elx, { key: key, node: node });
  return node;
}
globalThis.__cachedNode = cachedNode;   /* 调试/测试入口：验证缓存键包含输入值 */
function loadImages(root) {
  (function walk(n) {
    if (!n) return;
    if ((n.t === 'img' || n.t === 'banner' || n.t === 'park' || n.t === 'home') && n.s._src && !n.s._loaded && !n.s._loading) {
      n.s._loading = true;
      engine.loadInto(n, n.s._src);
    }
    /* 园区小人贴图单独加载（挂在 n.s._meImg，画在热区之上） */
    if (n.t === 'park' && n.s.me && n.s.me.avatar && !n.s._meImg && !n.s._meLoading) {
      n.s._meLoading = true;
      loadImage(resolveImgSrc(n.s.me.avatar), function (err, im) { if (!err) n.s._meImg = im; });
    }
    /* 背景图卡片（me-card 等）：地址在 _bgimgSrc，载好后挂 _bgimg 供 box() 画 */
    if (n.s._bgimgSrc && !n.s._bgimg && !n.s._bgimgLoading) {
      n.s._bgimgLoading = true;
      loadImage(resolveImgSrc(n.s._bgimgSrc), function (err, im) { if (!err) n.s._bgimg = im; });
    }
    (n.c || []).forEach(walk);
  })(root);
}

/* 滚动：每个场景一份滚动位置，切场景清零 */
let lastSceneId = null;
const scrollY = {};
let touch0 = null, dragging = false, scrollStart = 0, maxScroll = 0;
function curScroll() { return (lastSceneId && scrollY[lastSceneId]) || 0; }
/* 逻辑层要求回到顶部：window.scrollTo(0,0)（switchTab 每次都调）与
   __resetSceneScroll()（同一 section 内切换视图，如拍品列表→拍卖进行中）。
   旧实现 adapter 里是空函数，导致拍卖拍品列表滚到下半屏点进去后，
   拍卖页还停在同一滚动位置，顶部拍品图/价格被滚出屏幕，看着像"排版没了"。 */
try {
  globalThis.scrollTo = function () { if (lastSceneId) scrollY[lastSceneId] = 0; };
  globalThis.__resetSceneScroll = function () { if (lastSceneId) scrollY[lastSceneId] = 0; };
} catch (e) {}

/* V7.8 弹层滚动：网页版 .mask .box{max-height:calc(100dvh - 56px);overflow-y:auto}
   小游戏里弹层是 Canvas 自绘，没有原生 overflow，engine.mask 现在返回 maxScroll，
   这里为每个弹层单独存滚动位置；每次打开新弹层归零。触摸时判定起点落在弹层卡片内，
   就把滚动目标切到弹层（否则滚到被遮住的场景，表现为"弹层滑不动"）。 */
let maskScroll = 0, maskMaxScroll = 0, maskKey = null;
/* 调试/测试入口：验证滚动上限与当前位置（与 __cachedNode 同类，不影响运行） */
globalThis.__scrollState = function () {
  return { scene: lastSceneId, sceneScroll: curScroll(), sceneMax: maxScroll,
           maskScroll: maskScroll, maskMax: maskMaxScroll, maskOpen: (function () {
             try { const m = el('mask'); return !!(m && !hasCls(m, 'hide')); } catch (e) { return false; }
           })() };
};

/* 刘海/状态栏安全顶：登录屏标题不能被系统状态栏压住 */
const SAFE_TOP = (function () {
  try {
    const s = wx.getSystemInfoSync();
    return (s && s.safeArea && s.safeArea.top) || 0;
  } catch (e) { return 0; }
})();

/* 矮屏（<640）把登录区收紧一档：gap 与标题让 40px 出来，
   否则 320×568 这种老机型上「游客开始」会压到园区图上。 */
if (H < 640) {
  const M = CLASS_MAP;
  M['launch-in'].gap = 6;
  M['launch-logo'].fontSize = 19;
  M['launch-logo'].marginBottom = 2;
  M['launch-tag'].marginBottom = 8;
  M['launch-msg'].fontSize = 10;
  M['launch-guest'].marginTop = 4;
  /* V6.9 注册多了一格算术验证码，320×568 上再把字段间距压 20px */
  M['field'].gap = 5;
  M['slim'].marginBottom = 5;
}

/* ---------- V6.6 登录屏底图：园区全景铺满整屏，虚化压暗当底 ----------
   图不是"屏幕底部一条"，而是垫在最下层的一张虚化背景，登录区浮在上面。
   清晰版 park.jpg 缩到 720 宽、轻度高斯模糊(r=3)+压暗后另存 parkbg.jpg
   （54KB；V7.0 把模糊从 r=9 降到 r=3——旧版糊得只剩色块，园景细节全丢；
   比运行时逐帧模糊省得多，也不必依赖 ctx.filter）。
   拿不到图就退回同色暗底，登录流程不受影响。 */
let parkImg = null, parkAsked = false;
function ensureParkBg() {
  if (parkImg || parkAsked) return;
  const src = (typeof IMG !== 'undefined' && (IMG.parkbg || IMG.park)) || '';
  if (!src) return;
  parkAsked = true;
  loadImage(src, function (err, img) { if (!err) parkImg = img; });
}
function drawLaunchBg() {
  const c = engine.ctx;
  c.fillStyle = '#171009'; c.fillRect(0, 0, W, H);

  ensureParkBg();
  if (parkImg) {
    const iw = parkImg.width || 720, ih = parkImg.height || 997;
    const sc = Math.max(W / iw, H / ih);          /* cover：铺满，多出的裁掉 */
    const dw = iw * sc, dh = ih * sc;
    c.drawImage(parkImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
  }

  /* 压暗两层：一层全局压住亮度，一层上下更沉——白字落在任何一张底图上都读得清 */
  c.fillStyle = 'rgba(18,12,7,.58)'; c.fillRect(0, 0, W, H);
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(12,9,6,.62)');
  g.addColorStop(0.42, 'rgba(12,9,6,.12)');
  g.addColorStop(1, 'rgba(12,9,6,.74)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

/* ---------- 主循环 ---------- */
/* V5.13：帧调度只认全局 requestAnimationFrame（adapter 保证注入）。
   真机基础库 3.18.1 的 wx.createCanvas() 返回的 canvas 没有
   requestAnimationFrame 方法，旧代码 canvas.requestAnimationFrame(frame)
   首帧即抛 TypeError → 后续帧全停 → 命中表不刷新 → 点击全部失效。 */
function nextFrame(fn) {
  try {
    if (typeof globalThis.requestAnimationFrame === 'function') {
      return globalThis.requestAnimationFrame(fn);
    }
  } catch (e) {}
  return setTimeout(fn, 16);
}
let lastT = 0;
function frame(ts) {
  const now = (typeof ts === 'number') ? ts : Date.now();
  const dt = lastT ? Math.min(200, now - lastT) : 16;
  lastT = now;

  /* V5.05：window 独立对象时，运行期塞进 window 的全局（__saveFail 等）低频同步 */
  if ((frame.__syncTick = (frame.__syncTick || 0) + 1) % 30 === 0) syncWin();

  /* 生命周期：前后台切换 → document.hidden → 行情暂停/BGM 停播 */
  const doc = shim.document;
  if (doc.hidden !== !!globalThis.__APP_HIDDEN) {
    doc.hidden = !!globalThis.__APP_HIDDEN;
    doc.visibilityState = doc.hidden ? 'hidden' : 'visible';
    doc._fire('visibilitychange');
  }

  const bootEl = el('boot'), maskEl = el('mask'), tutEl = el('tut'),
        lawEl = el('law'), launchEl = el('launch'),
        rainEl = el('rainMask'), headerEl = shim.document.body.querySelector('header'),
        navEl = el('bnav'), backEl = el('backbar'), tickerEl = el('ticker');
  const bootOn = !hasCls(bootEl, 'hide');
  const lawOn = !hasCls(lawEl, 'hide');
  const launchOn = !hasCls(launchEl, 'hide');
  const rainOn = !hasCls(rainEl, 'hide');
  const maskOn = !hasCls(maskEl, 'hide');
  const tutOn = !hasCls(tutEl, 'hide');

  engine.beginFrame('#1c150c');

  /* V6.4 启动序列：健康忠告弹窗（最上层）→ 登录屏 → 原有选档/定名 */
  if (lawOn) {
    const card = cachedNode(el('law-in'));
    engine.mask(card); loadImages(card);
    nextFrame(frame);
    return;
  }
  if (launchOn) {
    drawLaunchBg();
    /* 表单浮在虚化底图上：宽度留 24 边距、最多 420，纵向略偏上（不是正中，
       视觉重心跟着标题走），矮屏内容超高时整体上移，绝不裁字 */
    const card = cachedNode(launchEl.querySelector('.launch-in'));
    const cw = Math.min(engine.W - 48, 420);
    engine.layout(card, cw);
    const offX = (engine.W - cw) / 2;
    const topY = SAFE_TOP + 24, botY = engine.H - 28;
    let top = Math.max(topY, topY + (botY - topY - card._h) * 0.42);
    if (top + card._h > botY) top = Math.max(topY, botY - card._h);
    engine.paint(card, offX, top);
    loadImages(card);
    nextFrame(frame);
    return;
  }

  /* 开屏：求签/建号界面全屏接管 */
  if (bootOn) {
    /* 网页版 .boot 是整屏页面：padding 26px 16px 34px、.boot-in 最宽 520 居中，
       内容从顶部往下排。之前走 engine.mask（380 宽卡片垂直居中），
       所以同一个表单在小游戏里"缩成屏幕中间一坨"，和网页版完全不像。
       内容比屏幕高时允许整体上移，不裁字。 */
    const card = cachedNode(bootEl.querySelector('.boot-in') || bootEl);
    const iv = 16;
    const cw = Math.min(engine.W - iv * 2, 520);
    const offX = (engine.W - cw) / 2;
    engine.layout(card, cw);
    let top = SAFE_TOP + 26;
    const maxH = engine.H - top - 34;
    if (card._h > maxH) top = Math.max(SAFE_TOP + 8, engine.H - 34 - card._h);
    engine.paint(card, offX, top);
    loadImages(card);
    nextFrame(frame);
    return;
  }

  /* 场景层：头栏 → 走马灯 → 可滚动场景 → 返回条 → 底部导航 */
  /* 主界面要从刘海/状态栏安全区下面开始，不能像 boot/launch 那样从 y=0 画。
     真机右上角还有微信系统胶囊（···◎），顶栏右栏的「声音/音乐/重开」
     从 y=0 起画会被状态栏和胶囊压住、三个按钮叠成一团。
     统一加 SAFE_TOP 偏移，胶囊区就空出来了。 */
  let y = SAFE_TOP, hdrH = 0;
  const hdrOn = !hasCls(headerEl, 'hdhide');
  if (hdrOn) {
    const hdr = cachedNode(headerEl);
    engine.drawRoot(hdr, SAFE_TOP);
    loadImages(hdr);
    /* 头栏与正文是分开两棵树绘制的，header 自己的 marginBottom 在自己树里算不进
       正文起点。网页版 header{border-bottom;padding-bottom:10px;margin-bottom:10px}
       同一 DOM 流里浏览器自然留出这 10px；这里必须手动补上，否则横幅直接贴住头栏。 */
    /* 头栏是从 SAFE_TOP 起画的，正文起点必须也带上这个偏移；
       之前只加了 hdr._h，正文整整上移一个安全区高度，走马灯/横幅压在顶栏上，
       看起来就是"顶栏文字叠成一团"。 */
    hdrH = hdr._h + (hdr.s.marginBottom || 0);
    y = SAFE_TOP + hdrH;
  }
  const backOn = !hasCls(backEl, 'hide');
  const tickTxt = collectText(tickerEl);
  const tickDock = !backOn;              /* 浮标占走马灯那行右侧时，文字要让位 */
  const tickRowH = tickDock ? 44 : 26;
  if (tickTxt) {
    engine.ctx.font = '12px sans-serif';
    engine.ctx.fillStyle = '#cfc7b9';
    engine.ctx.textBaseline = 'top';
    const maxTW = W - 32 - (tickDock ? 96 : 0);
    const tw = engine.ctx.measureText(tickTxt).width;
    if (tickTxt !== lastTickTxt) { lastTickTxt = tickTxt; tickShift = 0; }
    if (tw <= maxTW) {
      engine.ctx.fillText(tickTxt, 12, y + 6);
    } else {
      /* 播报文案常常四五十字，直接 slice(0,40) 会砍成半句（"选择人才：……在「我的」里能找到"）。
         改成从右往左慢慢滚，跟网页版的弹幕一致。 */
      tickShift += 0.7;
      if (tickShift > tw + 24) tickShift = 0;
      engine.ctx.save();
      engine.ctx.beginPath(); engine.ctx.rect(8, y, maxTW + 8, 24); engine.ctx.clip();
      engine.ctx.fillText(tickTxt, 12 - tickShift, y + 6);
      engine.ctx.restore();
    }
  }
  /* 「云/榜」停靠：有返回条就停在返回条右侧（走马灯下面一行），
     主界面没有返回条就嵌在走马灯那一行右侧——两种都不会压住正文数值。 */
  UIDOCK = { y: backOn ? (y + tickRowH + 3) : (y + 2) };
  y += tickRowH;

  /* 当前可见场景 */
  let sceneEl = null;
  shim.document.body.querySelectorAll('section').forEach(function (sx) {
    if (!sceneEl && !hasCls(sx, 'hide')) sceneEl = sx;
  });
  const navOn = !hasCls(navEl, 'navhide');
  const navNode = navOn ? cachedNode(navEl) : null;
  /* 导航先排一次：sceneH 要用它的真实高度。以前这里是 navNode._h || 58，
     首帧 nav 还没排过就是 0，场景区被算成整屏高，内容直接画到导航底下
     （「我的」页经营档案和四个标签叠在一起就是这个）。 */
  if (navNode) engine.layout(navNode, W);
  const navH = navNode ? (navNode._h || 58) : 10;
  /* 返回条（子场景顶部的「‹ 返回园区」）是文档流里的第一个块，不是浮层。
     之前它被当成 overlay 画在 sceneTop 上，进子场景第一屏内容被它盖掉 40 多像素。
     网页版 .backbar{position:sticky;margin:-14px -14px 10px}，占位在自己的流里，
     所以这里先排它、拿到真实高度，再把场景起点往下推。 */
  let backH = 0;
  if (!hasCls(backEl, 'hide')) {
    const bb0 = cachedNode(backEl);
    engine.layout(bb0, W);
    backH = bb0._h + 10;                       /* margin-bottom:10 */
  }
  const sceneTop = y + backH;
  const sceneH = H - sceneTop - navH;
  if (sceneEl) {
    if (sceneEl.attrs.id !== lastSceneId) { lastSceneId = sceneEl.attrs.id; scrollY[lastSceneId] = 0; }
    const sr = cachedNode(sceneEl);
    loadImages(sr);
    /* 把可见高度交给场景树：园区大图靠它算"吃掉剩余空间"的真实高度
       （网页版 height:calc(100dvh - 300px) 的等价物），而不是写死 300。 */
    sr.s._availH = sceneH;
    /* 先排一次拿到真实高度，再决定滚动上限（不然 maxScroll 用的是上一帧的高度） */
    engine.layout(sr, W);
    maxScroll = Math.max(0, sr._h - sceneH);
    scrollY[lastSceneId] = Math.min(curScroll(), maxScroll);
    engine.drawRoot(sr, -curScroll(), sceneTop, sceneH);
    /* K 线回贴：逻辑层画进离线画布，这里按节点位置贴回主画布 */
    (function blit(n) {
      if (!n) return;
      if (n.s._canvasId && kBlits[n.s._canvasId]) {
        /* 引擎的 _x/_y 是相对父级的，_ax/_ay 才是本帧的真实屏幕坐标；
           用 _x 贴图会让 K 线在滚动/多层容器里整体错位 */
        const kx = n._ax != null ? n._ax : n._x, ky = n._ay != null ? n._ay : n._y;
        try { engine.ctx.drawImage(kBlits[n.s._canvasId].oc, kx, ky, n._w, n._h); } catch (e) {}
      }
      (n.c || []).forEach(blit);
    })(sr);
  }
  if (!hasCls(backEl, 'hide')) {
    const bb = cachedNode(backEl);
    engine.drawRoot(bb, y);
  }
  if (navNode) {
    loadImages(navNode);
    engine.drawRoot(navNode, H - navH);
  }

  /* 全屏覆盖层：教程提示 / 包裹雨 / 弹层。
     三者都是全屏遮罩，必须在画自己之前清掉下层命中——否则遮罩看着盖住了，
     手指点下去还是会点到下面的建筑/导航（"点哪都没反应或者莫名跳页"多半是这里）。 */
  if (tutOn || rainOn || maskOn) engine.getHits().length = 0;
  if (rainOn) { const rn = cachedNode(rainEl); engine.overlay(rn); loadImages(rn); }
  if (maskOn) {
    const boxEl = el('mask-box');
    const box = cachedNode(boxEl);
    /* 每次 flash() 都会自增 __maskSeq；它变了就是换了个弹层（哪怕内容一样），
       滚动位置归零，从顶部看起——对齐网页版 .box scrollTop=0。 */
    const seq = globalThis.__maskSeq || 0;
    if (seq !== maskKey) { maskKey = seq; maskScroll = 0; }
    maskMaxScroll = engine.mask(box, maskScroll) || 0;
    maskScroll = Math.max(0, Math.min(maskMaxScroll, maskScroll));
    loadImages(box);
  } else {
    maskKey = null; maskScroll = 0; maskMaxScroll = 0;
  }
  /* 新手引导最后画：它是"教你怎么玩"的层，不能被开工手气这类弹层压住。
     （之前 tut 在 mask 之前画，首日两者同时出现时，引导整块被弹层盖掉，
     玩家只看到一张手气卡，指引等于消失） */
  if (tutOn) { const tn = cachedNode(tutEl); engine.overlay(tn); loadImages(tn); }

  /* 好友榜 / 云同步：浮标压在导航之上，面板压在一切之上；弹层/包裹雨期间不出浮标 */
  rank.render(dt, maskOn || tutOn || rainOn);
  cloudUI.render(dt, maskOn || tutOn || rainOn || rank.isOpen());

  /* V5.01 动画覆盖层：庆祝粒子全场景可放；包裹雨只在雨中画（压在雨弹层之上） */
  FX.tick(dt); FX.draw(engine.ctx);
  if (rainOn) { RainFX.tick(dt); RainFX.draw(engine.ctx); }

  nextFrame(frame);
}

/* ---------- 触摸：点击命中 + 场景/弹层纵向拖动滚动 + 滑条拖动 + 包裹接取 ---------- */
let sDrag = null;
/* 本次拖动滚的是哪一层：'mask' | 'scene'。touchstart 时定死，避免中途弹层开合导致串层。 */
let dragLayer = 'scene';
function maskOpen() {
  const mEl = el('mask');
  return !!(mEl && !hasCls(mEl, 'hide'));
}
wx.onTouchStart(function (e) {
  const t = e.changedTouches[0];
  sDrag = engine.sliderAt(t.clientX, t.clientY);   /* 滑条优先：拖动不走滚动/点击 */
  if (sDrag) { touch0 = null; return; }
  touch0 = { x: t.clientX, y: t.clientY }; dragging = false;
  /* 弹层开着 → 这一下手势一律归弹层（内容不超高时它 maxScroll=0，滑了也不动），
     不能让它去滚被遮住的场景：关掉弹层后场景位置突然跳走，很怪。 */
  dragLayer = maskOpen() ? 'mask' : 'scene';
  scrollStart = dragLayer === 'mask' ? maskScroll : curScroll();
});
wx.onTouchMove(function (e) {
  const t = e.changedTouches[0];
  if (sDrag) {
    /* 滑条 _x 是相对父容器坐标，拖动换算要用屏幕绝对坐标 _ax，否则一碰就跳满格或不动 */
    const baseX = sDrag._ax != null ? sDrag._ax : sDrag._x;
    const k = Math.max(0, Math.min(1, (t.clientX - baseX - 10) / Math.max(1, sDrag._w - 20)));
    if (sDrag.s.onInput) sDrag.s.onInput(k);
    return;
  }
  if (!touch0) return;
  if (rank.isOpen() || cloudUI.isOpen()) return;   /* 榜单/云面板打开时锁住底层滚动 */
  const dy = t.clientY - touch0.y;
  if (Math.abs(dy) > 12) dragging = true;
  if (!dragging) return;
  if (dragLayer === 'mask') {
    /* 弹层滚动：向上拖（dy<0）→ 内容上移 → scroll 变大 */
    maskScroll = Math.max(0, Math.min(maskMaxScroll, scrollStart - dy));
  } else if (lastSceneId) {
    scrollY[lastSceneId] = Math.max(0, Math.min(maxScroll, scrollStart - dy));
  }
});
wx.onTouchEnd(function (e) {
  const t = e.changedTouches[0];
  if (sDrag) { sDrag = null; touch0 = null; dragging = false; return; }
  if (!dragging) {
    /* 包裹雨中的包裹优先接取：没碰上包裹才轮到底层按钮（✕ / 拆开） */
    if (RainFX.touch(t.clientX, t.clientY)) { touch0 = null; dragging = false; return; }
    /* 榜单/云同步面板优先吃点击：开着就吃掉全场，关着只吃浮标那一下 */
    if (!rank.onTouch(t.clientX, t.clientY) && !cloudUI.onTouch(t.clientX, t.clientY)) {
      engine.onTouch(t.clientX, t.clientY);
    }
  }
  touch0 = null; dragging = false;
});

/* 启动：逻辑层 logic_09 已在加载时跑 bootStart/showBoot（location 垫片空 hash → 正常开屏） */
frame();
