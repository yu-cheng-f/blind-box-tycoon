/* 九个场景的几何体检：横向溢出 / 负坐标 / 文本截断 / 图片比例 / 真兄弟重叠
   用法：node audit_scene.js  */
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const DIR = __dirname;
const SCENES = ['hall', 'market', 'ach', 'courier', 'auction', 'museum', 'store', 'invest', 'me'];

function realSize(src) {
  try {
    const f = path.join('/workspace/wx-minigame', String(src).replace(/^\.?\//, ''));
    const b = fs.readFileSync(f);
    if (b[0] === 0x89 && b[1] === 0x50) return [b.readUInt32BE(16), b.readUInt32BE(20)];
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xFF) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC)
        return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + b.readUInt16BE(i + 2);
    }
  } catch (e) {}
  return null;
}
function tw(s, fs2) {
  let w = 0;
  for (const ch of String(s)) w += /[\u2000-\u9fff\uff00-\uffef]/.test(ch) ? fs2 : fs2 * 0.55;
  return w;
}

let total = 0;
for (const sc of SCENES) {
  execFileSync(process.execPath, [path.join(DIR, 'dump_scene.js')], { env: { ...process.env, TAB: sc }, stdio: 'pipe' });
  const L = JSON.parse(fs.readFileSync(path.join(DIR, 'layout.json'), 'utf8'));
  const W = L.W;
  const N = L.boot;
  const issues = [];
  const push = (k, msg) => issues.push(`[${k}] ${msg}`);

  N.forEach((n, i) => {
    const label = (n.text || n.title || n.t).toString().slice(0, 14);
    if (n.w > 0 && n.x < -1.5) push('负X', `x=${n.x.toFixed(1)} w=${n.w.toFixed(1)} t=${n.t} "${label}"`);
    if (n.w > 0 && n.x + n.w > W + 2) push('溢出右', `右缘${(n.x + n.w).toFixed(0)}>${W} t=${n.t} "${label}"`);
    /* 文本截断：单行文本（高度≈行高）且估算宽度明显超过容器内宽 */
    if (n.text && n.fontSize && n.h > 0 && n.h <= n.fontSize * 1.9 && !n.lines) {
      const avail = n.w - (n.padX || 0) * 2;
      const need = tw(n.text, n.fontSize);
      if (avail > 10 && need > avail * 1.08)
        push('文字截断', `需${need.toFixed(0)}>${avail.toFixed(0)} fs=${n.fontSize} "${n.text.slice(0, 18)}"`);
    }
    if ((n.t === 'img' || n.t === 'banner') && n.src && n.h > 4) {
      const rs = realSize(n.src);
      if (rs && rs[0] > 0) {
        const r1 = n.w / n.h, r2 = rs[0] / rs[1];
        if (r1 > 0 && (r1 / r2 > 1.4 || r2 / r1 > 1.4))
          push('比例失真', `${n.w.toFixed(0)}x${n.h.toFixed(0)}(r${r1.toFixed(2)}) vs 原图${rs[0]}x${rs[1]} ${n.src.split('/').pop()}`);
      }
    }
    /* 零高容器里塞了子节点 = 塌方 */
    if ((n.t === 'col' || n.t === 'row' || n.t === 'grid') && n.h !== undefined) {
      const kids = N.filter(k => k.p === i);
      if (kids.length && n.h < 4) push('零高容器', `t=${n.t} h=${n.h} 子${kids.length}`);
    }
  });

  /* 真兄弟重叠：同一父节点下的两个子节点面积重叠 > 55% */
  const byParent = new Map();
  N.forEach((n, i) => { if (n.p >= 0) { if (!byParent.has(n.p)) byParent.set(n.p, []); byParent.get(n.p).push(n); } });
  byParent.forEach(list => {
    for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
      const p = list[a], q = list[b];
      if (!p.w || !q.w || !p.h || !q.h) continue;
      const ox = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x);
      const oy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
      if (ox > 4 && oy > 4) {
        const area = ox * oy, small = Math.min(p.w * p.h, q.w * q.h);
        if (area / small > 0.55) push('兄弟重叠', `"${(p.text || p.t).toString().slice(0, 8)}" × "${(q.text || q.t).toString().slice(0, 8)}" ${(area / small * 100).toFixed(0)}%`);
      }
    }
  });

  const uniq = [...new Set(issues)];
  total += uniq.length;
  console.log(`\n### ${sc}  节点${N.length} —— ${uniq.length} 项`);
  uniq.slice(0, 10).forEach(s => console.log('  ' + s));
  if (uniq.length > 10) console.log(`  … 另 ${uniq.length - 10} 项`);
}
console.log(`\n合计可疑 ${total} 项`);
