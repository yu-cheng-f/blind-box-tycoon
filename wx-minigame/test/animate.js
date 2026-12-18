/* animate.js —— V5.01 动画四件套回归：庆祝粒子 / 包裹雨 / BGM 实时调度 / 音量滑条
 * 附带「document click 派发」修复的验证（按钮点击音 + BGM 启动都靠它） */
'use strict';
const fs = require('fs'), path = require('path');

let P = 0, F = 0;
const fails = [];
function ck(name, cond, extra) {
  if (cond) P++;
  else { F++; fails.push(name + (extra != null ? ' → ' + String(extra).slice(0, 200) : '')); }
}

/* ---------- 运行环境（对齐 audit 骨架） ---------- */
const storage = {};
Object.defineProperty(globalThis, 'localStorage', { value: {
  getItem: k => (k in storage ? storage[k] : null),
  setItem: (k, v) => { storage[k] = String(v); },
  removeItem: k => { delete storage[k]; }
}, configurable: true });
Object.defineProperty(globalThis, 'navigator', { value: { vibrate() {}, userAgent: 'anim' }, configurable: true });
globalThis.location = { hash: '#quick', search: '', protocol: 'file:', reload() {} };
globalThis.requestAnimationFrame = () => 0;
globalThis.performance = { now: () => Date.now() };

/* 可编程假 AudioContext：时间可推进、节点全记帐（验证实时调度真的排上了音符） */
function makeLiveAC() {
  let now = 10;
  const nodes = [];
  function node() {
    const n = {
      type: '', frequency: param(), gain: param(), delayTime: param(), Q: param(),
      buffer: null, loop: false, loopStart: 0, loopEnd: 0,
      connect() { return n; }, disconnect() { n._disc = true; return n; },
      start(t) { n._startAt = t == null ? now : t; }, stop() {},
      getChannelData() { return new Float32Array(64); }
    };
    nodes.push(n);
    return n;
  }
  function param() { return { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }; }
  return {
    _nodes: nodes,
    _tick: ms => { now += ms / 1000; },
    currentTime: { toString() { return now; }, valueOf() { return now; } },
    state: 'running', destination: node(),
    createOscillator: node, createGain: node, createBiquadFilter: node,
    createDelay: node, createBufferSource: node,
    createBuffer: (c, len, sr) => ({ getChannelData: () => new Float32Array(len) }),
    resume() {}, close() {}
  };
}
const liveAC = makeLiveAC();
const window = new Proxy({
  innerWidth: 412, innerHeight: 915,
  addEventListener() {}, removeEventListener() {}, scrollTo() {},
  AudioContext: function () { return liveAC; }
}, { set(t, k, v) { t[k] = v; if (!(k in globalThis)) { try { globalThis[k] = v; } catch (e) {} } return true; } });
globalThis.window = window;
/* V5.14：逻辑层 window=globalThis，ac() 读 window.AudioContext 即 globalThis.AudioContext。
   上面的 Proxy 构造初值不经过 set 陷阱，这里显式补一份，否则 bgmStart 首行 !c 直接 return。 */
globalThis.AudioContext = window.AudioContext;

const { createDocument, parseHTML } = require('../src/dom.js');
const shim = createDocument(window);
globalThis.document = shim.document;
globalThis.$ = shim.$;
shim.document.body.innerHTML = require('../src/game/shell.js');

const ctx = {};
globalThis.__ctx = ctx;
require('../src/game/data.js')();
delete globalThis.__ctx;
for (const k of Object.keys(ctx.dump)) {
  if (!(k in window)) { try { window[k] = ctx.dump[k]; } catch (e) { globalThis[k] = ctx.dump[k]; } }
}
const logicFiles = fs.readdirSync(path.join(__dirname, '../src/game')).filter(f => /^logic_\d+\.js$/.test(f)).sort();
for (const f of logicFiles) { try { require('../src/game/' + f); } catch (e) {} }

