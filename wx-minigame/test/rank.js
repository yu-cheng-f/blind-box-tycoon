/* rank.js —— 好友身家榜单元测试
 * 覆盖：上报节流 / BEST 基线 / 红点 / 面板开合 / 触摸消费 / 开放数据域降级 / shape 排序
 * 通过标准：node test/rank.js 全绿
 */
'use strict';

let P = 0, F = 0;
function ck(name, cond, extra) {
  if (cond) { P++; console.log('OK  ', name); }
  else { F++; console.log('FAIL', name, extra != null ? String(extra).slice(0, 200) : ''); }
}

/* ---------- 环境 mock ---------- */
const store = {};
globalThis.localStorage = {
  getItem(k) { return k in store ? store[k] : null; },
  setItem(k, v) { store[k] = String(v); },
  removeItem(k) { delete store[k]; }
};

const posted = [];
const pushes = [];
let odcMode = 'ok';                       /* ok | throw | none */
/* 真机调试（新基础库）下共享画布宽高只读：赋值会抛
   "Cannot assign to read only canvas."，这里用同样会抛的 setter 复现。
   尺寸给屏幕物理像素（750x1334），开放数据域应读取后 setTransform 适配。 */
const sharedCanvas = {};
Object.defineProperty(sharedCanvas, 'width', {
  get() { return 750; }, set() { throw new Error('Cannot assign to read only canvas.'); }, configurable: true
});
Object.defineProperty(sharedCanvas, 'height', {
  get() { return 1334; }, set() { throw new Error('Cannot assign to read only canvas.'); }, configurable: true
});
let lastTransform = null;

function makeCtx(rec) {
  const base = {
    measureText: t => ({ width: String(t).length * 13 }),
    setTransform() { lastTransform = Array.prototype.slice.call(arguments); }
  };
  return new Proxy(base, {
    get(t, k) {
      if (k in t) return t[k];
      return function () { if (rec) rec.push(String(k)); };
    },
    set(t, k, v) { t[k] = v; return true; }
  });
}
const ctxCalls = [];
let msgHandler = null;
let friendMode = 'ok';
let friendRows = [];

globalThis.wx = {
  getOpenDataContext() {
    if (odcMode === 'throw') throw new Error('open data context unavailable');
    if (odcMode === 'none') return null;
    return { canvas: sharedCanvas, postMessage(m) { posted.push(m); } };
  },
  setUserCloudStorage(o) { pushes.push(o); if (o && o.success) o.success(); },
  getSharedCanvas() { return sharedCanvas; },
  getContext() { return makeCtx(ctxCalls); },
  createImage() { return { set src(v) { }, onload: null, onerror: null }; },
  onMessage(fn) { msgHandler = fn; },
  getFriendCloudStorage(o) {
    if (friendMode === 'fail') { o.fail && o.fail({ errMsg: 'getFriendCloudStorage:fail auth deny' }); return; }
    o.success && o.success({ data: friendRows });
  }
};
sharedCanvas.getContext = () => makeCtx(ctxCalls);

const engine = { ctx: makeCtx(ctxCalls), W: 412, H: 915 };

/* ---------- 可调时钟 ---------- */
let fakeNow = 1700000000000;
const realNow = Date.now;
Date.now = () => fakeNow;

const { createRank } = require('../src/rank');

/* ---------- 单实例装配 ---------- */
let score = 100000, day = 10;
function mk() {
  return createRank(engine, {
    dpr: 2, navH: 58,
    getScore: () => score,
    getDay: () => day
  });
}

/* ================= 1. 首次上报建基线 ================= */
let R = mk();
R.render(2000, false);
ck('首次 render 触发上报', pushes.length === 1, pushes.length);
ck('BEST 已落本地', Number(store['bbt.rank.best']) === 100000, store['bbt.rank.best']);

const kv0 = pushes[0].KVDataList;
ck('KV 含 nw / day 两个 key', kv0.length === 2 && kv0[0].key === 'nw' && kv0[1].key === 'day', JSON.stringify(kv0));
let parsed = null;
try { parsed = JSON.parse(kv0[0].value); } catch (e) { }
ck('nw 用 wxgame 打分格式且 score 为数字',
  parsed && parsed.wxgame && parsed.wxgame.score === 100000 && typeof parsed.wxgame.update_time === 'number',
  kv0[0].value);

ck('首次建基线不点亮红点', R.debug().newBest === false, R.debug().newBest);

