/* 音量滑条位置回归：展开后必须排在三个按钮（声音/音乐/重开）行的下方。
 *
 * 真机 bug：顶栏重排把 snd 按钮收进一个 btnRow（rest.concat([btnRow])），
 * 但展开态的音量条是 slider 节点、落在 rest 里被排在 btnRow 上方，
 * 压着「净资产」那行。修法：把 slider 从 rest 挑出来放到 btnRow 之后。
 */
'use strict';
const path = require('path');
const fs = require('fs');
const root = path.join(__dirname, '..');
['window','document','location','navigator','alert','confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function(){ return undefined; }, configurable: true }); } catch(e) {}
});
globalThis.wx = globalThis.wx || {
  getSystemInfoSync: function(){ return { windowWidth:390, windowHeight:844, pixelRatio:2 }; },
  createInnerAudioContext: function(){ return { play(){}, stop(){}, destroy(){}, onEnded(){}, onError(){} }; }
};
const { createDocument } = require(path.join(root, 'src/dom.js'));
const shell = require(path.join(root, 'src/game/shell.js'));

let pass = 0, fail = 0;
function ck(name, cond, actual) {
  if (cond) { pass++; console.log('  ok  ' + name); }
  else { fail++; console.log('  FAIL ' + name + (actual != null ? ' → ' + actual : '')); }
}

/* ---- 静态约束：源码把 slider 挑到 btnRow 之后 ---- */
const domSrc = fs.readFileSync(path.join(root, 'src/dom.js'), 'utf8');
ck('dom.js 把 slider 单独收集到 bars 数组', /k\.t === 'slider'/.test(domSrc) && /bars\.push\(k\)/.test(domSrc));
ck('顶栏子节点顺序为 rest → btnRow → bars', /rest\.concat\(\[btnRow\], bars\)/.test(domSrc),
  (domSrc.match(/rest\.concat\([^)]*\)/) || [''])[0]);

/* ---- 运行时：解析顶栏，展开滑条，比较节点树里的先后 ---- */
globalThis.__SCREEN = { w: 390, h: 844, dpr: 2 };
const shim = createDocument({});
shim.document.body.innerHTML = shell;
const hdr = shim.document.getElementById('hdr');
const bar = shim.document.getElementById('bgmBar');
bar.style.display = 'inline-block';   /* 展开 */
const node = shim.toNode(hdr);

/* 深度优先收集 slider 与含 >=2 个 snd 按钮的 row，记录它们在各自父 c 数组里的 index */
const order = [];
(function walk(n, depth) {
  if (!n) return;
  const c = n.c || [];
  c.forEach(function (k, idx) {
    if (k.t === 'slider') order.push({ t: 'slider', idx: idx, depth: depth + 1 });
    if (k.t === 'row' && (k.c || []).filter(function (b) { return b.t === 'btn' && b.s && b.s.borderRadius === 20; }).length >= 2) {
      order.push({ t: 'btnRow', idx: idx, depth: depth + 1 });
    }
  });
  c.forEach(function (k) { walk(k, depth + 1); });
})(node, 0);

const slider = order.find(function (o) { return o.t === 'slider'; });
const btnRow = order.find(function (o) { return o.t === 'btnRow'; });
ck('顶栏里同时存在 slider 与按钮行', !!slider && !!btnRow, JSON.stringify(order));
if (slider && btnRow) {
  ck('滑动条与按钮行在同一父容器', slider.depth === btnRow.depth, 'slider@' + slider.depth + ' row@' + btnRow.depth);
  ck('滑动条排在按钮行之后（下方）', slider.idx > btnRow.idx, 'slider idx=' + slider.idx + ' row idx=' + btnRow.idx);
}

console.log('\n音量条位置回归：' + pass + ' 通过 / ' + fail + ' 失败');
process.exit(fail ? 1 : 0);
