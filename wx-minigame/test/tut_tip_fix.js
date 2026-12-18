/* 回归：新手指引气泡跑到屏幕最顶上
 * 根因：tutTrack 每 260ms 校正高亮洞位置时，把 left/top/width/height 回写成
 *      '339.9px' 这类字符串；#tut 节点一旦在这之后重建（首帧晚于定时器、或任何重绘），
 *      dom.js 存的 _below 就带着字符串进 ui.js 的 layoutAbs：
 *      below = a.top + a.h + 14 变成字符串拼接，比较得 false、减法得 NaN
 *      → 气泡 y 落到 0，眼睛看到的就是「洞在快递驿站上、气泡钉在屏幕顶上」。
 * 修法：_below 存与算之前统一转数值；tutPaint 取 tip 高度时 offsetHeight 未定义不再变 NaN。
 */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let ok = 0, bad = 0;
function t(name, fn) {
  try { fn(); console.log('OK   ' + name); ok++; }
  catch (e) { console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; }
}
function assert(c, m) { if (!c) throw new Error(m || '断言失败'); }

const ui = fs.readFileSync(path.join(root, 'src/ui.js'), 'utf8');
const dom = fs.readFileSync(path.join(root, 'src/dom.js'), 'utf8');
const data = fs.readFileSync(path.join(root, 'src/game/data.js'), 'utf8');

t('ui.js 的 _below 分支把坐标转数值再算', function () {
  const i = ui.indexOf('s._below');
  assert(i > -1, '找不到 _below 布局分支');
  const seg = ui.slice(i, i + 420);
  assert(/parseFloat\(a\.top\)/.test(seg) && /parseFloat\(a\.h\)/.test(seg), '_below 没做 parseFloat');
});

t('dom.js 存 _below 前把 hole 的 px 字符串转成数值', function () {
  const i = dom.indexOf('tip.s._below');
  assert(i > -1, '找不到 _below 赋值');
  const seg = dom.slice(i - 300, i + 120);
  assert(/parseFloat\(hole\.s\.top\)/.test(seg) && /isFinite/.test(seg), '未先把 hole.s.top 转数值');
});

t('tutPaint 取 tip 高度的兜底不再是 undefined→NaN', function () {
  assert(/const th = \(tip && tip\.offsetHeight\) \|\| 110;/.test(data), 'tutPaint 的 th 兜底写法不对');
});

/* 运行时：把 _below 故意传成 tutTrack 回写的 px 字符串，气泡仍应贴在洞下方 */
t('运行时：_below 为 px 字符串时，气泡 y 仍落在洞下方', function () {
  const storage = {};
  global.wx = {
    getSystemInfoSync: () => ({ windowWidth: 390, windowHeight: 844, pixelRatio: 2 }),
    getStorageSync: k => storage[k] || '',
    setStorageSync: (k, v) => { storage[k] = v; },
    removeStorageSync: k => { delete storage[k]; },
    createWebAudioContext: null,
    createImage: () => ({ set src(v) {}, set onload(f) {}, set onerror(f) {} }),
    vibrateShort: () => {},
    onTouchEnd: null,
    createCanvas: () => {
      const ctx = {
        measureText: t => ({ width: String(t).length * 7 }),
        fillRect() {}, fillText() {}, drawImage() {}, beginPath() {}, arcTo() {},
        closePath() {}, rect() {}, fill() {}, stroke() {}, moveTo() {}, scale() {},
        save() {}, restore() {}, clip() {},
        font: '', fillStyle: '', strokeStyle: '', lineWidth: 1, textBaseline: 'top'
      };
      return { width: 0, height: 0, getContext: () => ctx,
        createImage: () => ({ set src(v) {}, set onload(f) {}, set onerror(f) {} }),
        requestAnimationFrame: f => setTimeout(f, 0) };
    }
  };
  const adapter = require('../src/adapter');
  adapter.install();
  const UI = require('../src/ui');
  const eng = UI.createEngine(wx.createCanvas());

  const tip = UI.h('col', {
    abs: true, width: 320, padding: 14,
    _below: { top: '340px', h: '50px' }        /* 模拟 tutTrack 回写后的字符串 */
  }, [UI.h('text', { text: '这块牌子是你自己的快递驿站。', fontSize: 13 })]);
  const root2 = UI.h('col', { width: 390, height: 844 }, [tip]);
  eng.render({ bg: '#000', root: root2 });
  assert(Math.abs(tip._y - 404) < 1, 'tip._y=' + tip._y + '（应为 404）');
  assert(tip._y > 0, 'tip._y 掉到了 0');
});

console.log('\n通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