const D = ctx.dump;
const get = n => D[n] || globalThis[n] || window[n];
let S = D.S;

/* noop 2d 上下文（覆盖层模块测试用） */
function noopCtx() {
  return new Proxy({ measureText: t => ({ width: String(t).length * 12 }) }, {
    get(t, k) { if (k in t) return t[k]; return function () {}; },
    set(t, k, v) { t[k] = v; return true; }
  });
}
const fakeEngine = { ctx: noopCtx(), W: 390, H: 780 };

/* ========== 1. 庆祝粒子覆盖层 ========== */
(function fxLayer() {
  const fx = require('../src/fx.js').create(fakeEngine);
  let bursts = 0;
  window.__fxBurst = () => { bursts++; fx.burst(); };
  fx.burst();
  ck('fx.burst 后 active', fx.active());
  fx.tick(100); fx.draw();
  ck('fx.draw 不炸且粒子仍在', fx.active());
  fx.tick(3000);                       /* 超过 80 帧寿命 */
  ck('fx 寿命到了自动清场', !fx.active());

  const celebrate = get('celebrate');
  const before = bursts;
  celebrate();
  ck('celebrate() 检测到 __fxBurst 走覆盖层（不再碰 #fx DOM）', bursts === before + 1, bursts - before);
  delete window.__fxBurst;
})();

/* ========== 2. 包裹雨覆盖层 ========== */
(function rainLayer() {
  const rainfx = require('../src/rainfx.js');
  const hooks = { isActive: () => true, onCatch: () => { caught++; } };
  let caught = 0;
  const rain = rainfx.create(fakeEngine, hooks);
  window.__rainAPI = { spawn: rain.spawn, done: () => rain.done() };

  rain.spawn(); rain.spawn();
  ck('spawn 落下两个包裹', rain.count() === 2, rain.count());
  rain.tick(6000);                     /* 落差最长 4.6s，6s 保证全部落出屏幕 */
  ck('落出屏幕自动清场 → done()', rain.done());

  rain.spawn();
  const boxesLive = rain.count();
  rain.touch(5000, 5000);
  ck('空地点击不误接', rain.count() === boxesLive && caught === 0);
  rain.tick(500);
  /* 直接命中包裹中心：spawn 落点在 4%~74% 区间，这里读内部位置有困难 → 用大量采样点扫 */
  let hit = false;
  for (let x = 0; x < 390 && !hit; x += 6) for (let y = 0; y < 780 && !hit; y += 6) hit = rain.touch(x, y);
  ck('扫屏能接住包裹并回调 onCatch', hit && caught === 1, 'caught=' + caught);
  rain.tick(100);
  ck('接住后 done() 为假（0.18s 收尾动画还没放完）→ 监测器不会提前结算', !rain.done());
  rain.tick(200);
  /* 此时 +1 飘字（0.6s）还没飘完，但箱子已经收尾消失：done() 应立刻为真，不再被飘字多拖 0.4s */
  ck('箱子收尾消失即 done()，不等 +1 飘字', rain.done());

  const spawnRainBox = get('spawnRainBox');
  const c0 = rain.count();
  spawnRainBox();
  ck('逻辑层 spawnRainBox 走 __rainAPI 钩子', rain.count() === c0 + 1, rain.count() - c0);
  delete window.__rainAPI;
})();

/* ========== 3. 包裹雨结算条件（源码静态断言：垫片下 querySelector 撑不起 :not） ========== */
(function rainWatcher() {
  const src = fs.readFileSync(path.join(__dirname, '../src/game/data.js'), 'utf8');
  ck('rainGo 监测器接入 rainApi().done()', /const api = rainApi\(\);[\s\S]{0,160}const fxLeft = fxMode && !api\.done\(\)/.test(src));
  ck('spawnRainBox 走 rainApi() 覆盖层守卫', /const api = rainApi\(\);\s*if\(api && api\.spawn\)\{ api\.spawn\(\); return; \}/.test(src) && /function rainApi\(\)/.test(src));
  ck('celebrate 有覆盖层守卫', src.indexOf('window.__fxBurst') > 0);
})();

