/* 开屏界面针对性测试：复刻真机 window/document undefined，
   验证 (1) onclick 求值表 G 能调到逻辑层函数 (2) 开屏 CSS 类样式已补齐 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

/* 基础库 3.x：只读 undefined 的环境 */
['window','document','location','navigator','alert','confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function(){ return undefined; }, configurable: true }); } catch(e) {}
});
globalThis.wx = globalThis.wx || {
  getSystemInfoSync: function(){ return { windowWidth:390, windowHeight:844, pixelRatio:2 }; },
  onShow: function(){}, onHide: function(){}, onTouchStart: function(){}, onTouchMove: function(){}, onTouchEnd: function(){},
  getStorageSync: function(){ return ''; }, setStorageSync: function(){}, loadImage: function(o){},
  request: function(o){ o.fail && o.fail({}); }, vibrateShort: function(){}, hideKeyboard: function(){}
};

let ok = 0, bad = 0;
function t(name, fn){ try { fn(); console.log('OK   ' + name); ok++; } catch(e){ console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; } }
function assert(cond, msg){ if (!cond) throw new Error(msg || '断言失败'); }

require(path.join(root, 'src/adapter')).install();
const { createDocument, CLASS_MAP } = require(path.join(root, 'src/dom'));

let shim;
t('createDocument 用 globalThis 兜底（真机 window undefined）', function(){
  /* 复刻 game.js:40 修复后的写法 */
  shim = createDocument(globalThis.window || globalThis);
  assert(shim && shim.document, '垫片未创建');
});

/* 加载逻辑层并导出函数表（复刻 game.js:117-125） */
t('逻辑层 dump 挂载后 evalInline 可调到 bootCommit', function(){
  globalThis.__DOC = shim.document;
  globalThis.__LOC = { search:'', hash:'', protocol:'game:', reload:function(){} };
  const ctxDump = {};
  globalThis.__ctx = ctxDump;
  require(path.join(root, 'src/game/data.js'))();
  delete globalThis.__ctx;
  Object.keys(ctxDump.dump || {}).forEach(function(k){
    try { globalThis[k] = ctxDump.dump[k]; } catch(e) {}
  });
  assert(typeof globalThis.bootCommit === 'function', 'bootCommit 未导出');
  /* 关键：G=globalThis，evalInline 应能调到后挂的函数 */
  let called = false;
  globalThis.__bootTestHook = function(){ called = true; };
  shim.document._evalInline('__bootTestHook()');
  assert(called, 'evalInline 调不到后挂函数——按钮会静默失效');
});

t('开屏样式类已补齐（boot-logo/gender/slot/tip）', function(){
  ['boot-logo','boot-tag','boot-sub','boot-in','boot-back','boot-dice','field','tip','gender','slot','slot-ava','slot-main','slot-t','slot-d','slot-x'].forEach(function(c){
    assert(CLASS_MAP[c], '缺少样式类: ' + c);
  });
});

t('开屏 innerHTML → 虚拟 DOM 按钮带 onTap', function(){
  /* 写入开屏骨架（复刻 showBoot 的 create 模式关键片段） */
  const bootBody = shim.document.createElement('div');
  bootBody.attrs.id = 'boot-body';
  shim.document._reg['boot-body'] = bootBody;
  bootBody.innerHTML =
    '<div class="field"><label>主理人名号 <span class="boot-dice" onclick="bootDice()">摇一个</span></label>' +
    '<input id="boot-name" value="陈三宝"></div>' +
    '<div class="gender"><button class="on" onclick="bootGender(\'m\')">男</button>' +
    '<button onclick="bootGender(\'f\')">女</button></div>' +
    '<button class="btn" onclick="bootCommit()">签下契约 · 开张</button>';
  /* 递归找带 onTap 的节点 */
  function walk(n){
    if (!n) return 0;
    let c = n.s && n.s.onTap ? 1 : 0;
    (n.c || []).forEach(function(k){ c += walk(k); });
    return c;
  }
  const tapCount = (function(){
    let total = 0;
    bootBody.children.forEach(function(c){
      const node = shim.toNode(c);
      total += walk(node);
    });
    return total;
  })();
  assert(tapCount >= 4, '开屏按钮 onTap 数量不足: ' + tapCount + '（应至少 4：摇一个/男/女/开张）');
});

console.log('---');
console.log('通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
