/* 回归：顶栏音量条拖不动 + 藏品三选一画卷主图溢出弹层
 * 1) 滑条嵌在顶栏右列里，ui.js 的 sliderAt 原来拿节点相对父级坐标 n._x/_y 去比屏幕触点，
 *    命中框整体偏左落在屏幕外 → touchstart 判不中，拖动被当成滚屏，滑条纹丝不动。
 *    改成用 draw 时记下的屏幕绝对坐标 n._ax/_ay（并同步修 game.js 拖动换算）。
 * 2) 画卷类 art 是 <img class="photo">，没有尺寸映射，落 340 兜底并被原图比例拉高：
 *    - 库房/博物馆列表 .mini 里的缩略图冲出列表，把出售/捐赠按钮挤到屏外（网页版是 30×30）；
 *    - 藏品三选一弹层 collectModal 只替换 class="illo，photo 挂不上 big-illo。
 *    修：dom.js 给 .mini img 钉 30×30 cover；collectModal 对 illo/photo 都挂 big-illo，
 *    dom.js 对 big-illo 改钉高度 112、宽度交给 ui.js 按原图比例反推。
 */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let P = 0, F = 0;
function ck(name, cond, extra) {
  if (cond) { P++; console.log('OK   ' + name); }
  else { F++; console.log('FAIL ' + name + (extra != null ? ' :: ' + extra : '')); }
}

const uiSrc = fs.readFileSync(path.join(root, 'src/ui.js'), 'utf8');
const gameSrc = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const domSrc = fs.readFileSync(path.join(root, 'src/dom.js'), 'utf8');
const dataSrc = fs.readFileSync(path.join(root, 'src/game/data.js'), 'utf8');

/* ---------- 静态约束 ---------- */
(function staticChecks() {
  const i = uiSrc.indexOf('sliderAt(x, y)');
  const seg = uiSrc.slice(i, i + 520);
  ck('ui.js sliderAt 用屏幕绝对坐标 _ax/_ay', /n\._ax/.test(seg) && /n\._ay/.test(seg), seg.slice(0, 120));
  ck('game.js 拖动换算用 _ax 兜底相对 _x', /const baseX = sDrag\._ax != null \? sDrag\._ax : sDrag\._x/.test(gameSrc));
  ck('collectModal 同时给 illo / photo 挂 big-illo', /replace\(\/class="\(illo\|photo\)\\b\/, 'class="\$1 big-illo'\)/.test(dataSrc));
  const j = domSrc.indexOf("indexOf('big-illo')");
  const dseg = domSrc.slice(j, j + 260);
  ck('dom.js 对 big-illo 删除定宽、改钉高度 112', /delete S\.width;\s*S\.height\s*=\s*112/.test(dseg), dseg.slice(0, 120));
  const m = domSrc.indexOf("indexOf('mini')");
  const mseg = domSrc.slice(m, m + 220);
  ck('dom.js 对 .mini 内图片钉 30×30 cover', /S\.width\s*=\s*30;\s*S\.height\s*=\s*30;\s*S\.fit\s*=\s*'cover'/.test(mseg), mseg.slice(0, 120));
  ck('CLASS_MAP 给 .photo 默认 120×120，其他单独出现的实拍图不再落 340', /'photo':\s*\{\s*width:\s*120,\s*height:\s*120/.test(domSrc));
})();

/* ---------- 运行时：嵌套布局下滑条偏移在屏幕右侧仍可命中 ---------- */
(function sliderRuntime() {
  function noopCtx() {
    return new Proxy({}, {
      get(t, k) {
        if (k === 'measureText') return () => ({ width: 10 });
        if (k === 'createLinearGradient') return () => ({ addColorStop() {} });
        return () => {};
      },
      set() { return true; }
    });
  }
  globalThis.__SCREEN = { w: 390, h: 780, dpr: 1 };
  const UI = require('../src/ui.js');
  const eng = UI.createEngine({ getContext: () => noopCtx(), width: 0, height: 0 });
  let got = -1;
  const sb = eng.h('slider', { width: 78, height: 20, min: 0, max: 100, read: () => 35, onInput(k) { got = k; } });
  const col = eng.h('col', { width: 90, height: 24 }, [sb]);
  const row = eng.h('row', { dir: 'row', width: 390 }, [eng.h('col', { width: 300, height: 24 }, []), col]);
  eng.beginFrame('#000');
  eng.drawRoot({ t: 'col', s: {}, c: [row], _x: 0, _y: 0, _w: 390, _h: 120 }, 0);
  ck('滑条绝对 x 落在右侧（相对 x 为 0）', sb._x === 0 && sb._ax >= 300, 'rel=' + sb._x + ', abs=' + sb._ax);
  ck('屏幕触点 x=339 能命中滑条', !!eng.sliderAt(339, 12));
  ck('命中框不再偏到屏幕最左（x=5 不命中）', !eng.sliderAt(5, 12));
  const hit = eng.sliderAt(339, 12);
  if (hit) {
    const baseX = hit._ax != null ? hit._ax : hit._x;
    const k = Math.max(0, Math.min(1, (339 - baseX - 10) / Math.max(1, hit._w - 20)));
    hit.s.onInput(k);
    ck('触点换算按绝对坐标得到 0~1 合理比例', got > 0.2 && got < 0.6, got);
  }
})();

/* ---------- 运行时：big-illo 的 picture/photo 图节点尺寸与布局 ---------- */
(function bigIlloRuntime() {
  function noopCtx() {
    return new Proxy({}, {
      get(t, k) {
        if (k === 'measureText') return () => ({ width: 10 });
        if (k === 'createLinearGradient') return () => ({ addColorStop() {} });
        return () => {};
      },
      set() { return true; }
    });
  }
  globalThis.__SCREEN = { w: 390, h: 780, dpr: 1 };
  const { createDocument } = require('../src/dom.js');
  const UI = require('../src/ui.js');
  const shim = createDocument({});
  const host = shim.document.createElement('div');
  host.innerHTML = '<div class="center"><img class="photo big-illo glow-gold" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></div>';
  const artEl = host.children[0].children[0];
  const node = shim.toNode(artEl);
  ck('big-illo 图片节点删掉定宽、高度钉 112', node.s.width == null && node.s.height === 112, JSON.stringify({ w: node.s.width, h: node.s.height }));
  const eng = UI.createEngine({ getContext: () => noopCtx(), width: 0, height: 0 });
  eng.beginFrame('#000');
  const wrap = eng.h('col', { width: 318 }, [node]);
  eng.drawRoot({ t: 'col', s: {}, c: [wrap], _x: 0, _y: 0, _w: 390, _h: 700 }, 0);
  ck('竖向画面按比例反推宽度、不再拉满屏', node._w < 120 && node._h === 112, 'w=' + node._w + ', h=' + node._h);

  /* 库房/博物馆列表 .mini 缩略图 */
  const host2 = shim.document.createElement('div');
  host2.innerHTML = '<div class="item"><span><span class="mini"><img class="photo glow-gold" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></span>不知名习作《雪岭行旅图》</span></div>';
  const miniImg = host2.children[0].children[0].children[0].children[0];
  const node2 = shim.toNode(miniImg);
  ck('mini 内画卷图钉 30×30 cover 圆角', node2.s.width === 30 && node2.s.height === 30 && node2.s.fit === 'cover' && node2.s.borderRadius === 6,
    JSON.stringify({ w: node2.s.width, h: node2.s.height, fit: node2.s.fit }));
})();

console.log('\n结果: ' + P + ' 过 / ' + F + ' 挂');
process.exit(F ? 1 : 0);
