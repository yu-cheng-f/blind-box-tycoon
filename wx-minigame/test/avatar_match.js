'use strict';
/* 头像匹配回归（V7.6）：头像必须与园区全身立绘是"同一个人"，逐档对应。
   历史 bug：男头像用 av1-6 水墨成人肖像，跟 Q 版立绘画风/人物全不同；
   女头像三档全是 av5 同一张。此测试把映射关系钉死，防止再退化。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

let ok = 0, bad = 0;
function t(name, fn) {
  try { fn(); console.log('OK   ' + name); ok++; }
  catch (e) { console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; }
}
function assert(c, m) { if (!c) throw new Error(m || '断言失败'); }

const src = fs.readFileSync(path.join(root, 'src/game/data.js'), 'utf8');
function arrOf(marker, re) {
  const m = marker.exec(src);
  assert(m, '找不到映射定义');
  const out = [];
  let x; while ((x = re.exec(m[1]))) out.push(x[1]);
  return out;
}
const M  = arrOf(/const AVATARS\s*=\s*\{[\s\S]*?\bm:\s*\[([^\]]*)\]/,      /"(ava\d+)"/g);
const F  = arrOf(/const AVATARS\s*=\s*\{[\s\S]*?\bf:\s*\[([^\]]*)\]/,      /"(avaf\d+)"/g);
const CH = arrOf(/const CHARS\s*=\s*\[([^\]]*)\]/,                          /"(pkg-img\/char\d+\.png)"/g);
const CHF= arrOf(/const CHARS_F\s*=\s*\[([^\]]*)\]/,                         /"(pkg-img\/charf\d+\.png)"/g);

t('男女各三档头像、立绘数量正确', function () {
  assert(M.length === 3 && F.length === 3, '头像档位数异常');
  assert(CH.length === 3 && CHF.length === 3, '立绘档位数异常');
});

t('六张头像互不重复（女三档全同的 bug 不可回归）', function () {
  assert(new Set(M.concat(F)).size === 6, '存在重复头像');
});

t('男档头像与立绘逐档同源', function () {
  for (let i = 0; i < 3; i++) {
    const expect = 'pkg-img/' + M[i].replace('ava', 'char') + '.png';
    assert(expect === CH[i], '男档 ' + i + '：' + M[i] + ' 应对应 ' + CH[i] + '，实际 ' + expect);
  }
});

t('女档头像与立绘逐档同源', function () {
  for (let i = 0; i < 3; i++) {
    const expect = 'pkg-img/' + F[i].replace('avaf', 'charf') + '.png';
    assert(expect === CHF[i], '女档 ' + i + '：' + F[i] + ' 应对应 ' + CHF[i] + '，实际 ' + expect);
  }
});

t('六张头像文件都在分包里真实存在', function () {
  const dir = path.join(root, 'pkg-img');
  M.concat(F).forEach(function (k) {
    assert(fs.existsSync(path.join(dir, k + '.png')), '缺少 ' + k + '.png');
  });
});

t('IMG 表登记了六个新头像 key', function () {
  M.concat(F).forEach(function (k) {
    assert(src.indexOf('"' + k + '":') >= 0, 'IMG 表缺 ' + k);
  });
});

t('adapter 的 PNG_SET 注册了新头像（否则被当 jpg 解析）', function () {
  const a = fs.readFileSync(path.join(root, 'src/adapter.js'), 'utf8');
  M.concat(F).forEach(function (k) {
    assert(new RegExp('\\b' + k + ':\\s*1').test(a), 'PNG_SET 缺 ' + k);
  });
});

t('死字段 S.av 已清除（头像完全由 gender+outfit 决定）', function () {
  assert(!/S\.av\b/.test(src), '仍有 S.av 引用');
  assert(!/av:\s*0,\s*outfit/.test(src), 'freshState 仍带 av:0');
});

console.log('---');
console.log('通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
