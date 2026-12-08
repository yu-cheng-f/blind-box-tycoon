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

/* V4.55 多标签拦截提示层：DOM 就绪后再画，盖在一切之上 */
(function(){
  if(!window.__tabDup) return;

  var MASK = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:999999;'
           + 'background:rgba(8,7,6,.94);display:flex;align-items:center;justify-content:center;'
           + 'padding:24px;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);';
  var BOX  = 'max-width:340px;width:100%;background:#2e2820;border:1px solid #4a3f2e;'
           + 'border-radius:14px;padding:22px 20px 18px;box-shadow:0 18px 50px rgba(0,0,0,.6);';
  var H    = 'font-size:16px;color:#e2ddd2;letter-spacing:1px;line-height:1.5;margin:0 0 12px;';
  var P    = 'font-size:13px;line-height:1.8;color:#8f8a80;margin:0 0 10px;';
  var B1   = 'flex:1;border:1px solid #4a3f2e;background:transparent;color:#8f8a80;'
           + 'border-radius:10px;padding:11px 0;font-size:14px;cursor:pointer;font-family:inherit;';
  var B2   = 'flex:1;border:1px solid #c8452c;background:#c8452c;color:#fff;'
           + 'border-radius:10px;padding:11px 0;font-size:14px;cursor:pointer;font-family:inherit;'
           + 'letter-spacing:.5px;';

  function draw(){
    var m = document.createElement('div');
    m.id = 'tablock-mask';
    m.setAttribute('style', MASK);
    m.innerHTML = '<div id="tablock-box" style="' + BOX + '">'
      + '<div style="' + H + '">这个档已经在另一个窗口里打开了</div>'
      + '<div style="' + P + '">存档存在这台设备的浏览器里，两个窗口同时玩会互相覆盖 —— 谁后存就以谁为准，另一边的进度会丢。</div>'
      + '<div style="' + P + '">建议回原来那个窗口继续。如果那个窗口已经关掉了（比如手机崩溃过），可以点右边接着玩。</div>'
      + '<div style="display:flex;gap:10px;margin-top:16px">'
      + '<button id="tablock-back" style="' + B1 + '">回原窗口</button>'
      + '<button id="tablock-go" style="' + B2 + '">就在这玩</button>'
      + '</div></div>';
    document.body.appendChild(m);

    var back = document.getElementById('tablock-back');
    back.onclick = function(){
      try{ window.close(); }catch(e){}
      setTimeout(function(){
        var box = document.getElementById('tablock-box');
        if(!box) return;                       /* 关掉了就不用改文案 */
        box.innerHTML = '<div style="' + H + '">那就手动把这个标签页关掉</div>'
          + '<div style="' + P + '">回到原来那个窗口继续玩就行。这个标签页不会保存任何进度。</div>';
      }, 400);
    };

    var go = document.getElementById('tablock-go');
    go.onclick = function(){
      try{ window.__tabRelease(); }catch(e){}
      m.parentNode && m.parentNode.removeChild(m);
    };
  }

  if(document.body) draw();
  else document.addEventListener('DOMContentLoaded', draw);
})();

})();