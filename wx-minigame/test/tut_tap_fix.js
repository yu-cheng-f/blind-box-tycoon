/* 回归：新手指引「挖洞高亮」框住目标后点不动。
 * 根因：dom.js toNode 收尾要求 el._onclick && kids.length>0 才注册 onTap，
 *       而引导高亮层 .tut-tap 是空 div（onclick=tutClick，零子节点），
 *       onTap 不注册 → 不进命中表 → 点高亮框毫无反应，引导永久卡住。
 * 修法：空 div 带 onclick 也注册 onTap（尺寸由 inline width/height 给出）。
 */
'use strict';
const path=require('path');const root=path.join(__dirname,'..');const fs=require('fs');
let ok=0,bad=0;
function t(n,f){try{f();console.log('OK   '+n);ok++;}catch(e){console.log('FAIL '+n+' :: '+(e&&e.message));bad++;}}
function assert(c,m){if(!c)throw new Error(m||'断言失败');}
const dom=fs.readFileSync(path.join(root,'src/dom.js'),'utf8');

t('空 div 带 onclick 也注册 onTap（去掉 kids.length 条件）',function(){
  // 收尾处：onclick 注册不再依赖 kids.length
  assert(/if \(el\._onclick\) cn\.s\.onTap = function \(\) \{ tapEl\(el\); \};/.test(dom),'toNode 收尾仍要求 kids.length');
});
t('引导高亮层 .tut-tap 仍保留 onclick=tutClick',function(){
  const data=fs.readFileSync(path.join(root,'src/game/data.js'),'utf8');
  assert(/class="tut-tap"[^>]*onclick="tutClick\(\)"/.test(data),'tut-tap onclick 丢失');
});
t('tutClick 仍导出到全局',function(){
  const data=fs.readFileSync(path.join(root,'src/game/data.js'),'utf8');
  assert(/d\.tutClick=tutClick/.test(data),'tutClick 未导出');
});
/* 附加回归：选择地图弹层一片空白。
 * 根因：网页版 .lmap 百分比长卷那套 class（.lmap/.lmap-inner/.lmap-bg/.stn*）在 Canvas 版
 *       没有 CSS 映射，且引擎弹层只支持纵向滚动、不支持横向长卷 → 整块塌成空白。
 * 修法：mapCardsHtml 改用映射齐全的 .map-card 纵向卡片列表，整卡 onclick=stnTap。 */
(function(){
  const data=fs.readFileSync(path.join(root,'src/game/data.js'),'utf8');
  t('地图弹层改用纵向 map-card 列表',function(){
    assert(/function mapCardsHtml\(\)/.test(data),'mapCardsHtml 丢失');
    const seg=data.slice(data.indexOf('function mapCardsHtml()'),data.indexOf('function mapCondItems'));
    assert(/class="map-card"[^>]*onclick="stnTap/.test(seg),'站点卡没有用 map-card+stnTap');
    var code=seg.replace(/\/\*[\s\S]*?\*\//g,'');
    assert(code.indexOf('lmap-inner')<0,'仍在用无映射的 lmap-inner 长卷');
  });
  t('地图站点卡带站点插图（纵向流式，不再用 lmap 横卷）',function(){
    const seg2=data.slice(data.indexOf('function mapCardsHtml()'),data.indexOf('function mapCondItems'));
    assert(/<img class="map-pic"[^>]*src="' \+ MAP_ART\.stn\[k\]\.img/.test(seg2),'站点卡没有挂 MAP_ART 图片');
    assert(/class="map-row"/.test(seg2),'站名行缺失');
  });
  t('地图卡片样式映射齐全（map-pic 固定宽高 + cover 裁切）',function(){
    const dom2=fs.readFileSync(path.join(root,'src/dom.js'),'utf8');
    assert(/'map-pic':\s*\{[^}]*width:\s*'100%'[^}]*height:\s*\d+[^}]*fit:\s*'cover'/.test(dom2),'map-pic 未固定尺寸/未 cover');
    assert(/'map-card':\{ dir: 'column'/.test(dom2),'map-card 仍是横排小卡');
    assert(/'stn-hero':\{/.test(dom2),'站点详情主图 stn-hero 无样式映射');
  });
  t('img 绘制支持 fit:cover 居中裁切',function(){
    const ui=fs.readFileSync(path.join(root,'src/ui.js'),'utf8');
    assert(/s\.fit === 'cover'/.test(ui),'ui.js img 分支未处理 cover');
  });
})();

console.log('\n通过 '+ok+'，失败 '+bad);
process.exit(bad?1:0);


