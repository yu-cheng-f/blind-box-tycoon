(function(){
/* V5.06 环境绑定：局部 var 遮蔽只读全局 document/location，指向垫片（微信基础库3.x document 只读且 undefined） */
var document = globalThis.__DOC || globalThis.document;
var location = globalThis.__LOC || globalThis.location;

/* 微信内锁定 WebView 字号：用户调大调小系统字体，界面都保持固定大小 */
(function(){
  function lock(){ try{ WeixinJSBridge.invoke('setFontSizeCallback', { fontSize: 0 }); }catch(e){} }
  if(typeof WeixinJSBridge === 'object' && typeof WeixinJSBridge.invoke === 'function') lock();
  else document.addEventListener('WeixinJSBridgeReady', lock, false);
})();

})();