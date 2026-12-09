/* audit.js —— 逻辑体检：数值健壮性 / 费用口径 / 图鉴计数 / 孤品状态机 / 存档往返 / 长周期推进
 * 目标不是「跑通」，是找出会算错钱、算错数、状态自相矛盾的地方 */
'use strict';
const fs = require('fs'), path = require('path');

let P = 0, F = 0, W = 0;
const fails = [], warns = [];
function ck(name, cond, extra) {
  if (cond) { P++; }
  else { F++; fails.push(name + (extra != null ? ' → ' + String(extra).slice(0, 200) : '')); }
}
function warn(name, extra) { W++; warns.push(name + (extra != null ? ' → ' + String(extra).slice(0, 200) : '')); }
function fin(n) { return typeof n === 'number' && isFinite(n); }

/* ---------- 运行环境 ---------- */
const storage = {};
Object.defineProperty(globalThis, 'localStorage', { value: {
  getItem: k => (k in storage ? storage[k] : null),
  setItem: (k, v) => { storage[k] = String(v); },
  removeItem: k => { delete storage[k]; }
}, configurable: true });
Object.defineProperty(globalThis, 'navigator', { value: { vibrate() {}, userAgent: 'audit' }, configurable: true });
globalThis.location = { hash: '#quick', search: '', protocol: 'file:', reload() {} };
globalThis.requestAnimationFrame = () => 0;          /* 审计不跑渲染循环 */
globalThis.performance = { now: () => Date.now() };
const window = new Proxy({
  innerWidth: 412, innerHeight: 915,
  addEventListener() {}, removeEventListener() {}, scrollTo() {},
  /* 音频只求不炸：任何方法调用都返回自身，任何属性读写都给个哑值 */
  webkitAudioContext: function () {
    const node = new Proxy(function () {}, {
      get(t, k) { return node; },
      set() { return true; },
      apply() { return node; }
    });
    const ac = {
      createOscillator: () => node, createGain: () => node,
      createBiquadFilter: () => node, createDynamicsCompressor: () => node,
      createBufferSource: () => node, createBuffer: () => node,
      destination: node, currentTime: 0, state: 'running'
    };
    /* 逻辑层还在长，音频节点类型以后可能再加——统一兜一个「什么都返回 node」的壳 */
    return new Proxy(ac, { get(t, k) { return (k in t) ? t[k] : (() => node); } });
  }
}, { set(t, k, v) { t[k] = v; if (typeof v === 'function' || typeof v === 'object') globalThis[k] = v; return true; } });
globalThis.window = window;

const { createDocument } = require('../src/dom.js');
const shim = createDocument(window);
globalThis.document = shim.document;
globalThis.$ = shim.$;
shim.document.body.innerHTML = require('../src/game/shell.js');

const ctx = {};
globalThis.__ctx = ctx;
require('../src/game/data.js')();
delete globalThis.__ctx;
for (const k of Object.keys(ctx.dump)) {
  if (!(k in window)) { try { window[k] = ctx.dump[k]; } catch (e) { globalThis[k] = ctx.dump[k]; } }
}
const logicFiles = fs.readdirSync(path.join(__dirname, '../src/game')).filter(f => /^logic_\d+\.js$/.test(f)).sort();
for (const f of logicFiles) { try { require('../src/game/' + f); } catch (e) { warn('逻辑块加载失败 ' + f, e.message); } }

const D = ctx.dump;
const get = n => D[n] || globalThis[n] || window[n];
let S = D.S;

