/* 启动序列 · 渲染层端到端（V6.4）
   走真实 game.js 主循环，验证：
     1. 冷启动第一帧是忠告弹窗（不是直接进游戏）
     2. 点掉忠告后登录屏接管，且底部园区图在加载
     3. 输入框的值变化能让节点树缓存失效（否则"打了字屏幕上看不见"）
     4. 点「注册 / 登录」后登录屏撤掉、开局界面接上
   环境按真机口径：window/document 只读 undefined、禁 eval、canvas 无 rAF。 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function ck(name, cond, detail) {
  if (cond) { pass++; console.log('  OK   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? '  → ' + detail : '')); }
}

['window', 'document', 'location', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
Object.defineProperty(globalThis, 'eval', { value: function () { throw new Error('eval disabled'); }, writable: true, configurable: true });

/* 16ms 一帧、不设上限：登录屏要等缓存重建成新帧，帧数不够会拿到旧命中表 */
let frames = 0;
globalThis.requestAnimationFrame = function (fn) {
  frames++;
  return setTimeout(function () { fn(Date.now() + frames * 16); }, 16);
};

function ctx2d() {
  return new Proxy({ canvas: null, measureText: function (t) { return { width: String(t).length * 12 }; },
    createLinearGradient: function () { return { addColorStop: function () {} }; },
    createRadialGradient: function () { return { addColorStop: function () {} }; },
    createPattern: function () { return {}; } },
    { get: function (t, k) { return k in t ? t[k] : function () {}; }, set: function (t, k, v) { t[k] = v; return true; } });
}
function makeCanvas() { const c = { width: 0, height: 0, _ctx: ctx2d() }; c.getContext = function () { return c._ctx; }; return c; }
const _st = {};
globalThis.wx = {
  getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2, safeArea: { top: 47 } }; },
  createCanvas: function () { return makeCanvas(); },
  createOffscreenCanvas: function (o) { return { width: (o && o.width) || 840, height: (o && o.height) || 380, _ctx: ctx2d(), getContext: function () { return this._ctx; } }; },
  onShow: function () {}, onHide: function () {}, onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
  getStorageSync: function (k) { return k in _st ? _st[k] : ''; }, setStorageSync: function (k, v) { _st[k] = v; },
  removeStorageSync: function (k) { delete _st[k]; }, getStorageInfoSync: function () { return { keys: Object.keys(_st) }; },
  loadImage: function (o) { if (o && o.fail) o.fail({}); }, loadSubpackage: function (o) { if (o && o.fail) o.fail({}); },
  request: function (o) { if (o && o.fail) o.fail({}); }, vibrateShort: function () {},
  showKeyboard: function () {}, onKeyboardInput: function () {}, onKeyboardConfirm: function () {},
  hideKeyboard: function () {}, offKeyboardInput: function () {}, offKeyboardConfirm: function () {},
  showModal: function () {}, setKeepScreenOn: function () {}, triggerGC: function () {},
  createWebAudioContext: undefined,
  getOpenDataContext: function () { return { canvas: makeCanvas(), postMessage: function () {} }; },
  createInnerAudioContext: function () { return { play: function () {}, stop: function () {}, destroy: function () {}, pause: function () {}, onError: function () {}, src: '', volume: 1, loop: false }; }
};

const logs = [];
const ol = console.log;
console.log = function () {};
console.warn = function () { logs.push([].slice.call(arguments).join(' ')); };
let loadErr = null;
try { require(path.join(root, 'game.js')); } catch (e) { loadErr = e; }

setTimeout(function () {
  console.log = ol;
  ck('game.js 完整加载无异常', !loadErr, loadErr && loadErr.message);

  const D = globalThis.__DOC;
  const vis = function (id) { const e = D.getElementById(id); return !!(e && !e._cls.includes('hide')); };

  ck('1 冷启动停在忠告弹窗', vis('law') && !vis('launch') && !vis('boot'),
    'law=' + vis('law') + ' launch=' + vis('launch') + ' boot=' + vis('boot'));

  globalThis.lawOk();
  ck('2 点掉忠告 → 登录屏接管', !vis('law') && vis('launch'));

  /* 输入值变化必须让缓存失效：模拟键盘往 acc-name 里写 */
  const wrap = D.getElementById('launch').children[0];
  const n1 = globalThis.__cachedNode(wrap);
  const label1 = (function find(n) {
    if (!n) return '';
    if (n.t === 'btn' && n.s && n.s.label) return n.s.label;
    for (const c of (n.c || [])) { const r = find(c); if (r) return r; }
    return '';
  })(n1);

  D.getElementById('acc-name').value = '沈万三';
  const n2 = globalThis.__cachedNode(wrap);
  const label2 = (function find(n) {
    if (!n) return '';
    if (n.t === 'btn' && n.s && n.s.label) return n.s.label;
    for (const c of (n.c || [])) { const r = find(c); if (r) return r; }
    return '';
  })(n2);
  ck('3 输入值变化触发节点树重建（不是缓存旧帧）', n1 !== n2, 'label1=' + label1);
  ck('4 新节点树里能看到刚输入的字', label2.indexOf('沈万三') >= 0, 'label2=' + label2);

  /* 登录 → 开局界面 */
  D.getElementById('acc-pass').value = '888888';
  globalThis.accGo();
  ck('5 注册/登录后进开局界面', !vis('launch') && vis('boot'));
  ck('6 名号预填', D.getElementById('boot-name').value === '沈万三', D.getElementById('boot-name').value);

  ck('7 主循环无异常日志', logs.filter(function (s) { return /is not a function|undefined is not/.test(s); }).length === 0,
    logs.slice(0, 2).join(' | '));

  /* 真触摸链路：从命中表里找「游客开始」，按它的真实矩形去点 —— 验证不是只有函数能调、按钮点不动 */
  globalThis.openLaunch();
  setTimeout(function () {
    const eng = globalThis.__engine;
    const hits = eng.getHits();
    const guest = hits.filter(function (n) {
      return n.s && (String(n.s.label || '') + String(n.s.text || '')).indexOf('游客') >= 0;
    })[0];
    ck('8 游客入口进了命中表（可点）', !!guest, 'hits=' + hits.length);

    if (guest) {
      const cx = guest._x + guest._w / 2, cy = guest._y + guest._h / 2;
      ck('9 命中矩形在屏幕内', cx > 0 && cx < eng.W && cy > 0 && cy < eng.H,
        'x=' + cx.toFixed(0) + ' y=' + cy.toFixed(0));
      eng.onTouch(cx, cy);
      ck('10 点游客真的能离开登录屏', !vis('launch'));
    }

    ol('---');
    ol('通过 ' + pass + '，失败 ' + fail);
    process.exit(fail ? 1 : 0);
  }, 120);
}, 500);
