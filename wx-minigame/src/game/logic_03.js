(function(){
/* V5.06 环境绑定：局部 var 遮蔽只读全局 document/location，指向垫片（微信基础库3.x document 只读且 undefined） */
var document = globalThis.__DOC || globalThis.document;
var location = globalThis.__LOC || globalThis.location;
/* V5.14 终极统一：全局表恒为 globalThis。基础库 3.x 给的 window 可能是独立且冻结的对象，
   写 window.CFG=... 会抛 object is not extensible；彻底不依赖它，所需方法由 adapter 注入 globalThis。 */
var window = globalThis;
var __dgWin = globalThis.__defGlobal || function(k,v){ try { globalThis[k] = v; } catch(e) {} };
if (typeof window.addEventListener !== 'function') __dgWin('addEventListener', function(){});
if (typeof window.scrollTo !== 'function') __dgWin('scrollTo', function(){});
var navigator = globalThis.navigator || { vibrate: function(){ try { wx.vibrateShort({ type: 'light' }); } catch(e) {} } };
if (typeof navigator.webdriver === 'undefined') { try { Object.defineProperty(navigator, 'webdriver', { value: undefined }); } catch(e) {} }
/* 浏览器原生弹窗/计时：小游戏没有 alert/confirm，直接用会炸；
   confirm 用 wx.showModal 的同步近似（课程版：有存档时默认允许覆盖，靠 UI 二次确认），
   alert 静默降级为 console（表现层已有 toast 提示）。 */
var alert = globalThis.alert || function(m){ console.log('[alert] ' + m); };
var confirm = globalThis.confirm || function(m){ return true; };
var performance = globalThis.performance || { now: function(){ return Date.now(); } };

/* ============================================================
   V4.22 模块插槽层（基建，不含任何玩法）
   用途：以后加功能只注册模块，不再往旧函数体里塞代码。
   约定：模块只暴露 init / render / tick / on；
        模块状态存 S.mods.<name>，随存档一起走。
   ============================================================ */
(function(){
  'use strict';

  /* ---------- 1. CFG：可调数值集中在这里 ---------- */
  var CFG = {
    box: {
      bigPrice: 2500,                     /* 达到这个标价算「大箱」 */
      tier: {                             /* 分档阈值：废品/残次/仿品/印刷/杂物 */
        normal: [0.02, 0.09, 0.15, 0.20, 0.35],
        big:    [0.02, 0.05, 0.08, 0.10, 0.10]
      }
    },
    seat: { fee:20000, depositRate:0.30, inspectRate:0.05, flipRate:0.85 },
    auction: { exitAt:[1,1,2,3,99], reserve:[0.55,0.55,0.75,0.95,1.15] },
    store: {
      step: 2,                                       /* 每次扩容几格 */
      cost: function(cap){ return Math.round(3000 * Math.pow(2, (cap - 6) / 2)); }
    }
  };
  window.CFG = CFG;

  /* ---------- 2. 模块容器 ---------- */
  var G = { mods:{}, hooks:{ day:[], render:[], box:[] }, seq:[] };
  window.G = G;

  G.reg = function(name, mod){
    if(!name || !mod) return;
    if(G.mods[name]){ console.warn('[mod] 重复注册', name); return; }
    G.mods[name] = mod; G.seq.push(name);
    try{ if(typeof mod.init === 'function') mod.init(); }
    catch(e){ console.error('[mod:init]', name, e); }
  };

  G.on = function(evt, fn){
    if(!G.hooks[evt] || typeof fn !== 'function') return;
    G.hooks[evt].push(fn);
  };

  G.emit = function(evt, data){
    var list = G.hooks[evt]; if(!list) return;
    for(var i=0;i<list.length;i++){
      try{ list[i](data); }catch(e){ console.error('[mod:on]', evt, e); }
    }
  };

  G.render = function(){
    for(var i=0;i<G.seq.length;i++){
      var n = G.seq[i], m = G.mods[n];
      if(m && typeof m.render === 'function'){
        try{ m.render(); }catch(e){ console.error('[mod:render]', n, e); }
      }
    }
    G.emit('render', {});                /* 给非模块脚本留的口子；模块本身用 render() 即可 */
  };

  G.tick = function(day){
    for(var i=0;i<G.seq.length;i++){
      var n = G.seq[i], m = G.mods[n];
      if(m && typeof m.tick === 'function'){
        try{ m.tick(day); }catch(e){ console.error('[mod:tick]', n, e); }
      }
    }
    G.emit('day', { day: day });
  };

  /* ---------- 3. Bridge：模块碰旧世界的唯一通道 ---------- */
  var B = {
    get S(){ return (typeof S !== 'undefined') ? S : null; },
    get money(){ return B.S ? (B.S.money|0) : 0; },
    get day(){ return B.S ? (B.S.day|0) : 0; },
    get ready(){ return !!(B.S && typeof B.S.money === 'number'); },
    netWorth: function(){ try{ return netWorth(); }catch(e){ return 0; } },

    spend: function(n){
      var s = B.S; if(!s || s.money < n) return false;
      s.money -= n;
      try{ saveGame(); renderAll(); }catch(e){}
      return true;
    },
    earn: function(n){
      var s = B.S; if(!s) return;
      s.money += n;
      try{ saveGame(); renderAll(); }catch(e){}
    },
    /* 允许扣成负数：赔款、医药费一类，走游戏原有的破产保底逻辑 */
    adjust: function(n){
      var s = B.S; if(!s) return 0;
      s.money += n;
      try{ saveGame(); }catch(e){}
      return s.money;
    },

    toast:  function(m){ try{ say(m); }catch(e){} },
    panel:  function(html, title){ try{ flash(typeof title === 'string' ? title : '', html); }catch(e){} },
    close:  function(){ try{ closeMask(); }catch(e){} },
    save:   function(){ try{ saveGame(); }catch(e){} },
    refresh:function(){ try{ renderAll(); }catch(e){} },

    /* 模块私有状态：落在 S.mods.<key>，跟存档一起存 */
    state: function(key){
      var s = B.S; if(!s) return {};
      if(!s.mods) s.mods = {};
      if(!s.mods[key]) s.mods[key] = {};
      return s.mods[key];
    }
  };
  window.Bridge = B;

  /* ---------- 4. 挂载：包装旧函数，函数体一行不动 ---------- */
  var lock = false;

  function wrap(name, after){
    var orig = window[name];
    if(typeof orig !== 'function'){ console.warn('[mod] 找不到可挂载的', name); return false; }
    window[name] = function(){
      var r = orig.apply(this, arguments);
      if(lock) return r;                  /* 模块内部再触发渲染时，只跑原函数，不递归 */
      lock = true;
      try{ after.apply(this, arguments); }
      catch(e){ console.error('[mod:hook]', name, e); }
      finally{ lock = false; }
      return r;
    };
    window[name].__hooked = true;         /* 方便排查：确认这个函数已被挂载 */
    return true;
  }

  wrap('renderAll', function(){ if(B.ready) G.render(); });
  wrap('settleDay', function(){ G.tick(B.day); if(B.ready) G.render(); });
  wrap('openBox',   function(bi){ G.emit('box', { box: bi }); });

  /* ---------- 5. 自检模块：只在 ?dev 下显示，正式环境不渲染 ---------- */
  G.reg('diag', (function(){
    var el = null, last = '';
    function dev(){ return /[?&]dev(=|&|$)/.test(location.search); }
    function paint(){
      if(!dev()){ if(el){ el.remove(); el = null; } return; }
      if(!el){
        el = document.createElement('div');
        el.id = 'mod-diag';
        el.style.cssText = 'position:fixed;left:8px;bottom:100px;z-index:95;font:11px/1.65 ui-monospace,monospace;' +
          'color:#d8c9a8;background:rgba(20,16,12,.88);border:1px solid #4a3f2e;border-radius:8px;' +
          'padding:6px 8px;pointer-events:none;white-space:pre;max-width:70vw';
        document.body.appendChild(el);
      }
      var s = Bridge.S || {};
      var txt = 'mods ' + G.seq.join('/') +
        '\nday ' + s.day + ' · money ' + (s.money|0) +
        '\nhooks ' + G.hooks.day.length + '/' + G.hooks.render.length + '/' + G.hooks.box.length;
      if(txt !== last){ el.textContent = txt; last = txt; }
    }
    return { render: paint, tick: paint };
  })());

  console.log('[mod] 插槽就绪 · 模块 ' + G.seq.join(',') + ' · 旧函数体 0 行改动');
})();

})();