/* ================= 2. 60s 节流 ================= */
score = 200000;
R.render(2000, false);
ck('60s 内涨了也不重复写云存储', pushes.length === 1, pushes.length);
ck('但本地 best 已跟上', R.debug().best === 200000, R.debug().best);
ck('破纪录点亮红点', R.debug().newBest === true, R.debug().newBest);

/* ================= 3. 过 60s 后补发 ================= */
fakeNow += 61000;
R.render(2000, false);
ck('超过 60s 补发一次', pushes.length === 2, pushes.length);
ck('补发的是最新净资产',
  JSON.parse(pushes[1].KVDataList[0].value).wxgame.score === 200000,
  pushes[1].KVDataList[0].value);

/* ================= 4. 值没变不重复发 ================= */
fakeNow += 61000;
R.render(2000, false);
ck('净资产无变化不发', pushes.length === 2, pushes.length);

/* ================= 5. 下降也发（榜上要显示真实身家） ================= */
score = 150000;
fakeNow += 61000;
R.render(2000, false);
ck('净资产下降仍同步真实值', pushes.length === 3 &&
  JSON.parse(pushes[2].KVDataList[0].value).wxgame.score === 150000, pushes.length);
ck('下降不点亮红点', R.debug().newBest === true, R.debug().newBest);   /* 仍是上一次的未读 */

/* ================= 6. 浮标 + 面板 ================= */
R.render(16, false);
const fab = R.debug().fab;
/* V8.0.3：浮标从 46 缩到 40，右侧贴边，避免压住拍卖页正文 */
ck('浮标在右下、导航之上', fab.x > 412 - 80 && fab.y > 915 - 58 - 80 && fab.w === 40, JSON.stringify(fab));

ck('点浮标被榜单消费', R.onTouch(fab.x + 10, fab.y + 10) === true);
ck('面板已打开', R.isOpen() === true);
ck('打开时清掉红点', R.debug().newBest === false, R.debug().newBest);

posted.length = 0;
R.render(16, false);
const showMsg = posted.find(m => m.type === 'show');
ck('打开后给开放数据域发 show', !!showMsg, JSON.stringify(posted));
ck('show 带内容区尺寸与 dpr', showMsg && showMsg.w > 100 && showMsg.h > 100 && showMsg.dpr === 2,
  JSON.stringify(showMsg));

posted.length = 0;
R.render(16, false);
ck('尺寸不变不重复 postMessage', posted.filter(m => m.type === 'show').length === 0, posted.length);

/* ================= 7. 面板内点击不穿透 ================= */
const card = R.debug().card;
ck('点面板内部被吃掉', R.onTouch(card.x + card.w / 2, card.y + card.h / 2) === true);
ck('面板仍然打开', R.isOpen() === true);

/* ================= 8. 点空白关闭 ================= */
posted.length = 0;
ck('点卡片外关闭并消费', R.onTouch(4, 4) === true);
ck('面板已关闭', R.isOpen() === false);
ck('关闭时发 hide', posted.some(m => m.type === 'hide'), JSON.stringify(posted));

/* ================= 9. 再开路径（尺寸已缓存） ================= */
posted.length = 0;
R.onTouch(fab.x + 10, fab.y + 10);
R.render(16, false);
ck('二次打开不重复发 show（尺寸缓存命中）', posted.filter(m => m.type === 'show').length === 0, posted.length);
ck('二次打开面板可见', R.isOpen() === true);
R.close();

/* ================= 10. 浮标不误吃别处点击 ================= */
ck('点屏幕中间不消费', R.onTouch(200, 400) === false);

/* ================= 11. 净资产为 0 不上报 ================= */
const before = pushes.length;
const R2 = mk();
score = 0;
R2.render(2000, false);
ck('净资产 0 不上报', pushes.length === before, pushes.length);

/* ================= 12. 开放数据域不可用的降级 ================= */
odcMode = 'throw';
const R3 = mk();
R3.render(2000, false);
const fab3 = R3.debug().fab;
let threw = null;
try {
  R3.onTouch(fab3.x + 10, fab3.y + 10);
  R3.render(16, false);            /* 面板绘制走降级分支 */
  R3.onTouch(200, 500);
  R3.close();
} catch (e) { threw = e.message; }
ck('开放数据域抛错时全链路不炸', threw === null, threw);
ck('降级被标记', R3.debug().degraded === true, R3.debug().degraded);