/* ========== 1. 费用口径 ========== */
(function fees() {
  const money2 = get('money2'), feeOf = get('feeOf'), fundSellRate = get('fundSellRate'), FUND_PLAN = get('FUND_PLAN');
  ck('money2 对 NaN/Infinity 兜底为 0', money2(NaN) === '0 文' && money2(Infinity) === '0 文', money2(NaN) + '/' + money2(Infinity));

  /* 基金赎回阶梯：天数越长费率不该变高 */
  let mono = true, boundary = true;
  for (const t of Object.keys(FUND_PLAN)) {
    let prev = Infinity;
    for (let d = 0; d <= 800; d++) {
      const r = fundSellRate(t, d);
      if (r > prev + 1e-12) mono = false;
      prev = r;
    }
    if (Math.abs(fundSellRate(t, 6) - FUND_PLAN[t].r[0]) > 1e-9) boundary = false;
    if (fundSellRate(t, 99999) !== 0) boundary = false;
  }
  ck('基金赎回费率随持有天数单调不增', mono);
  ck('基金赎回阶梯边界正确（<7天最高档 / 超长持有免收）', boundary);

  /* A 股：小额触发最低佣金 5 元，大额按万 2.5 */
  const a = get('ALL_SEC').filter(x => x.sec !== 'hk' && x.sec !== 'us' && x.kind !== 'fund')[0];
  if (a) {
    const small = feeOf(a, 'buy', 1000, 100);
    const big = feeOf(a, 'buy', 1000000, 100000);
    ck('A股小额买入触发最低佣金 5 元', Math.abs(small.fee - 5.01) < 0.02, small.fee);
    ck('A股百万买入佣金约万 2.5（含过户费）', big.fee > 250 && big.fee < 360, big.fee);
    const sell = feeOf(a, 'sell', 1000000, 100000);
    ck('A股卖出多收印花税 0.05%', sell.fee > big.fee + 400, sell.fee + ' vs ' + big.fee);
    ck('买卖佣金都出现在明细里', small.parts.length >= 1 && sell.parts.length >= 2, small.parts.length);
  }

  /* 港股：双向印花税 */
  const hk = get('ALL_SEC').filter(x => x.sec === 'hk' && x.kind !== 'fund')[0];
  if (hk) {
    const b = feeOf(hk, 'buy', 100000, 1000), s = feeOf(hk, 'sell', 100000, 1000);
    ck('港股买入即收印花税', b.parts.some(p => /印花税/.test(p.n)), b.parts.map(p => p.n).join('|'));
    ck('港股买卖费用对称（印花税双向）', Math.abs(b.fee - s.fee) < 1, b.fee + ' / ' + s.fee);
  }

  /* 美股：文案说 TAF 每股 0.000166，代码必须一致 */
  const us = get('ALL_SEC').filter(x => x.sec === 'us' && x.kind !== 'fund')[0];
  if (us) {
    const s = feeOf(us, 'sell', 10000, 1000);
    ck('美股买入零佣金', feeOf(us, 'buy', 10000, 1000).fee === 0);
    const tafPart = s.parts.filter(p => /TAF/.test(p.n))[0];
    const expectTaf = Math.min(60, 1000 * 0.000166);
    ck('美股 TAF 与文案一致（每股 0.000166）',
      tafPart && Math.abs(tafPart.v - expectTaf) < 0.01,
      tafPart ? ('实收 ' + tafPart.v.toFixed(4) + ' vs 应为 ' + expectTaf.toFixed(4)) : '无 TAF 明细');
  }
})();

/* ========== 2. 图鉴计数 ========== */
(function dex() {
  const S0 = get('S'), DEX_LIST = get('DEX_LIST'), dexCount = get('dexCount'), dexGoal = get('dexGoal'), dexRw = get('dexRw');
  const before = dexCount();
  ck('图鉴目标 = 图鉴总数', dexGoal() === DEX_LIST.length, dexGoal() + ' vs ' + DEX_LIST.length);
  ck('图鉴初始计数不超上限', before <= dexGoal(), before);
  /* 重复收藏不能重复计数：直接往 S.dex 上按 key 打两次标记 */
  const key = get('dexKeyOf') ? get('dexKeyOf')(DEX_LIST[0].n) : DEX_LIST[0].n;
  S0.dex = S0.dex || {};
  const snapshot = Object.assign({}, S0.dex);
  S0.dex[key] = true;
  const c1 = dexCount();
  S0.dex[key] = true;
  const c2 = dexCount();
  ck('同一藏品重复登记只算一次', c1 === c2, c1 + ' → ' + c2);
  S0.dex = snapshot;
  ck('图鉴奖金随目标线性（每 100 件 8.88 万）',
    Math.abs(dexRw() / (dexGoal() / 100) - 88888) < 3000, dexRw());
})();

