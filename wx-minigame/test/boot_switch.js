/* 开屏建号页「男女 / 存档位」切换回归。
 *
 * 真机 bug：bootGender / bootPickSlot 只 toggle 后代 button 的 on class，
 * 但绘制时 cachedNode(.boot-in) 的 key 只取根元素 _raw/_cls —— 后代 class 变化
 * 不改变 key，缓存命中导致节点树不重建，选中态永不刷新（表现为"点不动"）。
 * 修法：cachedNode 的 deep 判断要覆盖 class 'boot-in'，深签名递归收集后代 class。
 *
 * 本脚本复刻该缓存逻辑，断言：toggle 后代 class 后 key 变化、节点重建、选中态更新。
 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
['window','document','location','navigator','alert','confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function(){ return undefined; }, configurable: true }); } catch(e) {}
});
globalThis_wx();
function globalThis_wx(){
  globalThis.wx = globalThis.wx || {
    getSystemInfoSync: function(){ return { windowWidth:390, windowHeight:844, pixelRatio:2, safeArea:{top:44,bottom:844,left:0,right:390} }; },
    onShow: function(){}, onHide: function(){}, onTouchStart: function(){}, onTouchMove: function(){}, onTouchEnd: function(){},
    getStorageSync: function(){ return ''; }, setStorageSync: function(){}, removeStorageSync: function(){}, loadImage: function(){},
    request: function(o){ o.fail && o.fail({}); }, vibrateShort: function(){}, hideKeyboard: function(){},
    getStorageInfoSync: function(){ return { keys: [] }; }
  };
}

let ok = 0, bad = 0;
function t(name, fn){ try { fn(); console.log('OK   ' + name); ok++; } catch(e){ console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; } }
function assert(c, m){ if (!c) throw new Error(m || '断言失败'); }

require(path.join(root, 'src/adapter')).install();
const { createDocument } = require(path.join(root, 'src/dom'));
const { document, toNode } = createDocument(globalThis.window || globalThis);

/* 契约断言：源码里 cachedNode 的 deep 判断必须包含 boot-in */
t('源码契约：cachedNode 深签名覆盖 class boot-in', function(){
  const fs = require('fs');
  const src = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  assert(/_cls\.indexOf\('boot-in'\)\s*>=\s*0/.test(src), 'game.js 未让 boot-in 走深签名——男女/槽位切换会失效');
});

/* 复刻 cachedNode */
const DEEP_SIG = { 'launch-in':1, 'law-in':1, 'boot-body':1, 'mask-box':1 };
function deepSig(e){ let s=''; (function walk(n){ if(!n) return;
  if (n.tag === 'input') s += '\u0001' + (n._value||'');
  s += '\u0003' + ((n._cls && n._cls.join('.')) || '');
  s += '\u0002' + (n._text || n.text || '');
  (n.children||[]).forEach(walk);
})(e); return s; }
const cache = new Map();
function cachedNode(el){
  const id = el.attrs && el.attrs.id;
  const deep = (id && DEEP_SIG[id]) || el._cls.indexOf('launch-in') >= 0 || el._cls.indexOf('boot-in') >= 0;
  const key = (el._raw || el._text || '') + '|' + el._cls.join(',') + (deep ? '|' + deepSig(el) : '');
  const hit = cache.get(el); if (hit && hit.key === key) return hit.node;
  const node = toNode(el); cache.set(el, { key: key, node: node }); return node;
}

const html = '<div class="boot-in"><div class="boot-logo">箱中有宝</div><div id="boot-body">' +
  '<div class="field"><label>身形</label><div class="gender">' +
    '<button class="on" id="gd-m" onclick="bootGender(\'m\')">男</button>' +
    '<button id="gd-f" onclick="bootGender(\'f\')">女</button></div></div>' +
  '<div class="field"><label>存入哪个存档位</label><div class="gender">' +
    '<button class="on" id="slotbtn0" onclick="bootPickSlot(0)">槽 1 · 空</button>' +
    '<button id="slotbtn1" onclick="bootPickSlot(1)">槽 2 · 空</button>' +
    '<button id="slotbtn2" onclick="bootPickSlot(2)">槽 3 · 空</button>' +
  '</div></div></div></div>';
const host = document.createElement('div'); host.innerHTML = html;
const bootIn = host.children[0];

function onFlags(n){
  const r = {};
  (function w(x){ const s = x.s || {};
    if (s.label && /^(男|女|槽 \d)/.test(s.label)) r[s.label] = (s.borderColor === '#d8b45c' ? 'ON' : 'off');
    (x.c||[]).forEach(w);
  })(n); return r;
}

let n1, n2;
t('初始：男 / 槽1 选中', function(){
  n1 = cachedNode(bootIn);
  const f = onFlags(n1);
  assert(f['男'] === 'ON' && f['女'] === 'off', '初始性别态错: ' + JSON.stringify(f));
  assert(f['槽 1 · 空'] === 'ON' && f['槽 2 · 空'] === 'off', '初始存档位态错: ' + JSON.stringify(f));
});

t('toggle 后代 class 后节点树重建', function(){
  const m = document.getElementById('gd-m'), f = document.getElementById('gd-f');
  m.classList.remove('on'); f.classList.add('on');
  const b0 = document.getElementById('slotbtn0'), b1 = document.getElementById('slotbtn1');
  b0.classList.remove('on'); b1.classList.add('on');
  n2 = cachedNode(bootIn);
  assert(n1 !== n2, '缓存未失效，节点树没重建');
});

t('切换后：女 / 槽2 选中，男 / 槽1 取消', function(){
  const f = onFlags(n2);
  assert(f['男'] === 'off' && f['女'] === 'ON', '性别没切换: ' + JSON.stringify(f));
  assert(f['槽 1 · 空'] === 'off' && f['槽 2 · 空'] === 'ON', '存档位没切换: ' + JSON.stringify(f));
});

console.log('\n通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
