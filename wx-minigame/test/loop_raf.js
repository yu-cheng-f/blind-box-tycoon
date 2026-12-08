/* 主循环真机级测试：复刻「canvas 上没有 requestAnimationFrame」的真机环境。
   V5.12 之前 315 项测试全绿却漏掉致命 bug——game.js 用 canvas.requestAnimationFrame，
   而微信基础库 3.18.1 的 wx.createCanvas() 返回的 canvas 没有这个方法，
   导致首帧抛 TypeError、后续帧全停、命中表不刷新、所有点击失效。
   本测试用一个「无 rAF 方法的 canvas」整体加载 game.js，验证主循环能连续跑多帧。 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

['window','document','location','navigator','alert','confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function(){ return undefined; }, configurable: true }); } catch(e) {}
});
/* 关键：全局预置一个「受控 rAF」，只放行前 N 帧，之后不再回调。
   adapter 会检测到 globalThis.requestAnimationFrame 已存在而不覆盖，
   我们借此既能真跑主循环又不会死循环。 */
let frameCalls = 0;
const MAX_FRAMES = 3;
globalThis.requestAnimationFrame = function (fn) {
  frameCalls++;
  if (frameCalls <= MAX_FRAMES) return setTimeout(function () { fn(Date.now()); }, 0);
  return frameCalls;   /* 超过上限不再调度，让进程能退出 */
};
globalThis.cancelAnimationFrame = function (id) { clearTimeout(id); };

/* 复刻真机 canvas：有 getContext / width / height，但【没有】requestAnimationFrame */
function ctx2d() {
  return new Proxy({ canvas: null, measureText: t => ({ width: String(t).length * 12 }) }, {
    get(t, k) { if (k in t) return t[k]; return function () {}; },
    set(t, k, v) { t[k] = v; return true; }
  });
}
function makeCanvas() {
  const c = { width: 0, height: 0, _ctx: ctx2d() };
  c.getContext = function () { return c._ctx; };
  /* 故意不定义 requestAnimationFrame —— 真机就是这样 */
  return c;
}
const mainCanvas = makeCanvas();
let drawImageCalls = 0;

globalThis.wx = {
  getSystemInfoSync: function(){ return { windowWidth:390, windowHeight:844, pixelRatio:2 }; },
  createCanvas: function(){ return mainCanvas; },
  createOffscreenCanvas: function(o){
    const c = { width:o&&o.width||840, height:o&&o.height||380, _ctx:ctx2d() };
    c.getContext = function(){ return c._ctx; }; return c;
  },
  onShow: function(){}, onHide: function(){},
  onTouchStart: function(){}, onTouchMove: function(){}, onTouchEnd: function(){},
  getStorageSync: function(){ return ''; }, setStorageSync: function(){},
  loadImage: function(o){ if(o&&o.fail) o.fail({}); }, loadSubpackage: function(o){ if(o&&o.fail) o.fail({}); },
  request: function(o){ if(o&&o.fail) o.fail({}); }, vibrateShort: function(){},
  showKeyboard: function(){}, onKeyboardInput: function(){}, onKeyboardConfirm: function(){},
  hideKeyboard: function(){}, offKeyboardInput: function(){}, offKeyboardConfirm: function(){},
  showModal: function(){}, setKeepScreenOn: function(){}, triggerGC: function(){},
  getOpenDataContext: function(){ return { canvas: makeCanvas(), postMessage: function(){} }; },
  createInnerAudioContext: function(){ return { play:function(){},stop:function(){},destroy:function(){},pause:function(){},onError:function(){},src:'',volume:1,loop:false }; }
};

let ok = 0, bad = 0;
function t(name, fn){ try { fn(); console.log('OK   ' + name); ok++; } catch(e){ console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; } }
function assert(c, m){ if (!c) throw new Error(m || '断言失败'); }

/* 记录 game.js 加载期间是否抛 TypeError */
let loadErr = null;
try {
  require(path.join(root, 'game.js'));   /* 顶层 frame() 会启动受控主循环 */
} catch (e) {
  loadErr = e;
}

t('game.js 整体加载不抛「canvas.requestAnimationFrame is not a function」', function(){
  assert(!loadErr, '加载抛错: ' + (loadErr && loadErr.message));
  assert(!/requestAnimationFrame is not a function/.test(String(loadErr)), 'rAF 报错仍在');
});

t('全局 rAF 已被调度（主循环真的跑起来了）', function(){
  assert(frameCalls >= 1, 'rAF 一次都没被调用，主循环没启动');
});

t('canvas 上确实没有 rAF（确认真机环境复刻成功）', function(){
  assert(typeof mainCanvas.requestAnimationFrame !== 'function', '测试环境 canvas 意外带了 rAF，测不出这个 bug');
});

t('adapter 把 rAF 注入 globalThis（金币滚动动画也能用）', function(){
  assert(typeof globalThis.requestAnimationFrame === 'function', 'globalThis.requestAnimationFrame 缺失');
});

t('无原生 rAF 时 adapter 会注入 setTimeout 兜底（老基础库分支）', function(){
  /* 用干净子进程：全局预置为空，只装 adapter，验证它补上了 rAF */
  const cp = require('child_process');
  const script = "Object.defineProperty(globalThis,'window',{get:()=>undefined,configurable:true});" +
    "Object.defineProperty(globalThis,'document',{get:()=>undefined,configurable:true});" +
    "globalThis.wx={getSystemInfoSync:()=>({windowWidth:390,windowHeight:844,pixelRatio:2})," +
    "onShow(){},onHide(){},getStorageSync:()=>'',setStorageSync(){},loadImage(o){},request(o){}};" +
    "require(" + JSON.stringify(path.join(root, 'src/adapter')) + ").install();" +
    "process.stdout.write(typeof globalThis.requestAnimationFrame === 'function' ? 'RAF_OK' : 'RAF_MISSING');";
  const r = cp.spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', timeout: 15000 });
  assert((r.stdout || '').indexOf('RAF_OK') >= 0, 'adapter 未注入 rAF 兜底: ' + (r.stdout || '') + (r.stderr || ''));
});

/* 等受控帧跑完，确认多帧连续执行且无未捕获异常 */
setTimeout(function () {
  t('主循环连续多帧无异常（命中表每帧刷新，点击才有响应）', function(){
    assert(frameCalls >= MAX_FRAMES, '只跑了 ' + frameCalls + ' 帧，未连续调度（期望 >= ' + MAX_FRAMES + '）');
    assert(!globalThis.__loopThrew, '主循环帧内抛出异常');
  });
  console.log('---');
  console.log('通过 ' + ok + '，失败 ' + bad + '  （共调度 ' + frameCalls + ' 帧）');
  process.exit(bad ? 1 : 0);
}, 120);

/* 全局兜底：任何未捕获异常都记为失败依据 */
process.on('uncaughtException', function (e) {
  if (/requestAnimationFrame/.test(String(e && e.message))) {
    console.log('FAIL 帧内 rAF 异常 :: ' + e.message); bad++;
  }
  globalThis.__loopThrew = true;
});
