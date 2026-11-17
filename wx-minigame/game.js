/* ============================================================
 * 游戏入口：跑通「画布 → UI 引擎 → 触摸 → 场景」这一条链
 * 现在挂的是演示场景（标题 + 三个按钮 + 弹层），验证管线可用。
 * 逻辑层（src/game/）由 tools/extract.py 从 H5 抽出后接入。
 * ============================================================ */
'use strict';

require('./src/adapter').install();
const UI = require('./src/ui');
const boot = require('./src/boot');

const canvas = wx.createCanvas();
const engine = UI.createEngine(canvas);

/* 触摸：小游戏给的是物理像素？——不是，触点就是逻辑坐标，直接用 */
wx.onTouchEnd(function (e) {
  const t = e.changedTouches[0];
  engine.onTouch(t.clientX, t.clientY);
});

function frame() {
  const scene = boot.scene(engine);
  engine.render(scene);
  canvas.requestAnimationFrame(frame);
}
frame();
