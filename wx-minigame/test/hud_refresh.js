/* 顶栏实时刷新 + 技能按钮换行 + 好友榜失败文案 回归。
 *
 * 真机 bug：
 *  (1) 花钱/赚钱后顶栏总资金不变 —— renderMoney 用 textContent 改 #h-money，
 *      但 <header> 无 id 不进深签名，cachedNode key 只看根元素，后代文字变化不刷新。
 *      修法：shell 给 header 加 id="hdr"、game.js DEEP_SIG 加 'hdr'。
 *  (2) 侦查技能按钮挤成一行 —— skbtn 全局 nowrap + textOf 吞掉 <br>。
 *      修法：去掉 skbtn nowrap；textOf 把 <br> 转成 \n。
 *  (3) 好友榜拉取失败露出 getFriendCloudStorage 英文半截报错。
 *      修法：fail 回调给固定中文文案。
 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
const fs = require('fs');
['window','document','location','navigator','alert','confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function(){ return undefined; }, configurable: true }); } catch(e) {}
});
globalThis.wx = globalThis.wx || {
  getSystemInfoSync: function(){ return { windowWidth:390, windowHeight:844, pixelRatio:2 }; },
  onShow: function(){}, onHide: function(){}, onTouchStart: function(){}, onTouchMove: function(){}, onTouchEnd: function(){},
  getStorageSync: function(){ return ''; }, setStorageSync: function(){}, loadImage: function(){},
  request: function(o){ o.fail && o.fail({}); }, vibrateShort: function(){}, hideKeyboard: function(){}
};

let ok = 0, bad = 0;
function t(name, fn){ try { fn(); console.log('OK   ' + name); ok++; } catch(e){ console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; } }
function assert(c, m){ if (!c) throw new Error(m || '断言失败'); }

require(path.join(root, 'src/adapter')).install();
const { createDocument } = require(path.join(root, 'src/dom'));
const { document, toNode } = createDocument(globalThis.window || globalThis);

/* ---- 1. header 深签名契约 ---- */
t('源码契约：header 有 id 且进 DEEP_SIG', function(){
  const shell = fs.readFileSync(path.join(root, 'src/game/shell.js'), 'utf8');
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  assert(/<header id=\\"hdr\\">/.test(shell), 'shell.js 的 header 没有 id="hdr"');
  assert(/'hdr'\s*:\s*1/.test(game), 'game.js DEEP_SIG 未包含 hdr');
});

/* ---- 2. 深签名能收集资金文字变化 ---- */
t('深签名：改 #h-money/#h-ticket 文字后签名变化', function(){
  const shell = require(path.join(root, 'src/game/shell.js'));
  document.body.innerHTML = shell;
  const header = document.body.querySelector('header');
  assert(header && header.attrs && header.attrs.id === 'hdr', 'header id 没生效');
  function deepSig(e){ let s=''; (function w(n){ if(!n) return;
    if (n.tag === 'input') s += '\u0001' + (n._value||'');
    s += '\u0003' + ((n._cls && n._cls.join('.')) || '');
    s += '\u0002' + (n._text || n.text || '');
    (n.children||[]).forEach(w);
  })(e); return s; }
  const k1 = deepSig(header);
  document.getElementById('h-money').textContent = '¥9,999';
  document.getElementById('h-ticket').textContent = '净资产 ¥12,345';
  const k2 = deepSig(header);
  assert(k1 !== k2, '资金变化没进深签名，顶栏不会刷新');
  assert(k2.indexOf('¥9,999') >= 0, '新资金值不在签名里');
});

/* ---- 3. skbtn 不 nowrap + textOf 保留 br ---- */
t('源码契约：skbtn 无全局 nowrap', function(){
  const dom = fs.readFileSync(path.join(root, 'src/dom.js'), 'utf8');
  const m = /'skbtn':\s*\{[^}]*\}/.exec(dom);
  assert(m && m[0].indexOf('nowrap') < 0, 'skbtn 仍有全局 nowrap——技能按钮会挤成一行');
});
t('textOf 把 <br> 转成换行', function(){
  const host = document.createElement('div');
  host.innerHTML = '<button class="skbtn">X光扫描<br><b>¥15</b> <span>Lv.1</span></button>';
  const n = toNode(host.children[0]);
  assert(/\n/.test(n.s.label || ''), '按钮 label 没有换行，br 被吞了: ' + JSON.stringify(n.s.label));
  assert(!/nowrap/.test(JSON.stringify(n.s)), '按钮节点仍带 nowrap');
});

/* ---- 4. 好友榜失败文案不含英文 errMsg ---- */
t('源码契约：好友榜 fail 不显示原始 errMsg', function(){
  const od = fs.readFileSync(path.join(root, 'open-data/index.js'), 'utf8');
  assert(od.indexOf("'好友榜需要真机 + 微信登录\\n开发工具里暂时用不了'") >= 0 ||
         /好友榜需要真机/.test(od), '好友榜失败文案未改为中文友好提示');
  /* 不能再有把 errMsg slice 后拼进 err 的写法 */
  assert(!/slice\(0,\s*30\)/.test(od), '仍在把 errMsg 截半截显示（getFrien...）');
});

console.log('\n通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
