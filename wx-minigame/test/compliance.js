/* 微信小游戏平台合规检查（可回归）
   目的：把「审核/备案会查、但代码能静默通过」的项钉死。
   覆盖 4 类：
     A 平台 API 合规（小游戏无页面栈/无支付登录诱导）
     B 内容合规（健康游戏忠告、适龄提示、敏感词）
     C 工程配置（game.json 字段、分包白名单、主包体积）
     D 运行时渲染（开屏真的画出了忠告）
*/
'use strict';
const path = require('path');
const fs = require('fs');
const root = path.join(__dirname, '..');

let ok = 0, bad = 0;
function t(name, fn) {
  try { fn(); console.log('OK   ' + name); ok++; }
  catch (e) { console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; }
}
function assert(c, m) { if (!c) throw new Error(m || '断言失败'); }

/* 递归读源码（排除 test/assets-src/node_modules） */
function walk(dir, out) {
  for (const f of fs.readdirSync(dir)) {
    if (f === 'test' || f === 'assets-src' || f === 'node_modules' || f === '.git') continue;
    const p = path.join(dir, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (/\.js$/.test(f)) out.push(p);
  }
  return out;
}
const srcFiles = walk(root, []).filter(p => !/src\/game\/data\.js$/.test(p));
const dataSrc = fs.readFileSync(path.join(root, 'src/game/data.js'), 'utf8');
const allSrc = srcFiles.map(p => fs.readFileSync(p, 'utf8')).join('\n') + '\n' + dataSrc;
/* 去掉整块注释，避免注释里的词误报 */
const codeOnly = allSrc
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|\n)\s*\/\/[^\n]*/g, '$1');

/* ---------------- A. 平台 API ---------------- */
t('A1 未使用页面栈 API（小游戏不支持 navigateTo/switchTab 等）', function () {
  const badApi = ['wx.navigateTo', 'wx.redirectTo', 'wx.reLaunch', 'wx.navigateBack', 'wx.switchTab', 'getCurrentPages', 'Page('];
  const hit = badApi.filter(a => codeOnly.indexOf(a) >= 0);
  assert(hit.length === 0, '发现页面栈 API：' + hit.join(', '));
});

t('A2 无支付/用户信息接口；微信登录可选且有游客兜底', function () {
  /* wx.login 只换 code 做身份，不弹授权框、不拿头像昵称，不属需资质接口；
     但登录绝不能成为唯一入口——游客必须能直接进，否则违反"不得强制登录" */
  const badApi = ['requestPayment', 'getUserInfo', 'getUserProfile', 'wx.authorize'];
  const hit = badApi.filter(a => codeOnly.indexOf(a) >= 0);
  assert(hit.length === 0, '发现需资质/授权的 API：' + hit.join(', '));
  assert(codeOnly.indexOf('wx.login(') >= 0, '缺少微信快捷登录能力');
  assert(codeOnly.indexOf('function guestGo') >= 0 && dataSrc.indexOf('游客') >= 0,
    '登录必须可跳过（缺游客入口）');
});

t('A3 无强制分享链路（分享不得作为继续游戏的条件）', function () {
  assert(codeOnly.indexOf('onShareAppMessage') < 0 && codeOnly.indexOf('shareAppMessage') < 0,
    '存在分享回调，需人工确认未强制');
});

t('A4 无动态执行（eval / new Function，真机禁用）', function () {
  const re = /\beval\s*\(|new\s+Function\s*\(/;
  assert(!re.test(codeOnly), '仍存在 eval/new Function');
});

/* ---------------- B. 内容合规 ---------------- */
t('B1 健康游戏忠告 48 字完整存在', function () {
  const law = '抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。';
  assert(dataSrc.indexOf(law) >= 0, '缺少健康游戏忠告原文');
});

t('B2 适龄提示存在', function () {
  assert(dataSrc.indexOf('适龄提示') >= 0 && dataSrc.indexOf('8') >= 0, '缺少适龄提示');
});

t('B3 无封建迷信/赌博类界面文案', function () {
  const words = ['开运签', '赌徒', '镇宅', '蹚', '转运符', '开光', '算命'];
  const hit = words.filter(w => dataSrc.indexOf(w) >= 0);
  assert(hit.length === 0, '命中敏感文案：' + hit.join(', '));
});

t('B4 概率公示存在且声明不涉及真实货币', function () {
  assert(/function showProbability/.test(dataSrc), '缺少概率公示入口');
  assert(dataSrc.indexOf('不涉及真实货币') >= 0, '概率公示未声明虚拟货币');
});

/* B5 原为「界面禁止 ¥」。产品侧明确要求货币恢复 ¥ 前缀（与原网页版一致），
   故降级为风险提示而非失败项：¥ 与人民币同形，审核若提出「虚拟币与人民币混淆」，
   把 data.js 的 money()/money2() 前缀换回「文」即可整体回退（只此两处 + 少量文案）。 */
t('B5 货币符号已声明为虚拟货币（¥ 属已知审核风险，不阻断）', function () {
  if (dataSrc.indexOf('¥') >= 0) {
    console.log('WARN B5 界面使用 ¥ 作货币前缀：审核可能要求整改为「文/两/铜板」，回退点见开发文档');
  }
  assert(dataSrc.indexOf('不涉及真实货币') >= 0, '缺少「不涉及真实货币」声明');
  assert(dataSrc.indexOf('人民币') < 0 || dataSrc.indexOf('不涉及真实货币') >= 0, '含人民币字样需为免责声明');
});

/* ---------------- C. 工程配置 ---------------- */
const gj = JSON.parse(fs.readFileSync(path.join(root, 'game.json'), 'utf8'));
t('C1 game.json 必填字段齐全', function () {
  assert(gj.deviceOrientation === 'portrait', 'deviceOrientation 应为 portrait');
  assert(gj.openDataContext, '缺少 openDataContext');
  assert(Array.isArray(gj.subpackages) && gj.subpackages.length > 0, '缺少 subpackages');
});

t('C2 分包内文件后缀全部在平台白名单', function () {
  const allow = /\.(png|jpg|jpeg|gif|svg|js|json)$/i;
  const dir = path.join(root, 'pkg-img');
  const bads = fs.readdirSync(dir).filter(f => !allow.test(f));
  assert(bads.length === 0, '分包内非法后缀：' + bads.join(', '));
});

t('C3 主包体积 < 4MB（平台硬限制）', function () {
  let total = 0;
  function size(d) {
    for (const f of fs.readdirSync(d)) {
      if (f === 'test' || f === 'assets-src' || f === 'node_modules' || f === 'pkg-img' || f === '.git' || f === '.shots' || f === 'tools') continue;
      const p = path.join(d, f), st = fs.statSync(p);
      if (st.isDirectory()) size(p); else total += st.size;
    }
  }
  size(root);
  const mb = total / 1024 / 1024;
  assert(mb < 4, '主包 ' + mb.toFixed(2) + 'MB 超过 4MB');
  console.log('     主包体积 ' + mb.toFixed(2) + 'MB / 4MB');
});

/* ---------------- D. 运行时渲染 ---------------- */
t('D1 开屏实际渲染出忠告与适龄提示', function () {
  /* 独立子进程跑，避免污染当前 require 缓存 */
  const { execFileSync } = require('child_process');
  const script = path.join(__dirname, '_compliance_boot_probe.js');
  const out = execFileSync(process.execPath, [script], { encoding: 'utf8' });
  assert(out.indexOf('LAW_OK') >= 0, '开屏未渲染忠告：' + out.slice(0, 200));
});

console.log('\n通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
