/* ============================================================
 * V5.01 包裹雨动画覆盖层：H5 CSS 下落动画的 Canvas 版
 * 逻辑层 spawnRainBox() 检测到 window.__rainAPI 就走这里：
 *   spawn()   从顶部落下一个包裹（速度/落点随机，对应 H5 的 3.2~4.6s 落差）
 *   touch()   命中未接住的包裹 → 标记接住 + onCatch 回调（计数/音效由逻辑层做）
 *   done()    场上没有包裹也没有飘字 → rainGo 的监测器据此提前结算
 * 包裹外观复刻 H5 内联 SVG：棕箱 + 浅盖 + 打包带
 * ============================================================ */
'use strict';

function create(engine, hooks) {
  const ctx = engine.ctx, W = engine.W, H = engine.H;
  const SIZE = 76;                     /* 与 H5 .rain-box 同尺寸 */
  const K = SIZE / 100;                /* SVG 100 坐标系 → 像素 */
  let boxes = [], floats = [];

  function active() { return !!(hooks.isActive && hooks.isActive()); }

  function spawn() {
    if (!active()) return;
    const dur = 3.2 + Math.random() * 1.4;          /* 对应 H5 animationDuration 随机段 */
    boxes.push({
      x: (0.04 + Math.random() * 0.70) * (W - SIZE),  /* H5: left 4%~74% */
      y: -SIZE - 6,
      vy: (H + 180) / dur,
      caught: 0, t: 0
    });
  }

  function tick(dtMs) {
    const dt = dtMs / 1000;
    if (!active()) { boxes = []; floats = []; return; }   /* 雨停/结算 → 清场 */
    for (let i = boxes.length - 1; i >= 0; i--) {
      const b = boxes[i];
      if (b.caught) {
        b.t += dt;
        if (b.t >= 0.18) boxes.splice(i, 1);            /* got 动画 0.18s 后消失 */
      } else {
        b.y += b.vy * dt;
        if (b.y > H + 120) boxes.splice(i, 1);          /* 落出屏幕 */
      }
    }
    for (let i = floats.length - 1; i >= 0; i--) {
      floats[i].t += dt;
      if (floats[i].t >= 0.6) floats.splice(i, 1);
    }
  }

  function drawBox(b) {
    const rot = -0.10 + Math.min(1, Math.max(0, (b.y + SIZE) / (H + 180))) * 0.24;
    /* H5: rotate(-6deg) → rotate(8deg) 随下落渐转 */
    let scale = 1, alpha = 1;
    if (b.caught) { const k = b.t / 0.18; scale = 1 + k * 0.7; alpha = 1 - k; }
    ctx.save();
    ctx.translate(b.x + SIZE / 2, b.y + SIZE / 2);
    ctx.rotate(rot); ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 3 * K; ctx.strokeStyle = '#2e2519';
    ctx.fillStyle = '#8a6543'; rect(20, 32, 60, 42, 4);
    ctx.fillStyle = '#a67c52'; rect(15, 22, 70, 13, 3);
    ctx.fillStyle = '#5a4426'; ctx.fillRect(46 * K, 22 * K, 8 * K, 52 * K);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  function rect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x * K + r * K, y * K);
    ctx.arcTo((x + w) * K, y * K, (x + w) * K, (y + h) * K, r * K);
    ctx.arcTo((x + w) * K, (y + h) * K, x * K, (y + h) * K, r * K);
    ctx.arcTo(x * K, (y + h) * K, x * K, y * K, r * K);
    ctx.arcTo(x * K, y * K, (x + w) * K, y * K, r * K);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  function draw() {
    for (const b of boxes) drawBox(b);
    for (const f of floats) {
      const k = f.t / 0.6;
      ctx.globalAlpha = 1 - k;
      ctx.font = 'bold 18px sans-serif';
      ctx.fillStyle = '#e6e1d6'; ctx.textBaseline = 'bottom'; ctx.textAlign = 'center';
      ctx.fillText('+1', f.x, f.y - 42 * k);
      ctx.globalAlpha = 1; ctx.textAlign = 'left';
    }
  }

  function touch(x, y) {
    if (!active()) return false;
    for (const b of boxes) {
      if (b.caught) continue;
      if (Math.abs(x - (b.x + SIZE / 2)) <= SIZE / 2 + 10 &&
          Math.abs(y - (b.y + SIZE / 2)) <= SIZE / 2 + 10) {
        b.caught = 1; b.t = 0;
        floats.push({ x: b.x + SIZE / 2, y: b.y, t: 0 });
        hooks.onCatch && hooks.onCatch();
        return true;
      }
    }
    return false;
  }

  /* 只看箱子是否落完：+1 飘字是纯视觉残留，旧实现等它 0.6s 飘完才肯结算，雨停后还要多卡半秒 */
  function done() { return boxes.length === 0; }

  return { spawn: spawn, tick: tick, draw: draw, touch: touch, done: done, active: active,
           count: function () { return boxes.length; } };
}

module.exports = { create: create };
