/* 对比：九个场景里真实出现的 class × 网页版 CSS × CLASS_MAP
   输出三类：①有样式但没映射（最该补）②没映射也没样式（无关紧要）③已映射 */
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const DIR = __dirname;
const SCENES = ['hall', 'market', 'ach', 'courier', 'auction', 'museum', 'store', 'invest', 'me'];
const { CLASS_MAP } = require('/workspace/wx-minigame/src/dom.js');

const used = {};
for (const sc of SCENES) {
  execFileSync(process.execPath, [path.join(DIR, 'dump_scene.js')], { env: { ...process.env, TAB: sc }, stdio: 'pipe' });
  const L = JSON.parse(fs.readFileSync(path.join(DIR, 'layout.json'), 'utf8'));
  Object.entries(L.classes || {}).forEach(([k, v]) => { used[k] = (used[k] || 0) + v; });
}
const css = JSON.parse(fs.readFileSync('/tmp/demo_css.json', 'utf8'));
const missingWithCss = [], missingNoCss = [];
Object.entries(used).forEach(([k, n]) => {
  if (CLASS_MAP[k]) return;
  if (css[k]) missingWithCss.push([k, n, css[k]]);
  else missingNoCss.push([k, n]);
});
missingWithCss.sort((a, b) => b[1] - a[1]);
console.log(`场景用到的 class ${Object.keys(used).length} 个；有 CSS 却没映射 ${missingWithCss.length} 个；无样式也没映射 ${missingNoCss.length} 个\n`);
missingWithCss.forEach(([k, n, c]) => console.log(`${String(n).padStart(3)}  .${k}\n     ${c.slice(0, 150)}`));
console.log('\n无样式也无映射（可忽略）：', missingNoCss.map(x => x[0]).join(' '));