/* ========== 3. 孤品状态机 ========== */
(function uniq() {
  const S0 = get('S'), UNIQUES = get('UNIQUES'), uniqPool = get('uniqPool'), uniqWhere = get('uniqWhere'),
        uniqState = get('uniqState'), uniqCashOf = get('uniqCashOf'), uniqCostOf = get('uniqCostOf'),
        uniqEst = get('uniqEst'), uniqMul = get('uniqMul'), uniqOffer = get('uniqOffer');

  ck('孤品名册非空且 key 唯一', UNIQUES.length > 0 && new Set(UNIQUES.map(u => u.k)).size === UNIQUES.length, UNIQUES.length);
  ck('每件孤品都有估值区间（低<高）', UNIQUES.every(u => Array.isArray(u.v) && u.v[0] > 0 && u.v[1] > u.v[0]));

  /* 在手 → 不在拍场 */
  S0.museum = []; S0.store = [];
  S0.uniq = {};
  const poolAll = uniqPool().length;
  ck('无人在手时全部可拍', poolAll === UNIQUES.length, poolAll + '/' + UNIQUES.length);

  const u0 = UNIQUES[0];
  S0.museum.push({ name: u0.n, value: uniqEst(u0), nw: uniqCostOf(u0.k, uniqEst(u0)), ticket: 1 });
  const poolHeld = uniqPool();
  ck('在手孤品从拍场移除', !poolHeld.some(u => u.k === u0.k) && poolHeld.length === UNIQUES.length - 1, poolHeld.length);
  ck('uniqWhere 正确识别馆藏', uniqWhere(u0.k) === 'museum', uniqWhere(u0.k));

  /* 只挂在库房不能同时算馆藏 */
  S0.museum = []; S0.store.push({ name: u0.n, base: uniqEst(u0), nw: uniqCostOf(u0.k, uniqEst(u0)) });
  ck('库房与馆藏互斥（同一件只在一处）', uniqWhere(u0.k) === 'store', uniqWhere(u0.k));

  /* 直售套利：拍下 100 万，行里最多按 110 万收 */
  const m = uniqState(u0.k);
  const est = uniqEst(u0);
  m.paid = est * 0.4;
  const cash = uniqCashOf({ name: u0.n, base: est });
  ck('孤品直售封顶「实付 +10%」', cash <= Math.round(m.paid * 1.10 / 100) * 100 + 100, cash + ' vs paid ' + m.paid);
  ck('孤品直售不超过估值九折', cash <= est * 0.9 + 100, cash + ' vs est ' + est);

  /* 转手抬价有上限 */
  m.fame = 99;
  ck('孤品转手溢价封顶 +60%', Math.abs(uniqMul(u0.k) - 1.6) < 1e-9, uniqMul(u0.k));
  m.fame = 0;

  /* AI 收走后永久消失 */
  m.gone = 30;
  ck('被 AI 收走的孤品不再上拍', !uniqPool().some(u => u.k === u0.k));
  m.gone = 0;

  /* 挂拍价必须低于估值（起拍价逻辑） */
  const off = uniqOffer(u0);
  ck('孤品起拍价低于估值', off.tier.base < off.est, off.tier.base + ' vs ' + off.est);
  ck('传世档起拍比例更低', get('uniqBaseRatio')({ legend: 1 }) < get('uniqBaseRatio')({}));
  S0.uniq = {}; S0.museum = []; S0.store = [];
})();

