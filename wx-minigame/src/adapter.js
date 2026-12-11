/* ============================================================
 * V1.0 适配层：把微信小游戏环境伪装成「半个浏览器」
 * 让上层逻辑代码尽量少改就能跑。
 * 覆盖：屏幕尺寸 / localStorage / 音频 / 图片加载 / 定时器（原生已有）
 * ============================================================ */
'use strict';

function install() {
  const sys = wx.getSystemInfoSync();

  /* ---- 安全全局赋值（V5.03）：新版基础库（3.x）把 window 等全局做成
     只读 getter，直接赋值会 throw「Cannot set property window of #<Window>
     which has only a getter」。所有全局注入统一走 defGlobal。 ---- */
  function defGlobal(k, v) {
    try { globalThis[k] = v; return; } catch (e) {}
    try { Object.defineProperty(globalThis, k, { value: v, writable: true, configurable: true }); return; } catch (e) {}
    /* V5.14：逻辑层全局表已锁死 globalThis（不再依赖基础库给的 window/document），
       这里属正常适配路径，降为普通日志，避免 Console 里出现误导性的黄色警告。 */
    console.log('[adapter] 全局 ' + k + ' 环境只读，逻辑层走 globalThis 垫片（正常）');
  }
  globalThis.__defGlobal = defGlobal;   /* game.js 等后续模块复用 */

  /* ---- 屏幕（CSS 逻辑像素，渲染层自己再乘 DPR） ---- */
  defGlobal('__SCREEN', { w: sys.windowWidth, h: sys.windowHeight, dpr: sys.pixelRatio || 2 });

  /* ---- window / location 垫片（V4.99 审计补，V5.03 兼容 3.x 基础库） ----
     逻辑层有 15 处 window.innerWidth/innerHeight（特效层、K 线定位）和
     6 处 location.search/hash（boot 门槛 ?nolog/#quick/#dev）。
     新版基础库自带只读 window（通常即全局对象别名）→ 不覆盖 window 本身，
     只把缺失的垫片属性注入进去；window 属性可写，逻辑层 window.X = v 的
     塞全局行为（CFG/G/Bridge/renderAll…）天然成立。
     旧版无 window → 沿用镜像 Proxy 方案。 */
  const SHIMS = {
    innerWidth: sys.windowWidth, innerHeight: sys.windowHeight,
    devicePixelRatio: sys.pixelRatio || 2,
    addEventListener: function () {},       /* 游戏的 resize/scroll 监听在小游戏里无意义 */
    removeEventListener: function () {},
    scrollTo: function () {},               /* switchTab 每次都调 window.scrollTo(0,0) */
    requestAnimationFrame: function (fn) { return setTimeout(fn, 16); }
  };
  /* V5.14：SHIMS 无条件注入 globalThis——逻辑层的 window 已统一指向 globalThis，
     基础库给的 window 可能是只读 undefined 或冻结对象，绝不能再作为属性注入的唯一落点。
     （旧版只在 hostWin 分支注入 → window 为只读 undefined 时 scrollTo/innerWidth/addEventListener
       全没进全局，逻辑层 window.scrollTo(0,0) 与 K 线定位会拿到 undefined。） */
  for (const k in SHIMS) {
    if (globalThis[k] === undefined) defGlobal(k, SHIMS[k]);
  }
  let hostWin = null;
  try { hostWin = globalThis.window; } catch (e) {}
  if (hostWin && hostWin !== globalThis) {
    /* 独立 window 对象也补一份（供 adapter 之外的表现层代码读取），但逻辑层不再依赖它 */
    for (const k in SHIMS) {
      try { if (hostWin[k] === undefined) hostWin[k] = SHIMS[k]; } catch (e) {}
    }
  } else if (!hostWin) {
    const win = new Proxy(SHIMS, {
      set: function (t, k, v) { t[k] = v; if (!(k in globalThis)) { try { globalThis[k] = v; } catch (e) {} } return true; },
      get: function (t, k) { return k in t ? t[k] : globalThis[k]; }
    });
    defGlobal('window', win);
  }
  /* ---- window 独立对象兜底（V5.05）：逻辑层靠 window.CFG=x 塞全局，
     裸标识符 CFG 要从 globalThis 解析。若 3.x 基础库的 window 是独立对象
     （非全局对象别名），只写 window 会导致裸标识符全部失效。
     此函数把 window 自有属性同步到 globalThis（幂等，window===globalThis 时直接返回），
     game.js 在逻辑层每个模块加载后调用。 ---- */
  globalThis.__syncWindowGlobals = function () {
    var w = globalThis.window;
    if (!w || w === globalThis) return;
    Object.keys(w).forEach(function (k) {
      if (!(k in globalThis)) {
        try { globalThis[k] = w[k]; } catch (e) {}
      }
    });
  };

  /* V5.13：主循环与金币滚动动画都用裸 requestAnimationFrame。
     真机基础库 3.18.1 的 canvas 上没有 requestAnimationFrame 方法，
     而 SHIMS 里的 rAF 只挂在 window（真机 window===undefined 时是 Proxy），
     没进 globalThis，导致 game.js 的 canvas.requestAnimationFrame 直接 TypeError、
     主循环首帧即断，所有点击失效。这里把 rAF 显式注入 globalThis：
     优先用环境原生全局 rAF，没有就用 setTimeout(16) 兜底。 */
  if (typeof globalThis.requestAnimationFrame !== 'function') {
    defGlobal('requestAnimationFrame', function (fn) { return setTimeout(fn, 16); });
  }
  if (typeof globalThis.cancelAnimationFrame !== 'function') {
    defGlobal('cancelAnimationFrame', function (id) { return clearTimeout(id); });
  }

  /* location：boot 门槛只读 search/hash，恒空即可全部跳过（小游戏没有 URL） */
  defGlobal('location', { search: '', hash: '', protocol: 'game:', reload: function () {} });

  /* ---- 前后台切换：游戏用 document.hidden / visibilitychange 暂停行情与 BGM ----
     垫片先记状态并暴露生命周期钩子；boot/game 接好 document 后，把
     doc.hidden = __APP_HIDDEN 并调 doc._listeners.visibilitychange 即可联动 */
  globalThis.__APP_HIDDEN = false;
  wx.onHide && wx.onHide(function () { globalThis.__APP_HIDDEN = true; });
  wx.onShow && wx.onShow(function () { globalThis.__APP_HIDDEN = false; });

  /* ---- localStorage：游戏存档是纯 JSON，wx 存储足够 ---- */
  const mem = {};   /* wx 存储异常时的内存兜底 */
  defGlobal('localStorage', {
    getItem(k) { try { const v = wx.getStorageSync(k); return v === '' ? null : v; } catch (e) { return mem[k] || null; } },
    setItem(k, v) { try { wx.setStorageSync(k, v); } catch (e) { mem[k] = v; } },
    removeItem(k) { try { wx.removeStorageSync(k); } catch (e) { delete mem[k]; } },
    /* V5.14 补齐：logic_01.js:35 的存档槽枚举用 localStorage.length + key(i)，
       旧垫片没实现 → i<undefined 直接跳过，所有存档槽读不出来。 */
    get length() {
      try { const info = wx.getStorageInfoSync && wx.getStorageInfoSync(); return (info && info.keys && info.keys.length) || Object.keys(mem).length; }
      catch (e) { return Object.keys(mem).length; }
    },
    key(i) {
      try { const info = wx.getStorageInfoSync && wx.getStorageInfoSync(); const ks = (info && info.keys) || Object.keys(mem); return ks[i] || null; }
      catch (e) { const ks = Object.keys(mem); return ks[i] || null; }
    }
  });

  /* ---- 音频：游戏用 Web Audio 合成音效（oscillator），微信有兼容层 ----
     基础库 >= 2.19.0 才有 wx.createWebAudioContext，没有就静默降级为假 AudioContext */
  /* V6.1：假 AudioContext 必须实现逻辑层用到的全部节点工厂，否则「静默降级」名不副实。
     data.js 音效合成（tone/masterOut/sfx/BGM）用到：createOscillator / createGain /
     createBiquadFilter / createBufferSource / createDelay / createBuffer，以及 AudioParam 的
     setValueAtTime / linearRampToValueAtTime / exponentialRampToValueAtTime。旧兜底只实现了
     oscillator/gain，真机基础库 <2.19.0（无 wx.createWebAudioContext）时一开箱就
     抛「c.createBiquadFilter is not a function」中断 openBox。这里把节点工厂补全为全套 no-op。 */
  function FakeParam(v) {
    return {
      value: (v == null ? 0 : v),
      setValueAtTime: function () { return this; },
      linearRampToValueAtTime: function () { return this; },
      exponentialRampToValueAtTime: function () { return this; },
      setTargetAtTime: function () { return this; },
      cancelScheduledValues: function () { return this; }
    };
  }
  function FakeNode(extra) {
    var n = { connect: function () { return n; }, disconnect: function () { return n; },
              start: function () {}, stop: function () {} };
    if (extra) for (var k in extra) n[k] = extra[k];
    return n;
  }
  function FakeAudio() {
    return {
      currentTime: 0, sampleRate: 44100, destination: FakeNode(),
      createGain: function () { return FakeNode({ gain: FakeParam(1) }); },
      createOscillator: function () { return FakeNode({ type: 'sine', frequency: FakeParam(440), detune: FakeParam(0) }); },
      createBiquadFilter: function () { return FakeNode({ type: 'lowpass', frequency: FakeParam(350), Q: FakeParam(1), gain: FakeParam(0) }); },
      createBufferSource: function () { return FakeNode({ buffer: null, playbackRate: FakeParam(1), loop: false }); },
      createDelay: function () { return FakeNode({ delayTime: FakeParam(0) }); },
      createBuffer: function (ch, len, sr) {
        return { numberOfChannels: ch || 1, length: len || 1, sampleRate: sr || 44100,
                 getChannelData: function () { return new Float32Array(len || 1); } };
      },
      createDynamicsCompressor: function () { return FakeNode({ threshold: FakeParam(0), knee: FakeParam(0), ratio: FakeParam(0), attack: FakeParam(0), release: FakeParam(0) }); },
      createStereoPanner: function () { return FakeNode({ pan: FakeParam(0) }); },
      resume: function () {}, suspend: function () {}, close: function () {}
    };
  }
  try {
    if (typeof wx.createWebAudioContext === 'function') {
      const c = wx.createWebAudioContext();
      defGlobal('AudioContext', function () { return c; });
      defGlobal('__AUDIO_REAL', true);   /* V5.01：真上下文 → game.js 放开 BGM 实时合成 */
    } else {
      defGlobal('AudioContext', FakeAudio);
    }
  } catch (e) { defGlobal('AudioContext', FakeAudio); }

  /* ---- 图片：分包本地资源（V5.02，替代原 CDN 方案） ----
     83 张图放在 pkg-img/ 分包里（61 jpg + 22 png，2.8MB，主包仍 <4MB）。
     data.js 里的 https://YOUR_CDN_DOMAIN/bbt/xxx.png 占位符不改动（该文件与 H5 共享），
     在 loadImage 统一重写成包内路径。png 名单按实际文件写死，其余按 jpg 解析。 */
  const PNG_SET = { av1: 1, av2: 1, av3: 1, av4: 1, av5: 1, av6: 1,
    ava1: 1, ava2: 1, ava3: 1, avaf1: 1, avaf2: 1, avaf3: 1,
    img00: 1, img01: 1, img02: 1, img03: 1, img48: 1, img49: 1, img50: 1,
    img51: 1, img52: 1, img53: 1, img77: 1, img78: 1, img79: 1,
    img80: 1, img81: 1, img82: 1 };
  const CDN_PREFIX = 'https://YOUR_CDN_DOMAIN/bbt/';

  defGlobal('resolveImgSrc', function (url) {
    if (typeof url !== 'string' || url.indexOf(CDN_PREFIX) !== 0) return url;
    const name = url.slice(CDN_PREFIX.length).replace(/\.[a-z]+$/i, '');
    return 'pkg-img/' + name + (PNG_SET[name] ? '.png' : '.jpg');
  });

  defGlobal('loadImage', function (url, cb) {
    /* 分包未就绪 → 排队，ready 后统一放行（真机首次启动要下 2.8MB 分包） */
    if (!globalThis.__PKG_READY) { globalThis.__IMG_QUEUE.push([url, cb]); return; }
    const real = globalThis.resolveImgSrc(url);
    const img = (typeof canvas !== 'undefined' && canvas.createImage) ? canvas.createImage()
              : (wx.createImage ? wx.createImage() : null);
    if (!img) { cb && cb(new Error('no image api')); return; }
    img.onload = function () { cb && cb(null, img); };
    img.onerror = function (e) { cb && cb(e); };
    img.src = real;
  });

  /* ---- 分包加载：pkg-img 就绪前图片请求全部排队 ----
     loadSubpackage 不存在（mock/老基础库）或下载失败 → 直接放行，
     图片走各自 onerror，主流程永不被分包卡死 */
  defGlobal('__PKG_READY', false);
  defGlobal('__IMG_QUEUE', []);
  function pkgReady() {
    if (globalThis.__PKG_READY) return;
    globalThis.__PKG_READY = true;
    const q = globalThis.__IMG_QUEUE;
    globalThis.__IMG_QUEUE = [];
    for (let i = 0; i < q.length; i++) { try { globalThis.loadImage(q[i][0], q[i][1]); } catch (e) {} }
  }
  if (typeof wx.loadSubpackage === 'function') {
    wx.loadSubpackage({
      name: 'pkg-img',
      success: pkgReady,
      fail: function (e) { console.warn('[adapter] pkg-img 分包加载失败，图片降级:', e && e.errMsg); pkgReady(); }
    });
  } else { pkgReady(); }

  /* ---- 游戏里用到的 navigator 抖动（小游戏没有 navigator，包一层 try） ---- */
  try {
    if (!globalThis.navigator) {
      Object.defineProperty(globalThis, 'navigator', { value: { vibrate: function () { try { wx.vibrateShort({ type: 'light' }); } catch (e) {} } }, configurable: true });
    } else if (typeof globalThis.navigator.vibrate !== 'function') {
      globalThis.navigator.vibrate = function () { try { wx.vibrateShort({ type: 'light' }); } catch (e) {} };
    }
  } catch (e) { /* 环境只读就算了，抖动不是核心功能 */ }
}

module.exports = { install: install };
