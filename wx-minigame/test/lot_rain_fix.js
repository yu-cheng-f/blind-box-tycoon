/* 回归：
 * (1) 包裹雨弹窗关不掉 —— rainMask 未进 DEEP_SIG，rainFoot 换按钮后代变但根 key 不变，
 *     缓存命中旧树，新的「退出／拆开」按钮不进命中表。修法：DEEP_SIG 加 rainMask。
 * (2) 拍卖行拍品图乱 —— lotcell/lot-ico/lot-nm 等 class 无 CSS 映射，
 *     lot-ico 里的 base64 图落默认 img 样式被拉成整行宽横条，与名字叠。
 *     修法：dom.js 补这套映射 + renderAuction 把图 class 换 lot-illo(80×80 居中)。
 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
const fs = require('fs');
let ok = 0, bad = 0;
function t(name, fn) { try { fn(); console.log('OK   ' + name); ok++; } catch (e) { console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; } }
function assert(c, m) { if (!c) throw new Error(m || '断言失败'); }

const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const dom = fs.readFileSync(path.join(root, 'src/dom.js'), 'utf8');
const data = fs.readFileSync(path.join(root, 'src/game/data.js'), 'utf8');

t('包裹雨：rainMask 进 DEEP_SIG', function () {
  assert(/'rainMask'\s*:\s*1/.test(game), 'game.js DEEP_SIG 未含 rainMask');
});

t('包裹雨：rainQuit/rainClose 关闭链路存在', function () {
  assert(/function rainQuit\(\)\{\s*rainClose\(\)/.test(data), 'rainQuit 未调 rainClose');
  assert(/function rainClose\(\)\{[^\n]*classList\.add\('hide'\)/.test(data), 'rainClose 未 hide rainMask');
});

t('拍品卡片：lotcell 系列 class 有 CSS 映射', function () {
  ['lotcell', 'lot-ico', 'lot-nm', 'lot-tag', 'lot-est', 'lot-price'].forEach(function (c) {
    assert(new RegExp("'" + c + "'\\s*:").test(dom), 'dom.js 缺 .' + c + ' 映射');
  });
});

t('拍品卡片：lot-ico 图钉死 80×80 居中', function () {
  assert(/'lot-illo'\s*:\s*\{[^}]*width:\s*80[^}]*height:\s*80[^}]*align:\s*'center'/.test(dom), 'lot-illo 未定义 80×80 居中');
  assert(/tk === 'illo' \|\| tk === 'photo'\) \? 'lot-illo'/.test(data), 'renderAuction 未把拍品图换成 lot-illo');
});

t('拍品卡片：仍保留点卡片入场竞拍', function () {
  assert(/onclick="'\+\(lock \? '' : 'startAuction\(S\.offers\['\+i\+'\]\)'/.test(data) ||
         /startAuction\(S\.offers\[/.test(data), '拍品卡片 onclick 丢失');
});

console.log('\n通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