/* ========== 4. 净资产口径 ========== */
(function nw() {
  const S0 = get('S'), netWorth = get('netWorth');
  S0.money = 100000; S0.museum = []; S0.store = []; S0.hold = S0.hold || {}; S0.estate = S0.estate || [];
  ck('空仓净资产 = 现金', netWorth() === 100000, netWorth());
  S0.museum.push({ name: '测试藏品', value: 500000, nw: 300000 });
  ck('藏品按可变现口径（nw）入账，不按估值虚增', netWorth() === 400000, netWorth());
  S0.museum = [{ name: '旧档藏品', value: 500000 }];
  ck('旧档无 nw 字段回退到 value', netWorth() === 600000, netWorth());
  S0.museum = [];
  const all = [S0.money, netWorth(), get('invHoldValue')()];
  ck('净资产链路无 NaN/Infinity', all.every(fin), all.join(','));
})();

/* ========== 5. 存档往返 ========== */
(function save() {
  const S0 = get('S'), saveGame = get('saveGame'), loadGame = get('loadGame');
  S0.money = 123456; S0.day = 87; S0.name = '审计员';
  saveGame();
  const back = loadGame();
  ck('存档能读回', !!back);
  ck('存档保留现金/天数/姓名', back && back.money === 123456 && back.day === 87 && back.name === '审计员',
    back && [back.money, back.day, back.name].join('/'));
  /* 二次存档不因 _sec 套娃而膨胀 */
  saveGame(); const size1 = JSON.stringify(storage[Object.keys(storage)[0]] || '').length;
  saveGame(); const size2 = JSON.stringify(storage[Object.keys(storage)[0]] || '').length;
  ck('连续存档体积不膨胀（无 _sec 套娃）', Math.abs(size2 - size1) < size1 * 0.3, size1 + ' → ' + size2);
})();

/* ========== 6. 每日结算入账完整性 ========== */
(function settle() {
  const S0 = get('S'), settleDay = get('settleDay'), distPay = get('distPay'), rent = get('rent');
  S0.money = 10000; S0.museum = []; S0.hold = {}; S0.store = [];
  S0.dist = null; S0.day = 50;
  const oldRnd = Math.random;
  Math.random = () => 0.99;          /* 压住随机彩蛋/日事件，单独看固定收支 */
  const run = () => { S0.day = 50; S0.money = 10000; const b = S0.money; settleDay(); return S0.money - b; };
  let base = 0, withDist = 0;
  try {
    base = run();                    /* 第一次顺手把一次性成就/里程碑吃掉 */
    S0.dist = { own: true, since: 0 };
    withDist = run();
  } catch (e) { warn('settleDay 抛错', e.message); }
  Math.random = oldRnd;
  /* 同一状态下，承包片区后当日净收入必须比不承包高——钱要真的进账，不能只写在结算单上 */
  ck('承包片区后当日净收入高于无片区', withDist > base, withDist + ' vs ' + base);
  /* 结算单与入账口径必须同一行：静态确认直接入账，防止以后改文案时把入账漏掉 */
  const src = fs.readFileSync(path.join(__dirname, '../src/game/data.js'), 'utf8');
  ck('settleDay 现金结算包含片区派件费',
    /S\.money \+= payV - rentV \+ distV;/.test(src));

  /* 门票是「估值 ÷15 的日票」：算一遍单位产出，给平衡性留个记录 */
  const t = get('museumTicketOf')(100000, '测试');
  const tp = get('ticketPay');
  S0.museum = [{ name: '测试', value: 100000, ticket: t }];
  const daily = tp();
  warn('平衡观察：单件 10 万估值馆藏日票 ' + daily + ' 元／天，最高房租 ' + rent() + '，回本约 ' + (100000 / daily).toFixed(1) + ' 天');

  /* 博物馆容量：库房有 cap，博物馆也要说清楚上限，否则后期变成无限现金流 */
  let hasCap = false;
  try {
    S0.museum = new Array(500).fill(0).map((_, i) => ({ name: 'x' + i, value: 1000, ticket: 66 }));
    hasCap = S0.museum.length < 500 || typeof get('museumCap') === 'function';
  } catch (e) { /* ignore */ }
  if (!hasCap) warn('博物馆无容量上限：平衡版靠 0.9 递减收敛（上限约 8 万/天），爽感版线性膨胀——两种手感各自成立');
  S0.museum = [];
})();

