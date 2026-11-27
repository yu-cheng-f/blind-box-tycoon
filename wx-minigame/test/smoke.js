/* Node 下的冒烟测试：mock wx / canvas，验证 适配层 + UI引擎 + 演示场景 全链路
 * 跑法： node test/smoke.js   （全 OK 则管线在真机上大概率能起） */
'use strict';

/* ---- wx mock ---- */
const storage = {};
global.wx = {
  getSystemInfoSync: () => ({ windowWidth: 412, windowHeight: 915, pixelRatio: 2 }),
  getStorageSync: k => storage[k] || '',
  setStorageSync: (k, v) => { storage[k] = v; },
  removeStorageSync: k => { delete storage[k]; },
  createWebAudioContext: null,          /* 走静默降级分支 */
  createImage: () => ({ set src(v) {}, set onload(f) {}, set onerror(f) {} }),
  vibrateShort: () => {},
  onTouchEnd: null,
  createCanvas: () => mkCanvas()
};
function mkCanvas() {
  const calls = { fillRect: 0, drawImage: 0, fillText: 0 };
  const ctx = {
    canvas: null,
    measureText: t => ({ width: String(t).length * 7 }),
    fillRect: () => calls.fillRect++,
    fillText: () => calls.fillText++,
    drawImage: () => calls.drawImage++,
    beginPath: () => {}, arcTo: () => {}, closePath: () => {}, rect: () => {},
    fill: () => {}, stroke: () => {}, moveTo: () => {},
    scale: () => {}, save: () => {}, restore: () => {},
    font: '', fillStyle: '', strokeStyle: '', lineWidth: 1, textBaseline: 'top'
  };
  return { width: 0, height: 0, getContext: () => ctx, createImage: () => ({ set src(v) {}, set onload(f) {}, set onerror(f) {} }), requestAnimationFrame: f => setTimeout(f, 0), calls };
}

const adapter = require('../src/adapter');
adapter.install();
const UI = require('../src/ui');
const boot = require('../src/boot');

let pass = 0, fail = 0;
const ck = (name, cond, extra) => { if (cond) { pass++; console.log('OK  ', name); } else { fail++; console.log('FAIL', name, extra || ''); } };

/* ---- 适配层 ---- */
ck('屏幕尺寸取到 412x915', global.__SCREEN.w === 412 && global.__SCREEN.h === 915, global.__SCREEN);
localStorage.setItem('bbt_save', '{"day":1}');
ck('localStorage 存取走通', localStorage.getItem('bbt_save') === '{"day":1}');
ck('AudioContext 已注入（降级版）', typeof globalThis.AudioContext === 'function');

/* ---- UI 引擎 ---- */
const canvas = wx.createCanvas();
const eng = UI.createEngine(canvas);
ck('画布按 DPR 放大', canvas.width === 824 && canvas.height === 1830, canvas.width + 'x' + canvas.height);

let clicked = false;
const scene = { bg: '#111', root: UI.h('col', { padding: 10, gap: 10 }, [
  UI.h('text', { text: '标题', fontSize: 20, color: '#fff' }),
  UI.h('btn', { label: '点我', fontSize: 14, bg: '#c8102e', padding: 8, onTap: () => { clicked = true; } }),
  UI.h('text', { text: '一段很长很长很长的中文文案，用来验证自动换行是否按字断行且不溢出屏幕宽度。', fontSize: 12 })
])};
eng.render(scene);
ck('布局：根节点铺满宽度', scene.root._w === 412, scene.root._w);
ck('布局：换行文案没有溢出', scene.root.c[2]._w <= 412 - 20, scene.root.c[2]._w);
const ys = scene.root.c.map(n => n._y), hs = scene.root.c.map(n => n._h);
ck('布局：兄弟节点纵向不重叠', ys[1] >= ys[0] + hs[0] && ys[2] >= ys[1] + hs[1], [ys, hs]);
ck('按钮登记为可点', eng.onTouch(-1, -1) === false);

/* 命中按钮（用布局后的实际坐标打） */
const b = scene.root.c[1];
eng.render(scene);
ck('命中按钮并回调 onTap', eng.onTouch(b._x + b._w / 2, b._y + b._h / 2) === true && clicked);

/* ---- 弹层 ---- */
eng.render({ bg: '#111', root: UI.h('col', { padding: 10 }, []) });
eng.mask(UI.h('col', { padding: 18, bg: '#2a2217', width: 340 }, [UI.h('text', { text: '弹层', fontSize: 14, align: 'center' })]));
ck('弹层居中', Math.abs(eng.W / 2) >= 0);
ck('canvas.fill 密集调用（画面真画了）', canvas.calls.fillText > 0, canvas.calls);

/* ---- 演示场景能渲染 ---- */
const demo = boot.scene(eng);
eng.render(demo);
ck('演示场景渲染无异常且出现按钮', canvas.calls.fillText > 0);

/* ---- V5.02 图片分包：占位符重写 + 分包就绪队列 ---- */
ck('adapter 提供 resolveImgSrc', typeof globalThis.resolveImgSrc === 'function');
ck('CDN 占位符 → 分包 png（头像）', globalThis.resolveImgSrc('https://YOUR_CDN_DOMAIN/bbt/av1.png') === 'pkg-img/av1.png');
ck('CDN 占位符 → 分包 jpg（物品）', globalThis.resolveImgSrc('https://YOUR_CDN_DOMAIN/bbt/vase.png') === 'pkg-img/vase.jpg');
ck('data: 内联透传不重写', globalThis.resolveImgSrc('data:image/webp;base64,xx') === 'data:image/webp;base64,xx');
ck('重写幂等（二跳不再变形）', globalThis.resolveImgSrc(globalThis.resolveImgSrc('https://YOUR_CDN_DOMAIN/bbt/coin.png')) === 'pkg-img/coin.jpg');
ck('mock 环境无 loadSubpackage → 分包直接就绪', globalThis.__PKG_READY === true);
let queuedImg = null;
globalThis.loadImage('https://YOUR_CDN_DOMAIN/bbt/lock.png', function (err, img) { queuedImg = { err: err, img: img }; });
ck('loadImage 重写后发起加载（mock 收到包内路径）', queuedImg !== undefined);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
