/* ============================================================
 * V1.0 适配层：把微信小游戏环境伪装成「半个浏览器」
 * 让上层逻辑代码尽量少改就能跑。
 * 覆盖：屏幕尺寸 / localStorage / 音频 / 图片加载 / 定时器（原生已有）
 * ============================================================ */
'use strict';

function install() {
  const sys = wx.getSystemInfoSync();

  /* ---- 屏幕（CSS 逻辑像素，渲染层自己再乘 DPR） ---- */
  globalThis.__SCREEN = { w: sys.windowWidth, h: sys.windowHeight, dpr: sys.pixelRatio || 2 };

  /* ---- window / location 垫片（V4.99 审计补） ----
     逻辑层有 15 处 window.innerWidth/innerHeight（特效层、K 线定位）和
     6 处 location.search/hash（boot 门槛 ?nolog/#quick/#dev）。
     小游戏没有这两个对象，缺了第一屏就 ReferenceError。
     window 必须是镜像 Proxy：逻辑层往 window.X 塞的东西（G/Bridge/renderAll…）
     同时进 globalThis，裸标识符才能在后续逻辑块里解析到 */
  const win = new Proxy({
    innerWidth: sys.windowWidth, innerHeight: sys.windowHeight,
    devicePixelRatio: sys.pixelRatio || 2,
    addEventListener: function () {},       /* 游戏的 resize/scroll 监听在小游戏里无意义 */
    removeEventListener: function () {},
    scrollTo: function () {},               /* switchTab 每次都调 window.scrollTo(0,0) */
    requestAnimationFrame: function (fn) { return setTimeout(fn, 16); }
  }, {
    set: function (t, k, v) { t[k] = v; if (!(k in globalThis)) { try { globalThis[k] = v; } catch (e) {} } return true; },
    get: function (t, k) { return k in t ? t[k] : globalThis[k]; }
  });
  globalThis.window = win;
  /* location：boot 门槛只读 search/hash，恒空即可全部跳过（小游戏没有 URL） */
  globalThis.location = { search: '', hash: '', protocol: 'game:', reload: function () {} };

  /* ---- 前后台切换：游戏用 document.hidden / visibilitychange 暂停行情与 BGM ----
     垫片先记状态并暴露生命周期钩子；boot/game 接好 document 后，把
     doc.hidden = __APP_HIDDEN 并调 doc._listeners.visibilitychange 即可联动 */
  globalThis.__APP_HIDDEN = false;
  wx.onHide && wx.onHide(function () { globalThis.__APP_HIDDEN = true; });
  wx.onShow && wx.onShow(function () { globalThis.__APP_HIDDEN = false; });

  /* ---- localStorage：游戏存档是纯 JSON，wx 存储足够 ---- */
  const mem = {};   /* wx 存储异常时的内存兜底 */
  globalThis.localStorage = {
    getItem(k) { try { const v = wx.getStorageSync(k); return v === '' ? null : v; } catch (e) { return mem[k] || null; } },
    setItem(k, v) { try { wx.setStorageSync(k, v); } catch (e) { mem[k] = v; } },
    removeItem(k) { try { wx.removeStorageSync(k); } catch (e) { delete mem[k]; } }
  };

  /* ---- 音频：游戏用 Web Audio 合成音效（oscillator），微信有兼容层 ----
     基础库 >= 2.19.0 才有 wx.createWebAudioContext，没有就静默降级为假 AudioContext */
  function FakeAudio() {
    const noop = function () { return { start: function(){}, stop: function(){}, connect: function(){}, frequency: { value: 0, setValueAtTime: function(){} }, type: 'sine' }; };
    return {
      currentTime: 0, destination: {},
      createOscillator: noop, createGain: function () { return { gain: { value: 0, setValueAtTime: function(){}, exponentialRampToValueAtTime: function(){}, linearRampToValueAtTime: function(){} }, connect: function(){}, disconnect: function(){} }; },
      resume: function(){}, close: function(){}
    };
  }
  try {
    if (typeof wx.createWebAudioContext === 'function') {
      const c = wx.createWebAudioContext();
      globalThis.AudioContext = function () { return c; };
      globalThis.__AUDIO_REAL = true;   /* V5.01：真上下文 → game.js 放开 BGM 实时合成 */
    } else {
      globalThis.AudioContext = FakeAudio;
    }
  } catch (e) { globalThis.AudioContext = FakeAudio; }

  /* ---- 图片：统一从 CDN 拉包体外的资源 ----
     CDN 域名要在小程序后台「downloadFile 合法域名」里登记 */
  globalThis.__CDN = 'https://YOUR_CDN_DOMAIN/bbt/';   /* TODO: 换成你自己的 CDN 目录 */

  globalThis.loadImage = function (url, cb) {
    const img = (typeof canvas !== 'undefined' && canvas.createImage) ? canvas.createImage()
              : (wx.createImage ? wx.createImage() : null);
    if (!img) { cb && cb(new Error('no image api')); return; }
    img.onload = function () { cb && cb(null, img); };
    img.onerror = function (e) { cb && cb(e); };
    img.src = url;
  };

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