/* ========== 6. 双经济模式 ========== */
(function econ() {
  const S0 = get('S'), ticketPay = get('ticketPay'), mt = get('museumTicketOf');
  const mk = n => new Array(n).fill(0).map((_, i) => ({ name: '藏品' + i, value: 100000, ticket: 6667 }));
  const pay = () => { S0.museum = mk(20); return ticketPay(); };

  S0.econ = 'balanced';
  const b1 = (S0.museum = mk(1), ticketPay());
  const b2 = (S0.museum = mk(2), ticketPay());
  const b20 = pay();
  ck('平衡版：加一件门票确实变多', b2 > b1, b1 + ' → ' + b2);
  /* 边际递减：第 2 件的增量必须大于第 20 件的增量 */
  const S19 = (S0.museum = mk(19), ticketPay());
  ck('平衡版：第 20 件的增量小于第 2 件（边际递减）',
    (b20 - S19) < (b2 - b1), '第2件+' + (b2 - b1) + ' vs 第20件+' + (b20 - S19));
  ck('平衡版：20 件总额约为线性累加的 44%（等比数列收敛）',
    Math.abs(b20 / (20 * 6667) - 0.439) < 0.03, (b20 / (20 * 6667)).toFixed(3));

  S0.econ = 'rich';
  const r20 = pay();
  ck('爽感版：20 件 = 全额线性累加', Math.abs(r20 - 20 * 6667) < 5, r20);
  ck('爽感版门票高于平衡版', r20 > b20, r20 + ' vs ' + b20);

  /* 单件封顶：平衡版对普通藏品也封 8000；爽感版不封 */
  S0.econ = 'balanced';
  const capB = mt(10000000, '天价藏品');
  S0.econ = 'rich';
  const capR = mt(10000000, '天价藏品');
  ck('平衡版单件封顶 8000', capB === 8000, capB);
  ck('爽感版普通藏品不封顶', capR > 8000, capR);

  /* 切换幂等 + 非法值兜底 */
  const setEcon = get('setEcon');
  S0.econ = 'balanced';
  try { setEcon('rich'); } catch (e) { warn('setEcon 抛错', e.message); }
  ck('切到爽感版生效', S0.econ === 'rich');
  setEcon('rich');
  ck('重复切换同一模式不报错', S0.econ === 'rich');
  setEcon('nonsense');
  ck('非法模式被忽略', S0.econ === 'rich');

  /* 存档保留选择 */
  S0.econ = 'rich'; get('saveGame')();
  const back = get('loadGame')();
  ck('经济模式随存档保留', back && back.econ === 'rich', back && back.econ);

  S0.econ = 'balanced'; S0.museum = [];
})();

/* ========== 7. 长周期推进 ========== */
(function longRun() {
  const S0 = get('S'), netWorth = get('netWorth'), nextDay = get('nextDay'), settleDay = get('settleDay');
  S0.money = 8000; S0.day = 1; S0.didWork = true;
  const bad = [];
  for (let i = 0; i < 120; i++) {
    try {
      /* 每天补一点活干，模拟玩家开张 */
      S0.didWork = true;
      nextDay();          /* 弹结算 */
      settleDay();        /* 确认进入下一天 */
    } catch (e) { bad.push('第' + S0.day + '天: ' + e.message); break; }
    if (!fin(S0.money) || S0.money < -1e9) { bad.push('第' + S0.day + '天现金异常 ' + S0.money); break; }
    if (!fin(netWorth())) { bad.push('第' + S0.day + '天净资产异常'); break; }
    if (S0.day > 200) break;
  }
  ck('连续推进 120 天无异常/无 NaN', bad.length === 0, bad[0]);
  ck('推进后天数真的在涨', S0.day > 100, S0.day);
  ck('推进后净资产仍为有限数', fin(netWorth()), netWorth());
  /* 天数与季节/拍卖周期不越界 */
  const seasonOf = get('seasonOf'), SEASONS = get('SEASONS');
  let seasonOk = true;
  for (let d = 1; d <= 400; d++) if (!SEASONS.includes(seasonOf(d))) seasonOk = false;
  ck('季节映射全年不越界', seasonOk);
})();

