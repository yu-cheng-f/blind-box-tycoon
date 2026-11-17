(function(){

/* 静默访问统计：玩家真正动手玩（第一次点按/按键）才记一次，页面不显示任何数字 */
(function(){
  var NS = 'bbt-87403c87c4ed6421e3d5', HOST = 'https://abacus.jasoncameron.dev';
  /* 只在线上网页访问时计数：本地 file:// 打开、#quick 调试都不算，免得污染真实数据 */
  if(location.protocol !== 'http:' && location.protocol !== 'https:') return;
  if(location.hash === '#quick') return;
  if(navigator.webdriver) return;                                        /* 无头浏览器自测不计数 */
  if(/[?&]nolog(=|&|$)/.test(location.search)) return;                   /* 带 ?nolog 的测试访问不计数 */
  try{ if(localStorage.getItem('bbt_optout') === '1') return; }catch(e){}   /* 开发者本机可排除 */
  function bump(k){
    try{ fetch(HOST + '/hit/' + NS + '/' + k, { mode:'no-cors', cache:'no-store' }).catch(function(){}); }catch(e){}
  }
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