/* ========== 4. 音量滑条：dom → slider 节点 → document input 事件 ========== */
(function slider() {
  let fired = 0;
  shim.document.addEventListener('input', e => { if (e.target && e.target.id === 'bgmBar') fired++; });

  const el = shim.document.getElementById('bgmBar');
  el.style.display = 'inline-block';   /* shell 里初始 display:none，先展开（等价 toggleBgm） */
  const node = shim.toNode(el);
  ck('input[type=range] 转成 slider 节点', node.t === 'slider', node.t);
  ck('slider 初值读自 el（shell 里 value=35）', node.s.read() === 35, node.s.read());
  node.s.onInput(0.5);
  ck('拖动写回 el 值并派发 document input', +el._value === 50 && fired === 1, el._value + '/' + fired);

  el.style.display = 'none';
  const hidden = shim.toNode(el);
  ck('display:none 时不渲染（收起态）', hidden.t === 'col' && hidden.s.height === 0);
  el.style.display = 'inline-block';

  const toggleBgm = get('toggleBgm');
  toggleBgm();
  ck('toggleBgm 展开 → display 换成可见 + slider 节点', el.style.display === 'inline-block' && shim.toNode(el).t === 'slider',
    el.style.display);
  toggleBgm();
  ck('toggleBgm 收起 → display none', el.style.display === 'none');

  /* ui.js 引擎：slider 布局与命中 */
  const UI = require('../src/ui.js');
  const canvas = { getContext: () => noopCtx(), width: 0, height: 0 };
  globalThis.__SCREEN = { w: 390, h: 780, dpr: 1 };
  const eng = UI.createEngine(canvas);
  const sn = eng.h('slider', { width: 100, height: 24, min: 0, max: 100, read: () => 25, onInput() {} });
  eng.beginFrame('#000');
  eng.drawRoot({ t: 'col', s: {}, c: [sn], _x: 0, _y: 0, _w: 390, _h: 100 }, 0);   /* oy 必传，漏传会 NaN */
  ck('slider 绘制后可被 sliderAt 命中', !!eng.sliderAt(50, 12) && !!eng.sliderAt(30, 20));
  ck('slider 命中区外扩 8px', !!eng.sliderAt(-2, 0));
  ck('slider 不进按钮命中表', eng.getHits().length === 0);
})();