/* ========== 8. V4.48 军品组装与图鉴可达性 ========== */
(function(){
  const S0 = S;  /* 借用当前存档 */
  /* 1. PART_SETS 结构自洽 */
  ck('军品 3 套、每套 4 件部件',
    PART_SETS.length === 3 && PART_SETS.every(x => x.parts.length === 4), PART_SETS.length);
  const allParts = PART_SETS.flatMap(x => x.parts);
  ck('部件名互不重复',
    new Set(allParts).size === allParts.length, allParts.length);
  ck('整机名不与部件重名',
    PART_SETS.every(x => !x.parts.includes(x.out)), '');
  ck('整机估值倍数在 3~3.5 之间',
    PART_SETS.every(x => x.mul >= 3 && x.mul <= 3.5), PART_SETS.map(x => x.mul).join(','));

  /* 2. 图鉴可达率：每条都能被实际生成规则覆盖 */
  const reach = new Set();
  ITEM_CATS.forEach(function(c){
    if (c.paint) return;
    c.items.forEach(function(n){
      if (c.noEra) reach.add(n);
      else ERAS.forEach(e => reach.add(n + ' · ' + e.n));
    });
    if (c.items[0]) reach.add(c.items[0] + ' · 残次');
  });
  const PPRE = ['不知名习作','普通装饰画','印刷复刻名画','名家临摹作','佚名老画','近代画家作品','名家真迹','早期大师作品','大师真迹'];
  PAINT_TITLES.forEach(t => PPRE.forEach(pre => reach.add(pre + ' 《' + t + '》')));
  JUNKS.forEach(j => reach.add(j.n));
  PART_SETS.forEach(x => reach.add(x.out));
  reach.add(RELIC.name);   /* 镇馆之宝：兑换获得 */
  const dead = DEX_LIST.filter(d => !reach.has(d.n)).map(d => d.n);
  ck('图鉴 0 条死条目（每条都能拿到）', dead.length === 0,
    dead.slice(0, 5).join(' / ') + '（共 ' + dead.length + '）');
  ck('图鉴条数 = 223（含镇馆之宝）', DEX_LIST.length === 223, DEX_LIST.length);
  ck('全收集大奖按 223 种等比', dexRw() === Math.round(88888 * 223 / 100 / 5000) * 5000, dexRw());

  /* 3. 军品只在后期地图掉落 */
  S0.map = 'home';
  let earlyMil = 0;
  for (let i = 0; i < 3000; i++) { const L = genBoxLoot(8888, 'home'); if (L && partSetOf(L.name)) earlyMil++; }
  ck('前期地图摸不到军品部件', earlyMil === 0, earlyMil);
  S0.map = 'customs';
  let lateMil = 0;
  for (let i = 0; i < 3000; i++) { const L = genBoxLoot(88888, 'customs'); if (L && partSetOf(L.name)) lateMil++; }
  ck('海关能摸到军品部件（约 10%~18%）', lateMil >= 200 && lateMil <= 700, lateMil);
  /* 部件名不带时代后缀 */
  S0.map = 'sea';
  let badName = null;
  for (let i = 0; i < 3000; i++) { const L = genBoxLoot(188888, 'sea'); if (L && partSetOf(L.name) && L.name.indexOf(' · ') >= 0) { badName = L.name; break; } }
  ck('军品部件不带时代后缀', badName === null, badName);
  S0.map = 'home';

  /* 4. 组装：进度识别与消耗 */
  S0.store = []; S0.museum = []; S0.dex = {};
  const jet = PART_SETS[0];
  jet.parts.forEach(n => S0.store.push({ name:n, base:1000000 }));
  const st = partSetState(jet);
  ck('组装进度 4/4', st.ready && st.have === 4, st.have);
  synthSet('jet');
  ck('组装消耗全部 4 件部件', S0.store.length === 0, S0.store.length);
  ck('整机估值 = 部件和 × 3.4', S0._milPend && S0._milPend.val === 13600000,
    S0._milPend && S0._milPend.val);
  ck('组装播报并弹三选一', !!S0._milPend && S0._milPend.out === jet.out, S0._milPend && S0._milPend.out);
  S0._milPend = null;

  /* 5. 馆藏里的部件也计入进度，组装会取回（日票下降） */
  S0.store = []; S0.museum = []; S0.dex = {};
  PART_SETS[1].parts.forEach(n => S0.museum.push({ name:n, value:2000000, ticket:8000, art:'', swap:0 }));
  const tk0 = ticketPay();
  ck('馆藏部件计入组装进度', partSetState(PART_SETS[1]).ready, '');
  synthSet('tank');
  ck('组装取回馆藏部件', S0.museum.length === 0, S0.museum.length);
  ck('取回后日票随之下降', ticketPay() < tk0, tk0 + '→' + ticketPay());
  S0.museum = []; S0._pending = null;
})();

