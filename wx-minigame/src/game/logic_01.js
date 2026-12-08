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

/* V4.55 同浏览器多标签互斥
   localStorage 按「域名 + 浏览器配置」共享：同一浏览器开两个标签玩同一个档，
   后写的那次会盖掉先写的，玩家会莫名丢进度。开场扫一次心跳键，撞上了就拦住。
   放在这里（游戏主脚本之前）是为了让拦截早于读档/自动瘦身那些 saveGame()。 */
(function(){
  'use strict';
  window.__tabDup = false;
  try{
    if(/[?&](nolog|dev)(=|&|$)/.test(location.search)) return;        /* ?nolog / ?dev 不拦 */
    if(/nolog/.test(location.hash)) return;                           /* #nolog 不拦 */
    if(location.hash === '#quick') return;                            /* 快速调试不拦 */

    var PFX = 'ckpm_tab_', ALIVE = 20000;
    var me = PFX + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);

    function beat(){ try{ localStorage.setItem(me, String(Date.now())); }catch(e){} }
    function others(){
      var now = Date.now(), ks = [], hit = [], i, k, t;
      try{ for(i = 0; i < localStorage.length; i++){ k = localStorage.key(i); if(k) ks.push(k); } }
      catch(e){ return hit; }
      for(i = 0; i < ks.length; i++){
        k = ks[i];
        if(k.indexOf(PFX) !== 0 || k === me) continue;
        try{ t = parseInt(localStorage.getItem(k), 10) || 0; }catch(e){ t = 0; }
        if(now - t < ALIVE) hit.push(k);
        else { try{ localStorage.removeItem(k); }catch(e){} }          /* 过期键顺手清掉 */
      }
      return hit;
    }

    var dup = others().length > 0;
    window.__tabDup = dup;
    window.__tabMe = me;

    var timer = null;
    function startBeat(){
      if(timer || window.__tabDup) return;
      beat();
      timer = setInterval(beat, 5000);
    }
    /* 被拦的窗口不心跳，免得它反过来把正在玩的那个窗口也判成「重复」 */
    window.__tabStartBeat = startBeat;
    window.__tabRelease = function(){ window.__tabDup = false; startBeat(); };

    /* 真离开时删掉自己的心跳键，否则下次进来会误判「另一个窗口还开着」 */
    window.addEventListener('pagehide', function(e){
      if(e && e.persisted) return;
      try{ if(timer) clearInterval(timer); localStorage.removeItem(me); }catch(_){}
    });
    window.addEventListener('pageshow', function(e){ if(e && e.persisted) startBeat(); });
    /* 手机切后台回来立刻补一次心跳：后台标签的定时器会被浏览器节流，别让对方误判我已经关了 */
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState === 'visible' && !window.__tabDup) beat();
    });

    if(!dup) startBeat();
  }catch(e){ window.__tabDup = false; }
})();

})();