/* ========== 5. BGM 实时调度：bgmStart → 会话建立 → 音符真排上 → 停止 ========== */
(function bgmLive() {
  const BGM = get('BGM');
  S.bgmVol = 0.35; S.map = 'home';
  window.__BGM_LIVE = true;
  BGM.unsupported = false;
  /* 前面 toggleBgm() 走过一次离线路径：no-OC → rejected Promise 的 .catch 是微任务，
     同步测试跑不到，rendering 卡在 true（真实环境微任务会清掉）。这里手动复位。 */
  BGM.rendering = false;

  const bgmStart = get('bgmStart'), bgmStop = get('bgmStop');
  /* 探针：定位守卫哪一条拦住了 */
  const probe = { vol: get('bgmVolOf')(), src: !!BGM.src, rendering: BGM.rendering,
                  unsupported: BGM.unsupported, liveFlag: window.__BGM_LIVE,
                  sVol: get('S').bgmVol, sMap: get('S').map };
  console.log('[probe]', JSON.stringify(probe));
  bgmStart();
  ck('bgmLiveStart 建立会话', !!BGM.live, BGM.unsupported);
  /* bgmLiveStart 里同步跑了一轮 pump：首圈已排，first 已翻 false */
  ck('首圈同步排完（first 翻 false）', !!BGM.live && BGM.live.first === false,
    BGM.live && BGM.live.first);
  ck('调度器定时器已挂', !!BGM.live.timer);
  const scheduled = liveAC._nodes.filter(n => n._startAt != null && n._startAt >= 10).length;
  ck('首圈音符已排上（前奏 + A 段）', scheduled > 40, scheduled);
  /* 店内版 t0=10.15，开市前奏音色落在 10.55~13.15，A 段旋律 20.25 才进 */
  const introNotes = liveAC._nodes.filter(n => n._startAt != null && n._startAt < 20).length;
  ck('店内版首圈带开市前奏（前奏区有音符）', introNotes > 5, introNotes);
  ck('排的音符都在未来（lookahead 内）', liveAC._nodes.every(n => n._startAt == null || n._startAt >= liveAC.currentTime - 1e-6));

  liveAC._tick(300);                   /* 模拟 250ms 后的下一轮 pump */
  const n2 = liveAC._nodes.length;
  ck('时间推进后 pump 继续排谱', n2 > scheduled, n2 - scheduled);

  const g = BGM.live.ch.g;
  bgmStop();
  ck('bgmStop 清会话', !BGM.live);
  ck('停播即断链（不等已排音符放完）', g._disc === true);

  /* 关掉再开：跨会话记忆 → 续播不再带前奏（对齐 H5 start(0, introLen)） */
  liveAC._nodes.length = 0;
  bgmStart();
  ck('续播会话正常建立', !!BGM.live);
  const span2 = BGM.live.nextT - liveAC.currentTime.valueOf();
  ck('续播圈无前奏（首圈排程跨度 ≈43.3s 循环体，而非 53.3s 含前奏）', span2 > 40 && span2 < 46, span2.toFixed(1));
  ck('前奏已播被记住（caches.done）', !!(BGM.caches[BGM.curKey] && BGM.caches[BGM.curKey].done));
  bgmStop();

  /* 能力探测：ac() 有模块级缓存，动态换假上下文测不了 → 源码静态断言守卫存在 */
  const dsrc = fs.readFileSync(path.join(__dirname, '../src/game/data.js'), 'utf8');
  ck('bgmLiveStart 有能力探测（oscillator/delay/biquad/bufferSource）',
    /typeof c\.createOscillator !== 'function'/.test(dsrc) &&
    /typeof c\.createDelay !== 'function'/.test(dsrc) &&
    /typeof c\.createBiquadFilter !== 'function'/.test(dsrc));
  delete window.__BGM_LIVE;
})();

/* ========== 6. document click 派发：按钮点击音 + BGM 启动的触发链 ========== */
(function clickChain() {
  let clicks = 0, btnHits = 0;
  shim.document.addEventListener('click', e => {
    clicks++;
    if (e.target.closest && e.target.closest('button')) btnHits++;
  });
  S.bgmVol = 0.35; window.__BGM_LIVE = true;

  const doc = shim.document;
  /* 造一个带 onclick 的按钮元素并模拟点击（走 tapEl 全链路） */
  const holder = doc.createElement('div');
  holder.innerHTML = '<button class="btn" onclick="toggleBgm()">音乐 开</button>';
  const btn = holder.children[0];
  btn._onclick = 'toggleBgm()';
  shim.toNode(btn).s.onTap();

  ck('onTap 派发 document click', clicks >= 1, clicks);
  ck('e.target.closest(\'button\') 识别按钮', btnHits >= 1, btnHits);
  ck('click 监听里 bgmStart 被拉起（BGM.live 建立）', !!get('BGM').live);
  bgmStopRef();
  function bgmStopRef() { const s = get('bgmStop'); s && s(); }
  delete window.__BGM_LIVE;
})();

/* ---------- 输出 ---------- */
console.log('通过 ' + P + '，失败 ' + F);
if (F) { fails.forEach(f => console.log('  ✗ ' + f)); process.exit(1); }
console.log('V5.01 动画四件套 ALL PASS ✅');
process.exit(0);