/* ========== 9. V4.49 系列收藏与镇馆之宝 ========== */
(function(){
  const S0 = S;
  /* 预领全部成就/纪念：兑换九霄号（5200万）会使净资产骤破各档纪念线（如「三年之约」2000万→奖金200万）——
     那是成就/纪念系统的正确行为，但属于前置 section 的状态残留，不应算进本节的收支断言 */
  S0.ach = S0.ach || {}; S0.ms = S0.ms || {}; S0.msMiss = S0.msMiss || {};
  const _achDefs = get('ACH_DEFS') || [], _msDefs = get('MILESTONES') || [];
  _achDefs.forEach(d => { S0.ach[d.k] = true; });
  _msDefs.forEach(m => { S0.ms[m.k] = 1; S0.msMiss[m.k] = true; });
  ck('系列 7 个、军械系列 15 条',
    SERIES_DEFS.length === 7 && seriesNeed(SERIES_DEFS[6]) === 15, seriesNeed(SERIES_DEFS[6]));
  ck('系列奖金全部为正',
    SERIES_DEFS.every(d => d.cash > 0), SERIES_DEFS.map(d => d.cash).join(','));
  /* 残次品不计入系列 */
  S0.museum = [];
  ['瓷盘 · 民国','瓷盘 · 近代','瓷盘 · 清代','瓷盘 · 明以前','瓷盘 · 现代仿',
   '小瓷罐 · 清代','小瓷罐 · 近代','小瓷罐 · 民国','小瓷罐 · 明以前','小瓷罐 · 现代仿']
    .forEach(n => S0.museum.push({ name:n, value:50000, ticket:3333, art:'', swap:0 }));
  S0.museum.push({ name:'瓷盘 · 残次', value:80, ticket:5, art:'', swap:0 });
  ck('窑火系列 10/10（残次不计）', seriesCount(SERIES_DEFS[0]) === 10, seriesCount(SERIES_DEFS[0]));
  /* 集齐发奖幂等 */
  const m0 = S0.money;
  S0.colDone = {}; S0.colEmblems = {};
  colCheck();
  ck('窑火集齐奖金 88888', S0.money === m0 + 88888, S0.money - m0);
  ck('窑火徽记发放', S0.colEmblems.kiln === true);
  const m1 = S0.money;
  colCheck();
  ck('重复检查不发奖（幂等）', S0.money === m1, S0.money - m1);
  ck('徽记计数 1', emblemCount() === 1, emblemCount());
  /* 徽记不足不能兑换 */
  S0.relic = false;
  claimRelic();
  ck('徽记不足兑换被拒', S0.relic === false, S0.relic);
  /* 七枚齐 → 兑换 */
  SERIES_DEFS.forEach(d => { S0.colDone[d.k] = true; S0.colEmblems[d.k] = true; });
  const m2 = S0.money;
  claimRelic();
  ck('镇馆之宝入馆', S0.museum.some(m => m.name === RELIC.name));
  ck('兑换不发奖金', S0.money === m2, S0.money - m2);
  ck('镇馆之宝日票封顶 8000（爽感版也封）',
    museumTicketOf(RELIC.value, RELIC.name) === 8000, museumTicketOf(RELIC.value, RELIC.name));
  ck('九霄号入图鉴', !!S0.dex[RELIC.name]);
  /* 失窃保护：绕开镇馆之宝 */
  S0.museum = S0.museum.filter(m => m.relic);
  S0.museum.push({ name:'瓷盘 · 清代', value:60000, ticket:4000, art:'', swap:0 });
  let victim = -1;
  S0.museum.forEach((m, i) => { if(!m.relic && (victim < 0 || m.value > S0.museum[victim].value)) victim = i; });
  ck('失窃候选绕开镇馆之宝', S0.museum[victim].name === '瓷盘 · 清代', S0.museum[victim] && S0.museum[victim].name);
  /* 16 张专属图就位 */
  ck('16 张军品图注入 PHOTO',
    ['mil_skin','mil_wing','mil_panel','mil_seat','mil_turret','mil_track','mil_sight','mil_plate',
     'mil_band','mil_aim','mil_gear','mil_breech','mil_jet','mil_tank','mil_gun','mil_engine']
      .every(k => PHOTO[k] && PHOTO[k].indexOf('data:image/jpeg;base64,') === 0), '');
  /* 部件掉落带专属图 */
  S0.map = 'customs';
  let hasPhoto = false;
  for (let i = 0; i < 3000; i++) { const L = genBoxLoot(88888, 'customs'); if (L && L.name === '战机机身蒙皮' && L.photo === 'mil_skin') { hasPhoto = true; break; } }
  ck('部件掉落带专属 photo 键', hasPhoto);
  S0.museum = []; S0.colDone = {}; S0.colEmblems = {}; S0.relic = false; S0.dex = {}; S0.map = 'home';
})();

