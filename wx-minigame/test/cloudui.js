/* cloudui.js 测试：浮标/面板/按钮命中/网络失败不炸 */
let PASS = 0, FAIL = 0;
function ck(name, cond, detail) {
  if (cond) { PASS++; console.log('  ✓ ' + name); }
  else { FAIL++; console.log('  ✗ ' + name + '  ' + (detail || '')); }
}
const W = 390, H = 780;
const noopCtx = new Proxy({ measureText: t => ({ width: String(t).length * 12 }) }, {
  get(t, k) { return k in t ? t[k] : function () {}; },
  set(t, k, v) { t[k] = v; return true; }
});
const engine = { ctx: noopCtx, W: W, H: H };

/* mock Cloud（只测 UI 层，网络逻辑在 cloud.js 测过） */
let mode = 'ok';
const Cloud = {
  state: { host: 'http://127.0.0.1:8000', online: false, user: null, token: null },
  health(cb) { cb(mode === 'fail' ? { type: 'network', msg: '网络不可用' } : null, { ok: true }); },
  push(slot, snap, rev, cb) { cb(mode === 'fail' ? { type: 'network' } : null, { revision: rev }); },
  pull(slot, cb) { cb(null, mode === 'empty' ? null : { day: 12 }); },
  logout() { this.state.token = null; this.state.user = null; }
};
const CloudUI = require('../src/cloudui');
const ui = CloudUI.createCloudUI(engine, Cloud, {
  navH: 58,
  getSlot: () => 1,
  getRev: () => 1,
  getSnapshot: () => ({ day: 12, money: 100 })
});

console.log('=== 浮标与面板 ===');
ui.render(16, false);
const fab = ui.debug().fab;
ck('浮标在右下、避开导航', fab.x > W / 2 && fab.y > H / 2 && fab.y + fab.h < H - 58, fab);
ck('初始面板关闭', !ui.debug().open);
ck('点浮标打开面板', ui.onTouch(fab.x + 20, fab.y + 20) === true && ui.debug().open);
ui.render(16, false);
ck('浮标隐藏时面板仍绘制（open 优先）', ui.debug().open);

console.log('=== 面板内点击消费 ===');
ck('点面板外关闭', ui.onTouch(1, 1) === true && !ui.debug().open);
ui.onTouch(fab.x + 20, fab.y + 20);
ck('点卡片内部被消费且面板不关', (function () {
  const c = ui.debug().card;
  return ui.onTouch(c.x + c.w / 2, c.y + 60) === true && ui.debug().open;
})());

console.log('=== 按钮行为 ===');
function tapBtn(id) {
  ui.render(16, false);
  const b = ui.debug().btns.find(x => x.id === id);
  if (!b) return false;
  return ui.onTouch(b.r.x + b.r.w / 2, b.r.y + b.r.h / 2);
}
ck('未登录点上传给提示不炸', (function () {
  tapBtn('sync');
  return ui.debug().info.indexOf('登录') >= 0;
})(), ui.debug().info);

console.log('=== 网络失败降级 ===');
mode = 'fail';
Cloud.state.token = 'fake';
tapBtn('probe');
ck('探测失败只改状态文字，不抛异常', ui.debug().status.indexOf('离线') >= 0, ui.debug().status);
ck('面板仍可继续渲染', (function () { ui.render(16, false); return true; })());

console.log(`\n${PASS} passed, ${FAIL} failed`);
process.exit(FAIL ? 1 : 0);