odcMode = 'none';
const R4 = mk();
let threw2 = null;
try { R4.onTouch(R4.debug().fab.x + 5, 500); R4.render(16, false); } catch (e) { threw2 = e.message; }
ck('getOpenDataContext 返回 null 也不炸', threw2 === null, threw2);

odcMode = 'ok';

/* ================= 13. 刷新后 best 从本地恢复 ================= */
const R5 = mk();
ck('新实例从本地恢复 best', R5.debug().best === 200000, R5.debug().best);

/* ================= 14. 开放数据域 shape() ================= */
const od = require('../open-data/index.js');
ck('开放数据域导出 shape/parseScore', typeof od.shape === 'function' && typeof od.parseScore === 'function');

const rows = od.shape([
  { nickname: '甲', avatarUrl: '', KVDataList: [{ key: 'nw', value: '{"wxgame":{"score":300000}}' }, { key: 'day', value: '{"wxgame":{"score":40}}' }] },
  { nickname: '乙', avatarUrl: '', KVDataList: [{ key: 'nw', value: '{"wxgame":{"score":900000}}' }, { key: 'day', value: '{"wxgame":{"score":120}}' }] },
  { nickname: '丙', avatarUrl: '', KVDataList: [{ key: 'day', value: '{"wxgame":{"score":5}}' }] },
  { nickname: '丁', avatarUrl: '', KVDataList: [{ key: 'nw', value: '5000' }] }
]);
ck('无 nw 的好友被过滤', rows.length === 3, rows.length);
ck('按净资产降序', rows[0].name === '乙' && rows[1].name === '甲' && rows[2].name === '丁',
  rows.map(r => r.name).join(','));
ck('纯数字 value 也能解析', rows[2].score === 5000, rows[2].score);
ck('day 正确带入', rows[1].day === 40, rows[1].day);

const tie = od.shape([
  { nickname: '老', avatarUrl: '', KVDataList: [{ key: 'nw', value: '{"wxgame":{"score":100}}' }, { key: 'day', value: '{"wxgame":{"score":300}}' }] },
  { nickname: '新', avatarUrl: '', KVDataList: [{ key: 'nw', value: '{"wxgame":{"score":100}}' }, { key: 'day', value: '{"wxgame":{"score":30}}' }] }
]);
ck('同分时天数少的排前面', tie[0].name === '新', tie.map(r => r.name).join(','));

ck('金额格式化（万/亿）', od.fmtMoney(12345) === '1.2万' && od.fmtMoney(250000000) === '2.50亿',
  od.fmtMoney(12345) + '/' + od.fmtMoney(250000000));

/* ================= 15. 开放数据域消息处理 ================= */
/* 重新装配开放数据域，抓 onMessage */
delete require.cache[require.resolve('../open-data/index.js')];
friendMode = 'ok';
friendRows = rows;
msgHandler = null;
require('../open-data/index.js');
ck('开放数据域已注册 onMessage', typeof msgHandler === 'function');

ctxCalls.length = 0;
lastTransform = null;
let odErr = null;
try { msgHandler({ type: 'show', w: 320, h: 380, dpr: 3 }); } catch (e) { odErr = e.message; }
ck('show 消息触发拉取绘制不炸（只读画布不再被赋值）', odErr === null, odErr);
ck('不再改写 sharedCanvas 尺寸（沿用只读的 750x1334）',
  sharedCanvas.width === 750 && sharedCanvas.height === 1334,
  sharedCanvas.width + 'x' + sharedCanvas.height);
ck('绘制按共享画布实际尺寸缩放（750/320 x 1334/380），内容铺满并居中',
  !!lastTransform && Math.abs(lastTransform[0] - 750 / 320) < 1e-6 &&
  Math.abs(lastTransform[3] - 1334 / 380) < 1e-6,
  JSON.stringify(lastTransform));
ck('绘制调用了 avatar / fillText', ctxCalls.includes('fillText'), ctxCalls.slice(0, 12));

friendMode = 'fail';
odErr = null;
try { msgHandler({ type: 'show', w: 320, h: 380, dpr: 3 }); } catch (e) { odErr = e.message; }
ck('拉取失败降级为提示文案不崩', odErr === null, odErr);

odErr = null;
try { msgHandler({ type: 'hide' }); msgHandler(null); msgHandler({}); } catch (e) { odErr = e.message; }
ck('hide / 空消息健壮', odErr === null, odErr);

/* ---------- 收尾 ---------- */
Date.now = realNow;
console.log(`\n${P} passed, ${F} failed`);
process.exit(F ? 1 : 0);