/* ========== 10. V5.00 个人纪录：跨档生涯落库 ========== */
(function rec() {
  const recSync = get('recSync'), recLoad = get('recLoad'), recCard = get('recCard');
  const S0 = get('S');
  delete storage['bbt_rec'];
  S0.day = 30; S0.money = 3e6; S0.unboxCount = 40;
  S0.stats = Object.assign(S0.stats || {}, { bestMult: 12.5 });
  delete S0._m1Day; delete S0._m8Day;
  const r = recSync();
  ck('纪录基线：净资产/天数/拆箱/倍率落库', r.nw >= 3e6 && r.day === 30 && r.box === 40 && r.mult === 12.5,
    JSON.stringify(r));
  ck('破百万记档内首次过线结算日', r.m1 === 30, r.m1);
  const raw = storage['bbt_rec'];
  ck('纪录写进 localStorage（bbt_rec）', !!raw && raw.indexOf('"day":30') >= 0, raw && raw.slice(0, 120));
  const html = recCard();
  ck('纪录卡 HTML 含全部六项', ['最高身家','最长寿存档','单档最多拆箱','单场最高倍率','最快破百万','最快破亿']
    .every(k => html.indexOf(k) >= 0));
})();

/* ---------- 输出 ---------- */
console.log('\n通过 ' + P + ' 项，失败 ' + F + ' 项，提示 ' + W + ' 项');
if (fails.length) { console.log('\n[失败]'); fails.forEach(x => console.log(' ✗ ' + x)); }
if (warns.length) { console.log('\n[提示]'); warns.forEach(x => console.log(' ! ' + x)); }
process.exit(F ? 1 : 0);
