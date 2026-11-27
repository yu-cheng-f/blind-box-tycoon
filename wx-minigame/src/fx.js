/* ============================================================
 * V5.01 庆祝粒子覆盖层：H5 celebrate() 的 Canvas 版
 * 逻辑层 celebrate() 检测到 window.__fxBurst 就走这里；
 * 粒子参数与 H5 版一致（90 颗、五种色、抛物线 + 自旋、80 帧淡出）
 * ============================================================ */
'use strict';

function create(engine) {
  const ctx = engine.ctx, W = engine.W, H = engine.H;
  const COLS = ['#d8b45c', '#e6e1d6', '#fff3d0', '#c8452c', '#9fd8c8'];
  const LIFE_F = 80;                 /* 总寿命（帧，60fps 基准 ≈ 1.33s） */
  let ps = [], elapsed = 0;

  function burst() {
    ps = [];
    for (let i = 0; i < 90; i++) ps.push({
      x: W / 2 + (Math.random() - 0.5) * 140, y: H * 0.4,
      vx: (Math.random() - 0.5) * 10, vy: -Math.random() * 11 - 3,
      s: 3 + Math.random() * 5, r: Math.random() * 6, c: COLS[i % COLS.length]
    });
    elapsed = 0;
  }

  function tick(dtMs) {
    if (!ps.length) return;
    elapsed += dtMs;
    if (elapsed * 0.06 > LIFE_F) ps = [];   /* 播完了整段清空 */
  }

  function draw() {
    if (!ps.length) return;
    const f = elapsed * 0.06;              /* 换算成 60fps 帧 */
    const alpha = Math.max(0, 1 - f / LIFE_F);
    if (alpha <= 0) { ps = []; return; }
    for (const p of ps) {
      p.vy += 0.36; p.x += p.vx; p.y += p.vy; p.r += 0.12;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.globalAlpha = alpha; ctx.fillStyle = p.c;
      ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 1.7); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  return { burst: burst, tick: tick, draw: draw, active: function () { return ps.length > 0; } };
}

module.exports = { create: create };
