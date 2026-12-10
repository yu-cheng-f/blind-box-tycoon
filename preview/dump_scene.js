/* 导出某个场景页的真实布局（验证 grid / flex 是否按网页版排） */
'use strict';
const fs = require('fs'), path = require('path');
const root = '/workspace/wx-minigame';
const SW = 390, SH = 844;
globalThis.__SCREEN = { w: SW, h: SH, dpr: 1 };
const _st = {};
globalThis.wx = {
  getSystemInfoSync: () => ({ windowWidth: SW, windowHeight: SH, pixelRatio: 1 }),
  onShow() {}, onHide() {}, onTouchStart() {}, onTouchMove() {}, onTouchEnd() {},
  getStorageSync: k => (k in _st ? _st[k] : ''), setStorageSync: (k, v) => { _st[k] = v; },
  removeStorageSync: k => { delete _st[k]; }, getStorageInfoSync: () => ({ keys: Object.keys(_st) }),
  loadImage() {}, request(o) { o.fail && o.fail({}); }, vibrateShort() {}, hideKeyboard() {}
};
require(root + '/src/adapter').install();
const UI = require(root + '/src/ui');
const { createDocument } = require(root + '/src/dom');
const shim = createDocument(globalThis);
globalThis.__DOC = shim.document;
globalThis.__LOC = { search: '', hash: '', protocol: 'game:', reload() {} };
const dump = {};
globalThis.__ctx = dump;
require(root + '/src/game/data.js')();
delete globalThis.__ctx;
Object.keys(dump.dump || {}).forEach(k => { try { globalThis[k] = dump.dump[k]; } catch (e) {} });
shim.document.body.innerHTML = require(root + '/src/game/shell');
globalThis.$ = shim.$;   /* 逻辑层用 $('#scene-xxx') 写内容 */

function pump2() { for (let i = 0; i < 6 && globalThis.__rafQ && globalThis.__rafQ.length; i++) { const f = globalThis.__rafQ.shift(); try { f(Date.now()); } catch (e) {} } }
function ctx2d() {
  const base = {
    canvas: null, font: '14px sans-serif',
    measureText(s) {
      const m = /(\d+(?:\.\d+)?)px/.exec(this.font) || [];
      const fs2 = m[1] ? +m[1] : 14;
      let w = 0;
      for (const ch of String(s)) w += /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? fs2 : fs2 * 0.56;
      return { width: w };
    }
  };
  return new Proxy(base, { get(o, k) { return k in o ? o[k] : function () {}; }, set(o, k, v) { o[k] = v; return true; } });
}
/* fake image：读真实文件尺寸，set src 时立即 onload。
   真机同样是"加载完成才拿到 width/height"，这里模拟它，预览才和真机一致 */
