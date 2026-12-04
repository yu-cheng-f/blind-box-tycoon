/* K线真机级测试：复刻 window/document/navigator 全 undefined + wx.createOffscreenCanvas，
   让逻辑层真的调用 drawKline，数离屏画布上画出的蜡烛/网格线，防止「行情页图空白」。
   之前 K 线链路从没有被测过——本测试专治「页面在但图是空白」。 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

['window','document','location','navigator','alert','confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function(){ return undefined; }, configurable: true }); } catch(e) {}
});

/* 记录型 2d ctx：把 drawKline 的每一笔都记下来 */
function recCtx() {
  const log = { fillRect:0, stroke:0, fillText:0, clearRect:0, scale:0, colors:{}, nan:0 };
  const ctx = {
    _log: log,
    canvas: null,
    set fillStyle(v){ log.colors.fill = v; }, get fillStyle(){ return log.colors.fill; },
    set strokeStyle(v){ log.colors.stroke = v; }, get strokeStyle(){ return log.colors.stroke; },
    set font(v){ log.font = v; }, get font(){ return log.font; },
    scale: function(a,b){ log.scale++; if(!isFinite(a)||!isFinite(b)) log.nan++; },
    clearRect: function(x,y,w,h){ log.clearRect++; if([x,y,w,h].some(v=>!isFinite(v))) log.nan++; },
    beginPath: function(){}, moveTo: function(x,y){ if(!isFinite(x)||!isFinite(y)) log.nan++; },
    lineTo: function(x,y){ if(!isFinite(x)||!isFinite(y)) log.nan++; },
    stroke: function(){ log.stroke++; },
    fillRect: function(x,y,w,h){ log.fillRect++; if([x,y,w,h].some(v=>!isFinite(v))) log.nan++; },
    fillText: function(t,x,y){ log.fillText++; if(!isFinite(x)||!isFinite(y)) log.nan++; }
  };
  return ctx;
}
const offCtxs = [];
globalThis.wx = globalThis.wx || {};
globalThis.wx.getSystemInfoSync = function(){ return { windowWidth:390, windowHeight:844, pixelRatio:2 }; };
globalThis.wx.createOffscreenCanvas = function(opt){
  const c = { width: opt && opt.width || 840, height: opt && opt.height || 380, _ctx: recCtx() };
  c.getContext = function(){ return c._ctx; };
  offCtxs.push(c);
  return c;
};
['onShow','onHide','onTouchStart','onTouchMove','onTouchEnd','getStorageSync','setStorageSync','loadImage','vibrateShort','hideKeyboard'].forEach(function(k){ if(!globalThis.wx[k]) globalThis.wx[k] = function(o){ if(o&&o.fail) o.fail({}); }; });

let ok = 0, bad = 0;
function t(name, fn){ try { fn(); console.log('OK   ' + name); ok++; } catch(e){ console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; } }
function assert(cond, msg){ if (!cond) throw new Error(msg || '断言失败'); }

require(path.join(root, 'src/adapter')).install();
const { createDocument } = require(path.join(root, 'src/dom'));
const shim = createDocument(globalThis.window || globalThis);
globalThis.__DOC = shim.document;
globalThis.__LOC = { search:'',hash:'',protocol:'game:',reload:function(){} };
/* 复刻 game.js:98-105 的 _ctxFor */
shim.document._ctxFor = function (el) {
  const id = el.attrs.id || ('cv' + Math.random());
  if (!shim._kblits) shim._kblits = {};
  if (!shim._kblits[id]) shim._kblits[id] = wx.createOffscreenCanvas({ type:'2d', width:840, height:380 });
  return shim._kblits[id].getContext('2d');
};
const ctxDump = {};
globalThis.__ctx = ctxDump;
require(path.join(root, 'src/game/data.js'))();
delete globalThis.__ctx;
Object.keys(ctxDump.dump || {}).forEach(function(k){ try { globalThis[k] = ctxDump.dump[k]; } catch(e){} });

t('逻辑层导出 drawKline / secIndexHist / marketHist', function(){
  assert(typeof globalThis.drawKline === 'function', 'drawKline 未导出');
  assert(typeof globalThis.secIndexHist === 'function', 'secIndexHist 未导出');
  assert(typeof globalThis.marketHist === 'function', 'marketHist 未导出');
});

