/* 全界面图片映射测试：验证逻辑层所有 CDN 占位符都能解析到 pkg-img 分包里真实存在的文件 */
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

let ok = 0, bad = 0;
function t(name, fn){ try { fn(); console.log('OK   ' + name); ok++; } catch(e){ console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; } }
function assert(cond, msg){ if (!cond) throw new Error(msg || '断言失败'); }

/* 模拟 resolveImgSrc（adapter 的纯函数逻辑，不依赖 wx） */
const PNG_SET = { av1:1,av2:1,av3:1,av4:1,av5:1,av6:1,ava1:1,ava2:1,ava3:1,avaf1:1,avaf2:1,avaf3:1,
  img00:1,img01:1,img02:1,img03:1,img48:1,img49:1,img50:1,
  img51:1,img52:1,img53:1,img77:1,img78:1,img79:1,
  img80:1,img81:1,img82:1 };
const CDN_PREFIX = 'https://YOUR_CDN_DOMAIN/bbt/';
function resolveImgSrc(url){
  if (typeof url !== 'string' || url.indexOf(CDN_PREFIX) !== 0) return url;
  const name = url.slice(CDN_PREFIX.length).replace(/\.[a-z]+$/i, '');
  return 'pkg-img/' + name + (PNG_SET[name] ? '.png' : '.jpg');
}

/* 从逻辑层源码提取所有 CDN 引用名 */
const names = new Set();
for (const f of fs.readdirSync(path.join(root, 'src/game')).filter(f=>f.endsWith('.js'))) {
  const s = fs.readFileSync(path.join(root, 'src/game', f), 'utf8');
  const re = new RegExp(CDN_PREFIX.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '([\\w]+)\\.[a-z]+', 'g');
  let m;
  while ((m = re.exec(s))) names.add(m[1]);
}
const pkgDir = path.join(root, 'pkg-img');
const actual = new Set(fs.readdirSync(pkgDir));

t('收集到 CDN 图片引用', function(){
  assert(names.size > 50, '收集数量异常: ' + names.size);
});

let missing = [];
for (const n of names) {
  const mapped = resolveImgSrc(CDN_PREFIX + n + '.png').replace('pkg-img/', '');
  if (!actual.has(mapped)) missing.push(n + ' → ' + mapped);
}
t('所有 CDN 引用都能映射到分包真实文件', function(){
  assert(missing.length === 0, '缺失 ' + missing.length + ' 个: ' + missing.slice(0,8).join(', '));
});

/* base64 内联图标：提取并验证格式 */
let webpCount = 0, badB64 = 0;
for (const f of fs.readdirSync(path.join(root, 'src/game')).filter(f=>f.endsWith('.js'))) {
  const s = fs.readFileSync(path.join(root, 'src/game', f), 'utf8');
  const re = /data:image\/(\w+);base64,([A-Za-z0-9+/=]+)/g;
  let m;
  while ((m = re.exec(s))) {
    webpCount++;
    if (m[2].length < 40) badB64++;
  }
}
t('内联 base64 图片格式正确（' + webpCount + ' 张）', function(){
  assert(webpCount > 0, '未找到内联图片');
  assert(badB64 === 0, badB64 + ' 张 base64 内容过短');
});

/* webp 兼容性：小游戏 canvas 对 webp 支持因平台而异，检查是否有 jpeg 兜底图标 */
t('webp 内联图标非唯一（存在 jpeg 兜底）', function(){
  const all = require('fs').readFileSync(path.join(root,'src/game/data.js'),'utf8');
  assert(/data:image\/jpeg;base64/.test(all), '缺少 jpeg 兜底图标');
});

/* 换装立绘按高宽比显示：只写 height 的 img 不能被默认 width:340 覆盖 */
t('只给 height 的 img 保持 width 为空（走真实宽高比）', function(){
  const dom = fs.readFileSync(path.join(root, 'src/dom.js'), 'utf8');
  assert(/node\.s\.width == null && node\.s\.height == null\) node\.s\.width = 340/.test(dom),
    'img 节点仍在只给 height 时强塞 width:340');
  const data = fs.readFileSync(path.join(root, 'src/game/data.js'), 'utf8');
  assert(/<img src="' \+ chars\[i\] \+ '" style="height:78px/.test(data),
    '换装立绘不再用 height 定高');
  const ui = fs.readFileSync(path.join(root, 'src/ui.js'), 'utf8');
  assert(/n\.t === 'img' && s\.width == null && s\.height != null/.test(ui),
    'ui.js 缺少按高反推宽的布局分支');
});

console.log('---');
console.log('通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
