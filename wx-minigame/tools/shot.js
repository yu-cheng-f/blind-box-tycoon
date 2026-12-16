/* 离屏渲染截图工具（仅开发期用，不打包进小游戏）
 * 用 @napi-rs/canvas 顶替 wx.createCanvas，把真实 UI 引擎跑出来的画面导成 PNG，
 * 这样改版式时能直接看图，不用每次都装进开发者工具。
 *   node tools/shot.js [宽x高] [页面...]
 *   node tools/shot.js 390x844 launch boot hall store wardrobe me
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { createCanvas, GlobalFonts } = require('/tmp/cvtest/node_modules/@napi-rs/canvas');

const ARGS = process.argv.slice(2);
const SIZE = (ARGS[0] && /^\d+x\d+$/.test(ARGS[0])) ? ARGS[0] : '390x844';
const W = +SIZE.split('x')[0], H = +SIZE.split('x')[1];
const WANT = ARGS.filter(a => !/^\d+x\d+$/.test(a));
const OUT = path.join('/workspace/wx-minigame/.shots');
fs.mkdirSync(OUT, { recursive: true });

/* 中文字体：napi canvas 走 fontconfig，显式登记两份保证 sans-serif 有字形 */
try {
  GlobalFonts.registerFromPath('/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc', 'Noto Serif CJK SC');
  GlobalFonts.registerFromPath('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', 'Noto Sans CJK SC');
} catch (e) { console.log('字体登记失败', e.message); }

/* ---- 环境垫片 ---- */
['window', 'document', 'location', 'navigator', 'alert', 'confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
});
let frames = 0;
globalThis.requestAnimationFrame = function (fn) { frames++; return setTimeout(function () { fn(Date.now()); }, 16); };
globalThis.cancelAnimationFrame = function () {};