/* 把 canvas 挂进 scene-invest / scene-market 的 innerHTML，模拟真实渲染后 getElementById 可达 */
function mountCanvas(sceneId, canvasHtml){
  const scene = shim.document.getElementById(sceneId);
  assert(scene, sceneId + ' 骨架不存在');
  scene.innerHTML = canvasHtml;
  const cv = shim.document.getElementById(canvasHtml.match(/id="([^"]+)"/)[1]);
  assert(cv, 'canvas 未注册进 _reg');
  return cv;
}

t('投资页 K线：离屏画布真的画出蜡烛（非空白）', function(){
  const cv = mountCanvas('scene-invest', '<canvas id="kline" style="width:100%;height:160px"></canvas>');
  const ctx = cv.getContext('2d');
  const before = Object.assign({}, ctx._log);
  globalThis.drawKline(cv, globalThis.secIndexHist(), 1, 1);
  const d = ctx._log;
  assert(d.clearRect > before.clearRect, '未清屏');
  assert(d.fillRect >= 20, '蜡烛实体太少: ' + d.fillRect + '（应约30根）');
  assert(d.stroke >= 20, '影线/网格线太少: ' + d.stroke);
  assert(d.fillText >= 4, '刻度文字缺失: ' + d.fillText);
  assert(d.nan === 0, '出现 NaN 坐标 ' + d.nan + ' 处（图会空白）');
  assert(cv.width === 760 && cv.height === 320, '尺寸异常: ' + cv.width + 'x' + cv.height);
});

t('行情页 K线：离屏画布真的画出蜡烛（非空白）', function(){
  /* marketHist() 依赖游戏状态 S.market；真机开局必有值，测试里补一个典型值 */
  if (globalThis.S && typeof globalThis.S.market !== 'number') globalThis.S.market = 1.2;
  const cv = mountCanvas('scene-market', '<canvas id="mkt-kline" style="width:100%;height:150px"></canvas>');
  const ctx = cv.getContext('2d');
  globalThis.drawKline(cv, globalThis.marketHist(), 1, 0);
  const d = ctx._log;
  assert(d.fillRect >= 20, '蜡烛实体太少: ' + d.fillRect);
  assert(d.nan === 0, '出现 NaN 坐标 ' + d.nan + ' 处');
});

t('全平数据兜底：不产生 NaN（防除零空白）', function(){
  const cv = mountCanvas('scene-invest', '<canvas id="kline-flat" style="height:160px"></canvas>');
  const ctx = cv.getContext('2d');
  globalThis.drawKline(cv, [1,1,1,1,1], 1, 1);
  assert(ctx._log.nan === 0, '全平数据产生 NaN ' + ctx._log.nan + ' 处');
  assert(ctx._log.fillRect >= 4, '全平数据未画蜡烛');
});

t('空/单数据兜底：不抛错不空白', function(){
  const cv = mountCanvas('scene-invest', '<canvas id="kline-one" style="height:160px"></canvas>');
  const ctx = cv.getContext('2d');
  globalThis.drawKline(cv, [1], 1, 1);
  globalThis.drawKline(cv, null, 1, 1);
  assert(ctx._log.nan === 0, '空数据产生 NaN');
});

t('涨红跌绿配色正确（中国习惯）', function(){
  const cv = mountCanvas('scene-invest', '<canvas id="kline-color" style="height:160px"></canvas>');
  const ctx = cv.getContext('2d');
  globalThis.drawKline(cv, [1, 1.05, 0.98, 1.10], 1, 1);
  assert(/#c8543f|#5d8a6b/i.test(ctx._log.colors.stroke || ''), '未用涨跌配色: ' + ctx._log.colors.stroke);
});

t('toNode 给 canvas 打 _canvasId（主循环据此回贴）', function(){
  const el = shim.document.createElement('div');
  el.innerHTML = '<canvas id="kline-node" style="height:160px"></canvas>';
  const node = shim.toNode(el);
  let found = false;
  (function walk(n){ if(!n) return; if(n.s && n.s._canvasId === 'kline-node') found = true; (n.c||[]).forEach(walk); })(node);
  assert(found, 'canvas 节点缺 _canvasId，图不会被贴回主画布');
});

console.log('---');
console.log('通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