function fakeImage() {
  const im = { width: 0, height: 0, naturalWidth: 0, naturalHeight: 0, _src: '' };
  Object.defineProperty(im, 'src', {
    get() { return this._src; },
    set(v) {
      this._src = v;
      try {
        const f = path.join('/workspace/wx-minigame/', String(v).replace(/^\.?\//, ''));
        const buf = require('fs').readFileSync(f);
        /* 只读到尺寸即可：PNG 在 16-24 字节，JPEG 需解析 SOF，这里用 sharp 不可用则粗略给 720x500 */
        let w = 0, h = 0;
        if (buf[0] === 0x89 && buf[1] === 0x50) { w = buf.readUInt32BE(16); h = buf.readUInt32BE(20); }
        else {
          /* JPEG: 扫描 SOF0/SOF2 */
          let i = 2;
          while (i < buf.length) {
            if (buf[i] !== 0xFF) { i++; continue; }
            const m = buf[i + 1];
            if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
              h = buf.readUInt16BE(i + 5); w = buf.readUInt16BE(i + 7); break;
            }
            i += 2 + buf.readUInt16BE(i + 2);
          }
        }
        this.width = this.naturalWidth = w || 720;
        this.height = this.naturalHeight = h || 500;
      } catch (e) { this.width = this.naturalWidth = 720; this.height = this.naturalHeight = 500; }
      if (this.onload) this.onload();
    }
  });
  return im;
}
const engine = UI.createEngine({ width: 0, height: 0, getContext: () => ctx2d(), createImage: () => fakeImage() });

function flatten(n, acc, pi, depth) {
  if (!n) return acc;
  const self = acc.length;
  acc.push({
    p: pi == null ? -1 : pi, d: depth || 0,
    t: n.t, x: n._x, y: n._y, w: n._w, h: n._h,
    text: n.t === 'btn' ? (n.s.label || '') : (n.s.text || ''),
    lines: n.s.lines || null,
    fontSize: n.s.fontSize || 0, color: n.s.color || '', align: n.s.align || 'left',
    bg: n.s.bg || '', borderColor: n.s.borderColor || '', borderWidth: n.s.borderWidth || 0,
    radius: n.s.borderRadius || 0, opacity: n.s.opacity != null ? n.s.opacity : 1, dis: !!n.s.disabled, padX: n.s.paddingX != null ? n.s.paddingX : (n.s.padding || 0),
    padY: n.s.paddingY != null ? n.s.paddingY : (n.s.padding || 0),
    bold: n.s.fontWeight === 'bold',
    src: n.s._src || '', title: n.s.title || n.s.capTitle || '', sub: n.s.sub || n.s.capSub || '',
    hots: n.s.hots || (n.t === 'home' ? (n.s.doors || []).map(d => d.label) : null), me: n.s.me || null,
    rlines: n.s._rlines || null, lh: n.s._lh || 0
  });
  (n.c || []).forEach(c => flatten(c, acc, self, (depth || 0) + 1));
  return acc;
}

globalThis.appStart();
try { globalThis.lawOk && globalThis.lawOk(); } catch (e) {}
try { globalThis.launchDone && globalThis.launchDone(''); } catch (e) {}
try { globalThis.hideBoot && globalThis.hideBoot(); } catch (e) {}
/* 直接建一局，让 S 有初始值（renderXxx 全依赖它） */
try { globalThis.newGame && globalThis.newGame({}); } catch (e) { console.log('newGame', e.message); }

const W = engine.W, H = engine.H;
const which = process.env.TAB || 'store';
/* switchTab 会触发对应 renderXxx 并切好 hide 类；场景全部走它，保证内容最新 */
try {
  /* 子场景（courier/auction/...）走 switchTab 就会带出返回条，验证 backbar 不压内容 */
  if (globalThis.switchTab) globalThis.switchTab(which);
  else {
    const fn = { store:'renderStore', hall:'renderHall', auction:'renderAuction',
                 museum:'renderMuseum', me:'renderMe' }[which];
    if (fn && globalThis[fn]) globalThis[fn]();
  }
} catch (e) { console.log('render err', which, e.message); }

/* 逻辑层用 document.querySelector 写内容；这里必须用同一个入口拿节点 */
const el = shim.document.querySelector('#scene-' + which);
console.log('scene children', el.children.length, 'raw', (el.innerHTML || '').slice(0, 40));
el.classList.remove('hide');   /* display:none 的节点 toNode 会返回空树 */
/* 按主循环的真实叠法：头栏 → 场景 → 底部导航 */
const hdrEl = shim.document.body.querySelector('header');
const navEl = shim.document.getElementById('bnav');
const hdr = shim.toNode(hdrEl);
const node = shim.toNode(el);
const nav = shim.toNode(navEl);
/* 预览不跑主循环的 loadImages：手动把图灌进节点树（真机是首帧后异步加载、次帧按比例重排） */
const _resolve = (u) => (typeof globalThis.resolveImgSrc === 'function' ? globalThis.resolveImgSrc(u) : u);
function fillImgs(n) {
  if (!n) return;
  if ((n.t === 'img' || n.t === 'banner' || n.t === 'park' || n.t === 'home') && n.s._src && !n.s._img) {
    const im = fakeImage(); im.src = _resolve(n.s._src); n.s._img = im; n.s._loaded = true;
  }
  if (n.s._bgimgSrc && !n.s._bgimg) { const im = fakeImage(); im.src = _resolve(n.s._bgimgSrc); n.s._bgimg = im; }
  if (n.t === 'park' && n.s.me && n.s.me.avatar && !n.s._meImg) {
    const im = fakeImage(); im.src = _resolve(n.s.me.avatar); n.s._meImg = im;
  }
  (n.c || []).forEach(fillImgs);
}
fillImgs(hdr); fillImgs(node); fillImgs(nav);
engine.beginFrame('#1c150c');
/* 与 game.js 保持一致：header 隐藏（子场景）时不画，正文从 0 起 */
const hdrHide = hdrEl._cls.indexOf('hdhide') >= 0;
let y0 = 0;
if (!hdrHide) {
  engine.drawRoot(hdr, 0);
  /* header 的 marginBottom 要算进正文起点，否则横幅贴住头栏 */
  y0 = hdr._h + (hdr.s.marginBottom || 0);
}
let navH0 = 0;
try { engine.layout(nav, W); navH0 = nav._h || 58; } catch (e) { navH0 = 58; }
/* 返回条是文档流里的第一个块（网页版 sticky + margin:-14px），要占位不压内容 */
const backEl = shim.document.getElementById('backbar');
try { console.log('BACK cls=', JSON.stringify(backEl && backEl._cls)); } catch(e){}
let backH = 0, backNode = null;
if (backEl && backEl._cls.indexOf('hide') < 0) {
  backNode = shim.toNode(backEl);
  engine.layout(backNode, W);
  backH = backNode._h + 10;
  engine.drawRoot(backNode, y0);
}
/* 与 game.js 一致：园区大图按"可见高度"吃满剩余空间 */
node.s._availH = H - y0 - backH - navH0;
engine.drawRoot(node, y0 + backH);
let navH = 0;
try { engine.layout(nav, W); navH = nav._h || 58; engine.paint(nav, 0, H - navH); } catch (e) { navH = 58; }
const lay = flatten(hdr, []).concat(backNode ? flatten(backNode, []) : []).concat(flatten(node, [])).concat(flatten(nav, []));
const clsAll = {};
(function walk(el) {
  if (!el) return;
  (el._cls || []).forEach(c => { clsAll[c] = (clsAll[c] || 0) + 1; });
  ((el.children) || []).forEach(walk);
})(shim.document.body);
fs.writeFileSync(path.join(__dirname, 'layout.json'), JSON.stringify({
  W, H, screen: which, boot: lay, classes: clsAll
}, null, 1));
console.log('scene', which, 'nodes', lay.length, 'h', Math.round(node._h));
process.exit(0);
