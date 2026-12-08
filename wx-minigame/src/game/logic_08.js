(function(){
/* 与其余逻辑文件一致：小游戏基础库 3.x 下 location/window 可能只读或 undefined，
   用局部遮蔽兜底，避免裸全局访问再次抛 Cannot read properties of undefined。 */
var location = globalThis.__LOC || globalThis.location || { protocol: 'game:', hash: '', search: '' };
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

/* 静默访问统计 + 游戏埋点：玩家真正动手玩（第一次点按/按键）才记一次，页面不显示任何数字。
   abacus 是极简公开计数器，只有「计数」没有维度，所以全部埋点都拼进 key 名里：
   - 唯一型 bbt(k, true)：本机只报一次（漏斗/里程碑），localStorage 打标去重
   - 频次型 bbt(k)：每发生一次报一次（日收入分布等），靠计数累加看分布
   只收事件名，不含任何玩家输入或个人信息。 */
(function(){
  var NS = 'bbt-v56-9k2mq4thz', HOST = 'https://abacus.jasoncameron.dev';   /* V4.56 起用新命名空间，旧口径作废 */
  /* 只在线上网页访问时计数：本地 file:// 打开、#quick 调试都不算，免得污染真实数据 */
  if(location.protocol !== 'http:' && location.protocol !== 'https:') return;
  if(location.hash === '#quick') return;
  if(navigator.webdriver) return;                                        /* 无头浏览器自测不计数 */
  if(/[?&]nolog(=|&|$)/.test(location.search)) return;                   /* 带 ?nolog 的测试访问不计数 */
  try{ if(localStorage.getItem('bbt_optout') === '1') return; }catch(e){}   /* 开发者本机可排除 */
  function bump(k){
    try{ fetch(HOST + '/hit/' + NS + '/' + k, { mode:'no-cors', cache:'no-store' }).catch(function(){}); }catch(e){}
  }
  window.bbt = function(k, once){
    if(!k) return;
    try{
      if(once){
        var K = 'bbt_ev_' + k;
        if(localStorage.getItem(K)) return;      /* 唯一型：报过就不再报 */
        localStorage.setItem(K, '1');
      }
      bump(k);
    }catch(e){}
  };
  var done = false;
  function report(){
    if(done) return;
    done = true;
    bump('pageview');                     /* 真的动手了，算一次有效访问 */
    var K = 'bbt_seen_once', seen = null;
    try{ seen = localStorage.getItem(K); }catch(e){}
    if(!seen){
      try{ localStorage.setItem(K, '1'); }catch(e){}
      bump('uniquevisitor');              /* 本机第一次玩，算一个访客 */
    }
  }
  ['pointerdown','touchstart','keydown','wheel'].forEach(function(t){
    try{ window.addEventListener(t, report, { once:true, passive:true }); }catch(e){}
  });
})();

})();