const mainCanvas = createCanvas(W * 3, H * 3);
globalThis.__MAIN = mainCanvas;
let firstCanvas = true;
function loadImg(src) {
  try {
    if (!src) return null;
    if (/^data:/.test(src)) {
      const m = /^data:([^;]+);base64,(.*)$/.exec(src);
      if (!m) return null;
      const img = new (require('/tmp/cvtest/node_modules/@napi-rs/canvas').Image)();
      img.src = Buffer.from(m[2], 'base64');
      return img;
    }
    const p = src.replace(/^\.\//, '');
    const full = path.isAbsolute(p) ? p : path.join('/workspace/wx-minigame', p);
    if (!fs.existsSync(full)) return null;
    const img = new (require('/tmp/cvtest/node_modules/@napi-rs/canvas').Image)();
    img.src = fs.readFileSync(full);
    return img;
  } catch (e) { return null; }
}
const touchCbs = {};
globalThis.wx = {
  getSystemInfoSync: function () {
    return { windowWidth: W, windowHeight: H, pixelRatio: 3, safeArea: { top: 44, bottom: H - 34 } };
  },
  createCanvas: function () {
    if (firstCanvas) { firstCanvas = false; return mainCanvas; }
    return createCanvas(W * 3, H * 3);
  },
  createOffscreenCanvas: function (o) { return createCanvas((o && o.width) || 840, (o && o.height) || 380); },
  createImage: function () { return new (require('/tmp/cvtest/node_modules/@napi-rs/canvas').Image)(); },
  onShow: function () {}, onHide: function () {},
  onTouchStart: function (cb) { touchCbs.start = cb; },
  onTouchMove: function (cb) { touchCbs.move = cb; },
  onTouchEnd: function (cb) { touchCbs.end = cb; },
  getStorageSync: function () { return ''; }, setStorageSync: function () {},
  removeStorageSync: function () {}, getStorageInfoSync: function () { return { keys: [] }; },
  loadImage: function (o) {
    const im = loadImg(o && o.src);
    if (im) setTimeout(function () { o.success && o.success(im); }, 0);
    else setTimeout(function () { o.fail && o.fail({ errMsg: 'no img' }); }, 0);
  },
  loadSubpackage: function (o) { setTimeout(function () { o.success && o.success(); }, 0); },
  request: function (o) { setTimeout(function () { o.fail && o.fail({}); }, 0); },
  vibrateShort: function () {},
  showKeyboard: function () {}, onKeyboardInput: function () {}, onKeyboardConfirm: function () {},
  hideKeyboard: function () {}, offKeyboardInput: function () {}, offKeyboardConfirm: function () {},
  showModal: function () {}, setKeepScreenOn: function () {}, triggerGC: function () {},
  getOpenDataContext: function () { return { canvas: createCanvas(100, 100), postMessage: function () {} }; },
  createInnerAudioContext: function () {
    return { play: function () {}, stop: function () {}, destroy: function () {}, pause: function () {},
             onError: function () {}, src: '', volume: 1, loop: false };
  }
};

require('/workspace/wx-minigame/game.js');
const sleep = ms => new Promise(r => setTimeout(r, ms));
globalThis.__TRACE = { sr: null, top: null };
function dumpTut(){ if(!process.env.TREE) return; try{const h=globalThis.__DOC.querySelector('#hot-courier');console.log(' hot-courier rect=',JSON.stringify(h&&h.getBoundingClientRect()),'global=',JSON.stringify((globalThis.__RECTS||{})['hot-courier']));}catch(e){} console.log(' tut cls=', (globalThis.__DOC.getElementById('tut')._cls||[]).join(','));
  (function walk(n){ if(!n) return; if(n.t==='park'){ console.log(' park hots=', (n.s.hots||[]).map(function(h){return h.name+':'+(h.el&&h.el.attrs&&h.el.attrs.id)+':'+JSON.stringify(h.el&&h.el._rect);}).join('|')); } (n.c||[]).forEach(walk); })(globalThis.__TRACE.sr); const t=globalThis.__DOC.getElementById('tut'); console.log('=== tut html', (t._raw||'').slice(0,300)); }
function dumpTree(name) {
  if (!process.env.TREE) return;
  let sr = globalThis.__TRACE && globalThis.__TRACE.sr;
  if (!sr) {
    /* __TRACE 已废弃：直接从当前可见的 section 取节点树 */
    const doc = globalThis.__DOC;
    let sec = null;
    doc.querySelectorAll('section').forEach(function (s) { if (!sec && (s._cls || []).indexOf('hide') < 0) sec = s; });
    sr = sec && globalThis.__cachedNode ? globalThis.__cachedNode(sec) : null;
  }
  if (!sr) return;
  console.log('=== tree ' + name + ' sceneTop=' + globalThis.__TRACE.top + ' hdr=' + globalThis.__TRACE.hdr + ' tick=' + globalThis.__TRACE.tick);
  (function walk(n, d) {
    if (!n) return;
    const s = n.s || {};
    const txt = s.text || s.label || (s.segs ? s.segs.map(g => g.t).join('') : '');
    if (d < 6) console.log(' '.repeat(d * 2) + n.t + ' "' + String(txt).slice(0, 18) + '" y=' + Math.round(n._ay != null ? n._ay : n._y) + ' x=' + Math.round(n._ax != null ? n._ax : n._x) + ' w=' + Math.round(n._w) + ' h=' + Math.round(n._h));
    (n.c || []).forEach(function (c) { walk(c, d + 1); });
  })(sr, 0);
}
function dumpMaskTree(name) {
  if (!process.env.TREE) return;
  const box = globalThis.__DOC.getElementById('mask-box');
  console.log('=== mask ' + name + ' html=' + (box ? (box._raw || '').slice(0, 60) : 'none'));
  const eng = globalThis.__engine; if (!eng) return;
  const card = globalThis.__cachedNode ? globalThis.__cachedNode(box) : null;
  (function walk(n, d) {
    if (!n || d > 7) return;
    const st = n.s || {};
    const txt = st.text || st.label || (st.segs ? st.segs.map(g => g.t).join('') : '');
    console.log(' '.repeat(d * 2) + n.t + ' "' + String(txt).slice(0, 14) + '" y=' + Math.round(n._ay != null ? n._ay : n._y) + ' x=' + Math.round(n._ax != null ? n._ax : n._x) + ' w=' + Math.round(n._w) + ' h=' + Math.round(n._h) + (st.bg ? ' bg=' + st.bg : '') + (st.abs ? ' ABS top=' + st.top + ' right=' + st.right : ''));
    (n.c || []).forEach(function (c) { walk(c, d + 1); });
  })(card, 0);
  eng.getHits().forEach(function (hh) {
    console.log(' HIT y=' + Math.round(hh._y) + ' x=' + Math.round(hh._x) + ' w=' + Math.round(hh._w) + ' h=' + Math.round(hh._h) + ' label=' + JSON.stringify((hh.s && hh.s.label) || ''));
  });
}
function shot(name) {
  const f = path.join(OUT, name + '.png');
  fs.writeFileSync(f, mainCanvas.toBuffer('image/png'));
  console.log('  -> ' + f);
}
(async function () {
  const want = function (k) { return !WANT.length || WANT.indexOf(k) >= 0; };
  /* 按文字点按钮：找 onclick 里带关键词的元素，直接走 tapEl 同一路径 */
  function clickText(txt) {
    try {
      const doc = globalThis.__DOC;
      let hit = null;
      (function walk(el) {
        if (!el || hit) return;
        if (el._onclick && el.children && el.children.some(function (c) {
          return c.text && c.text.indexOf(txt) >= 0;
        })) { hit = el; return; }
        (el.children || []).forEach(walk);
      })(doc.body);
      if (hit) { doc._evalInline(hit._onclick); return true; }
      console.log('  ! 没找到按钮:', txt);
    } catch (e) { console.log('clickText', e.message); }
    return false;
  }
  /* 新手引导是全屏覆盖层，不清掉会盖住所有页面截图 */
  function clearTut() { try { globalThis.tutSkip && globalThis.tutSkip(); } catch (e) {} }
  await sleep(500);
  if (want('law')) shot('00-law');
  clickText('我知道了');
  await sleep(400);
  if (want('launch')) shot('01-launch');
  /* 登录 → 开局 */
  try { globalThis.guestGo && globalThis.guestGo(); } catch (e) { console.log('guestGo', e.message); }
  await sleep(500);
  if (want('boot')) shot('02-boot');
  /* 交互验证：模拟点「女」和「槽2」，确认选中态随节点重建刷新（真机 bug 回归） */
  if (want('bootsw')) {
    try {
      globalThis.bootGender && globalThis.bootGender('f');
      globalThis.bootPickSlot && globalThis.bootPickSlot(1);
      await sleep(400); shot('02b-boot-switched');
      console.log('  bootsw: 已点女+槽2');
    } catch (e) { console.log('bootsw', e.message); }
  }
  try { globalThis.bootSkip && globalThis.bootSkip(); } catch (e) { console.log('bootSkip', e.message); }
  await sleep(400);
  /* 开局是一串引导弹层（三选一 → 开局手气 → …）：一直点主按钮直到清空 */
  for (let i = 0; i < 8; i++) {
    const mask = globalThis.__DOC.getElementById('mask');
    if (!mask || mask._cls.indexOf('hide') >= 0) break;
    clickText('懒得挑') || clickText('接下这签') || clickText('知道了') || clickText('开张');
    await sleep(320);
  }
  await sleep(400);
  /* 清场：开局引导的弹层/新手气泡不关掉会盖住后面所有页面截图 */
  try { globalThis.tutSkip && globalThis.tutSkip(); } catch (e) {}
  for (let i = 0; i < 6; i++) {
    const mk = globalThis.__DOC.getElementById('mask');
    if (!mk || mk._cls.indexOf('hide') >= 0) break;
    clickText('接下这签') || clickText('知道了') || clickText('懒得挑') ||
      (globalThis.closeMask && globalThis.closeMask());
    await sleep(200);
  }
  await sleep(600);
  if (want('hall')) { shot('03-hall'); dumpTree('hall'); }
  if (want('store')) {
    clearTut();
    try { globalThis.parkTap('store'); } catch (e) { console.log('parkTap', e.message); }
    await sleep(400);
    clickText('走进去');
    await sleep(500); shot('04-store');
    try { globalThis.leaveScene && globalThis.leaveScene(); } catch (e) {}
    await sleep(300);
  }
  if (want('courier')) {
    clearTut();
    try { globalThis.parkTap('courier'); } catch (e) {}
    await sleep(400);
    clickText('走进去');
    await sleep(500); shot('05-courier');
    try { globalThis.leaveScene && globalThis.leaveScene(); } catch (e) {}
    await sleep(300);
  }
  if (want('me')) {
    clearTut();
    try { globalThis.switchTab && globalThis.switchTab('me'); } catch (e) { console.log('switchTab', e.message); }
    await sleep(500); shot('06-me'); dumpTree('me');
    try { globalThis.switchTab && globalThis.switchTab('hall'); } catch (e) {}
    await sleep(300);
  }
  if (want('wardrobe')) {
    clearTut();
    try { globalThis.openWardrobe(); } catch (e) { console.log('openWardrobe', e.message); }
    await sleep(500); shot('07-wardrobe'); dumpMaskTree('wardrobe');
    try { globalThis.closeMask(); } catch (e) {}
    await sleep(300);
  }
  if (want('rename')) {
    clearTut();
    try { globalThis.renameAsk(); } catch (e) { console.log('renameAsk', e.message); }
    await sleep(500); shot('08-rename');
    try { globalThis.closeMask(); } catch (e) {}
    await sleep(300);
  }
  if (want('museum')) {
    /* 开馆 + 塞几件藏品，专门看博物馆页排版与「展签」开关命中 */
    try {
      globalThis.openMuseum && globalThis.openMuseum('open');
      const S = globalThis.getS ? globalThis.getS() : null;
      if (S && !S.museum.length) {
        [['老式台灯', 1200], ['民国月份牌', 900], ['胶片相机', 480], ['铜墨盒', 260], ['搪瓷缸', 90]]
          .forEach(function (x, i) { S.museum.push({ name: x[0], art: '', value: x[1], ticket: 0, relic: i === 0 }); });
      }
    } catch (e) { console.log('museum seed', e.message); }
    await sleep(300);
    try { globalThis.switchTab && globalThis.switchTab('museum'); } catch (e) { console.log('switchTab', e.message); }
    await sleep(500);
    /* 关掉首进博物馆的引导，否则全屏遮罩会把命中表清空，点什么都没反应（真机同理） */
    try { globalThis.tutSkip && globalThis.tutSkip(); globalThis.closeMask && globalThis.closeMask(); } catch (e) {}
    await sleep(600); shot('11-museum'); dumpTree('museum');
    /* 真坐标点击「展签与来历」开关行：找到 onclick=loreToggle 的元素，
       用它的实际矩形中心走 engine.onTouch（跟手指点击完全同一条路径）。 */
    try {
      const eng = globalThis.__engine, hits = eng.getHits();
      console.log('  museum hits=' + hits.length + ' ' + hits.map(function (h) {
        return Math.round(h._x) + ',' + Math.round(h._y) + ' ' + Math.round(h._w) + 'x' + Math.round(h._h);
      }).join(' | '));
      /* 从命中表里认出「展签与来历」那一行：它绑定的是 loreToggle */
      const hit = hits.filter(function (h) {
        return h.n && h.n._el && String(h.n._el._onclick || '').indexOf('loreToggle') >= 0;
      })[0];
      console.log('  展签开关命中区 ' + (hit ? JSON.stringify({ x: hit._x, y: hit._y, w: hit._w, h: hit._h }) : '无'));
      if (hit) {
        const before = globalThis.getS().noLore;
        eng.onTouch(hit._x + hit._w / 2, hit._y + hit._h / 2);
        await sleep(500); shot('12-museum-after-tap');
        const after = globalThis.getS().noLore;
        console.log('  点开关: noLore ' + before + ' -> ' + after + (before === after ? '  ✗ 没生效' : '  ✓'));
      }
    } catch (e) { console.log('museum tap', e.message); }
  }
  if (want('tab2')) {
    clearTut();
    for (const t of ['market', 'ach', 'hall']) {
      try { globalThis.switchTab && globalThis.switchTab(t); } catch (e) {}
      await sleep(600); shot('15-tab-' + t);
      if (t === 'market') {
        dumpTree('market');
        const c2 = globalThis.__MAIN.getContext('2d');
        c2.font = '12px sans-serif';
        ['藏品售价 ×0.60–1.80', '3万 / 15万 / 60万 各升一档'].forEach(function (tx) {
          console.log('  measure ' + tx + ' = ' + Math.round(c2.measureText(tx).width));
        });
      }
    }
  }
  if (want('collect')) {
    try {
      globalThis.tutSkip && globalThis.tutSkip();
      const art = globalThis.itemArt ? globalThis.itemArt({ name: '胶片相机·民国', a: 'goods' }) : '';
      console.log('  art html=' + String(art).slice(0, 120));
      globalThis.collectModal({ name: '胶片相机·民国', base: 130, art: art, from: '包裹开箱',
        scene: '<div class="sub center" style="margin-top:4px">箱子里还剩 3 件 · 今日已开 6 箱</div>',
        gradeTag: '<span class="tag">蓝色</span>' });
    } catch (e) { console.log('collectModal', e.message); }
    await sleep(400);
    try { globalThis.tutSkip && globalThis.tutSkip(); } catch (e) {}
    await sleep(500); shot('13-collect'); dumpMaskTree('collect');
  }
  if (want('auclist')) {
    /* 拍卖行「拍品图录」列表页：清空进行中的拍卖，渲染 S.offers 卡片格 */
    const S = globalThis.getS && globalThis.getS();
    if (S) {
      S.auction = null; S.money = 58400; S.day = 5; S.discount = 1;
      /* 拍卖日由 renderAll 里的 rollOffers 自动生成 12 件 */
      if (globalThis.rollOffers) globalThis.rollOffers();
    }
    try { globalThis.tutSkip && globalThis.tutSkip(); globalThis.closeMask && globalThis.closeMask(); } catch (e) {}
    try { globalThis.switchTab && globalThis.switchTab('auction'); globalThis.renderAll && globalThis.renderAll(); } catch (e) { console.log('auclist', e.message); }
    await sleep(700);
    /* 滚到「今日拍品」卡片区，验证 lotcell 图 80×80 居中 */
    try { globalThis.__scrollScene && globalThis.__scrollScene(560); } catch (e) {}
    try { const ev = { touches: [] }; } catch(e){}
    await sleep(400); shot('16-auclist'); dumpTree('auclist');
  }
  if (want('auction')) {
    /* 造一场进行中的教学局（两个对手），复现真机拍卖页的排版 */
    try {
      const S = globalThis.getS && globalThis.getS();
      if (S) { S.money = 100000; S.ptsBank = 6; S.day = 1; S.boxUsed = 3; S.aucTut = 0; }
      globalThis.startAucTut && globalThis.startAucTut(true);
      await sleep(500);
      try { globalThis.tutSkip && globalThis.tutSkip(); globalThis.closeMask && globalThis.closeMask(); } catch (e) {}
      await sleep(400);
    } catch (e) { console.log('startAuction', e.message); }
    try { globalThis.switchTab && globalThis.switchTab('auction'); } catch (e) { console.log('switchTab', e.message); }
    await sleep(700); shot('14-auction'); dumpTree('auction');
    console.log('  auction scroll needed? A=' + JSON.stringify((globalThis.getS().auction || {}).price));
  }
  if (want('tut')) {
    try { globalThis.tutStart(); } catch (e) { console.log('tutStart', e.message); }
    await sleep(700); shot('09-tut-welcome'); dumpTut();
    try { globalThis.tutGo(1); } catch (e) { console.log('tutGo', e.message); }
    await sleep(700); shot('10-tut-step');
  }
  if (want('map')) {
    /* 选择地图弹层：纵向带图站点卡片 + 点第一张进站点详情 */
    try { globalThis.tutSkip && globalThis.tutSkip(); globalThis.closeMask && globalThis.closeMask(); } catch (e) {}
    await sleep(300);
    try { globalThis.openMapPicker && globalThis.openMapPicker(); } catch (e) { console.log('openMapPicker', e.message); }
    await sleep(900); shot('17-map'); dumpMaskTree('map');
    try { globalThis.stnTap && globalThis.stnTap('home'); } catch (e) { console.log('stnTap', e.message); }
    await sleep(900); shot('18-map-detail'); dumpMaskTree('map-detail');
  }
  if (want('auctap')) {
    /* 拍卖行列表页：拖拽滚到拍品区，点第一件拍品，验证 startAuction 命中与 onclick 求值 */
    const S = globalThis.getS && globalThis.getS();
    if (S) { S.day = 5; S.money = 58400; S.discount = 1; S.auction = null; S.aucTut = 1; }
    try { globalThis.tutSkip && globalThis.tutSkip(); globalThis.closeMask && globalThis.closeMask(); } catch (e) {}
    try { globalThis.switchTab && globalThis.switchTab('auction'); } catch (e) {}
    try { globalThis.rollOffers && globalThis.rollOffers(); } catch (e) {}
    try { globalThis.renderAll && globalThis.renderAll(); } catch (e) {}
    await sleep(700);
    function swipe(y0, y1) {
      const t0 = Date.now();
      touchCbs.start({ changedTouches: [{ clientX: 195, clientY: y0 }], touches: [{ clientX: 195, clientY: y0 }], timeStamp: t0 });
      touchCbs.move({ changedTouches: [{ clientX: 195, clientY: (y0 + y1) / 2 }], touches: [{ clientX: 195, clientY: (y0 + y1) / 2 }], timeStamp: t0 + 40 });
      touchCbs.move({ changedTouches: [{ clientX: 195, clientY: y1 }], touches: [{ clientX: 195, clientY: y1 }], timeStamp: t0 + 80 });
      touchCbs.end({ changedTouches: [{ clientX: 195, clientY: y1 }], touches: [], timeStamp: t0 + 100 });
    }
    for (let k = 0; k < 5; k++) { try { swipe(720, 260); } catch (e) { console.log('swipe', e.message); } await sleep(140); }
    await sleep(400);
    shot('19-auclist-scrolled');
    let lotHits = [];
    try {
      lotHits = globalThis.__engine.getHits().filter(function (h) {
        return h.n && h.n._el && /aucPick|startAuction/.test(String(h.n._el._onclick || ''));
      });
      console.log('  lotHits=' + lotHits.length + ' ' + lotHits.map(function (h) {
        return Math.round(h._x) + ',' + Math.round(h._y) + ' ' + Math.round(h._w) + 'x' + Math.round(h._h);
      }).join(' | '));
    } catch (e) { console.log('lotHits', e.message); }
    if (lotHits.length) {
      const h = lotHits[0];
      const ok = globalThis.__engine.onTouch(h._x + h._w / 2, h._y + h._h / 2);
      await sleep(700);
      console.log('  tap=' + ok + ' auctionStarted=' + !!(globalThis.getS() && globalThis.getS().auction));
      shot('20-auction-after-tap');
      /* 继续下滑看技能/出价区，并点一次「起拍」验证成交链路 */
      for (let k = 0; k < 4; k++) { try { swipe(720, 260); } catch (e) {} await sleep(130); }
      await sleep(300); shot('21-auction-scrolled');
      const bh = globalThis.__engine.getHits().filter(function (h) {
        return h.n && h.n._el && String(h.n._el._onclick || '').indexOf('playerBid') >= 0;
      })[0];
      console.log('  bidHit=' + (bh ? JSON.stringify({ x: Math.round(bh._x), y: Math.round(bh._y), w: Math.round(bh._w), h: Math.round(bh._h) }) : 'none'));
      if (bh) {
        const A0 = globalThis.getS().auction;
        console.log('  A0=' + JSON.stringify({ leader: A0.leader, price: A0.price, busy: A0.busy, done: A0.done, t: A0.tier && A0.tier.name }));
        console.log('  hasPlayerBid=' + typeof globalThis.playerBid + ' hitOnclick=' + String(bh.n._el._onclick));
        globalThis.__engine.onTouch(bh._x + bh._w / 2, bh._y + bh._h / 2);
        await sleep(1600);
        const A1 = globalThis.getS().auction;
        console.log('  bidTap leader=' + (A0 && A0.leader) + '->' + (A1 && A1.leader) + ' price=' + (A0 && A0.price) + '->' + (A1 && A1.price));
        shot('22-auction-bid');
      }
    }
  }
  if (want('manual')) {
    /* 行里手册：目录页 + 翻到内文页，验证米色纸册/朱红章节印不再是整页红 */
    try { globalThis.tutSkip && globalThis.tutSkip(); globalThis.closeMask && globalThis.closeMask(); } catch (e) {}
    await sleep(300);
    try { globalThis.__rival && globalThis.__rival.manual && globalThis.__rival.manual(); } catch (e) { console.log('manual', e.message); }
    await sleep(700); shot('23-manual-toc'); dumpMaskTree('manual');
    try { globalThis.__book && globalThis.__book.go(3); } catch (e) { console.log('bookgo', e.message); }
    await sleep(500); shot('24-manual-page');
  }
  console.log('done, frames=' + frames);
  process.exit(0);
})();
