(function(){

/* 微信内锁定 WebView 字号：用户调大调小系统字体，界面都保持固定大小 */
(function(){
  function lock(){ try{ WeixinJSBridge.invoke('setFontSizeCallback', { fontSize: 0 }); }catch(e){} }
  if(typeof WeixinJSBridge === 'object' && typeof WeixinJSBridge.invoke === 'function') lock();
  else document.addEventListener('WeixinJSBridgeReady', lock, false);
})();

})();