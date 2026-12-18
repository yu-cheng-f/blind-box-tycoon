(function(){
/* V5.06 环境绑定：局部 var 遮蔽只读全局 document/location，指向垫片（微信基础库3.x document 只读且 undefined） */
var document = globalThis.__DOC || globalThis.document;
var location = globalThis.__LOC || globalThis.location;
/* V5.14 终极统一：全局表恒为 globalThis。基础库 3.x 给的 window 可能是独立且冻结的对象，
   写 window.CFG=... 会抛 object is not extensible；彻底不依赖它，所需方法由 adapter 注入 globalThis。 */
var window = globalThis;
var __dgWin = globalThis.__defGlobal || function(k,v){ try { globalThis[k] = v; } catch(e) {} };
if (typeof window.addEventListener !== 'function') __dgWin('addEventListener', function(){});
if (typeof window.scrollTo !== 'function') __dgWin('scrollTo', function(){});
var navigator = globalThis.navigator || { vibrate: function(){ try { wx.vibrateShort({ type: 'light' }); } catch(e) {} } };
if (typeof navigator.webdriver === 'undefined') { try { Object.defineProperty(navigator, 'webdriver', { value: undefined }); } catch(e) {} }
/* 浏览器原生弹窗/计时：小游戏没有 alert/confirm，直接用会炸；
   confirm 用 wx.showModal 的同步近似（课程版：有存档时默认允许覆盖，靠 UI 二次确认），
   alert 静默降级为 console（表现层已有 toast 提示）。 */
var alert = globalThis.alert || function(m){ console.log('[alert] ' + m); };
var confirm = globalThis.confirm || function(m){ return true; };
var performance = globalThis.performance || { now: function(){ return Date.now(); } };

/* ======================================================================
   V4.29 对家 · 老周（07号） + 结怨 + 抢价战 + 行里教学 + 说明书 + 账房 + 收山结算
   独立模块：只包 __lot / renderAuction / renderMe / Bridge，旧代码 0 行改动。
   老周就是叫价记录里那个 07号——你赢他，他记恨；记恨深了，他让你白花钱。
   ====================================================================== */
(function(){
'use strict';
var G = window.G, B = window.Bridge;
if(!G || !B || G.seq.indexOf('rival') >= 0) return;

var LOT = window.__lot;
if(!LOT){ console.warn('[rival] 找不到 __lot'); return; }

/* ===================== 状态 ===================== */
var R = null;
function state(){
  R = B.state('rival');
  if(typeof R.met !== 'boolean') R.met = false;
  if(typeof R.grudge !== 'number') R.grudge = 0;
  if(typeof R.wins !== 'number') R.wins = 0;      /* 你赢他 */
  if(typeof R.losses !== 'number') R.losses = 0;  /* 他赢你 */
  if(typeof R.steals !== 'number') R.steals = 0;  /* 冷场捡漏 */
  R.peace = !!R.peace;
  R.hard = !!R.hard;
  return R;
}
var T = null;
function tips(){
  T = B.state('tips');
  return T;
}
function lotState(){ try{ return LOT.state(); }catch(e){ return null; } }

var LINES = ['这车我要了。','你再想想。','这个数，我接。','行里没这个价。'];
var AGGRO = 0.38;                 /* 你举牌他跟的概率（基础） */

/* ===================== 账本：按天结净流水 =====================
   不挂钩子的每一次加钱扣钱——那样旧玩法（拆包裹、卖库房、日票）
   直接改 S.money 的路径全都漏记。改成睡一觉结一次账：
   今天的钱减昨天的钱，正的进账、负的支出，什么路径都逃不掉。 */
function ledgerFlush(){
  try{
    if(!B.ready) return;
    var L = B.state('ledger');
    var now = B.money;
    if(typeof L.snap !== 'number'){ L.snap = now; B.save(); return; }
    var d = now - L.snap;
    if(d > 0) L.in = (L.in||0) + d;
    else if(d < 0) L.out = (L.out||0) - d;
    if(d !== 0){ L.snap = now; B.save(); }
  }catch(e){ console.error('[rival:ledger]', e); }
}
G.on('day', ledgerFlush);

/* ===================== 弹窗排队：等前面的说完 ===================== */
function whenClear(fn, tries){
  tries = tries || 0;
  var mk = document.getElementById('mask');
  if(mk && !mk.classList.contains('hide')){
    if(tries > 40) return;
    setTimeout(function(){ whenClear(fn, tries + 1); }, 600);
    return;
  }
  fn();
}

/* ===================== 初见：散场之后的 07号 ===================== */
var introQ = false;
function intro(){
  var r = state();
  r.intro = true; B.save();
  B.panel(
    '<div class="card notice" style="text-align:left">' +
      '<div style="font-size:10.5px;letter-spacing:2px;color:#c46a5a;margin-bottom:7px">行里的人</div>' +
      '<h3 style="margin:0 0 9px">散场之后</h3>' +
      '<p class="sub" style="line-height:1.95;margin:0 0 14px">' +
        '你把头一车货拉走的那天，人群散得差不多了，后排有个人走过来。' +
        '七号牌还捏在手里，没摘。他围着你的箱子看了半圈，就说了两个字：<br><br>「生面孔。」</p>' +
      '<button class="btn" onclick="__rival.introPick(0)">递根烟，接话</button>' +
      '<button class="btn" onclick="__rival.introPick(1)">点头，拉着车走</button>' +
      '<button class="btn ghost" onclick="__rival.introPick(2)">装没听见</button>' +
    '</div>'
  );
}
function introPick(i){
  var r = state();
  r.met = true;
  if(i === 0){
    B.panel(
      '<div class="card notice" style="text-align:left">' +
        '<h3 style="margin:0 0 9px">散场之后</h3>' +
        '<p class="sub" style="line-height:1.95;margin:0 0 14px">' +
          '他接了烟，别在耳朵上，没点。「姓周。行里的货，好走的道儿就那几条，' +
          '你别都占了。」说完把号牌揣回兜里，走了。<br><br>' +
          '从这往后，每一场都有个 07号。</p>' +
        '<button class="btn" onclick="__rival.done()">知道了</button>' +
      '</div>');
  } else {
    r.grudge = Math.min(6, r.grudge + (i === 1 ? 1 : 1));
    B.panel(
      '<div class="card notice" style="text-align:left">' +
        '<h3 style="margin:0 0 9px">散场之后</h3>' +
        '<p class="sub" style="line-height:1.95;margin:0 0 14px">' +
          (i === 1
            ? '你拉着车走了，他在后头站了一会儿。第二天你就听说了：那个 07号，行里都叫他周扒皮，手上的货从来不让价。'
            : '你低头理绳子，当他不存在。他也没再多说，转身走了。走之前你看了一眼，他在你的箱子上多看了两秒。') +
          '<br><br>从这往后，每一场都有个 07号。</p>' +
        '<button class="btn" onclick="__rival.done()">知道了</button>' +
      '</div>');
  }
  B.save();
}
function done(){ B.close(); try{ renderAll(); }catch(e){} }

/* ===================== 注入 07号 ===================== */
var origBegin = LOT.begin;
LOT.begin = function(){
  origBegin();
  try{ injectRival(); }catch(e){ console.error('[rival:begin]', e); }
};

function injectRival(){
  var s = lotState(); if(!s || !s.a || s.a.done) return;
  var r = state();
  var b = s.a.b, heat = b.heat || 1;

  /* 冷场他不下场：没人要的车，周扒皮看都不看 */
  if(heat < 0.62) { s.a.rivalIdx = -1; return; }
  if(!r.met){ s.a.rivalIdx = -1; return; }   /* 没照过面，他还只是后排的普通人 */

  var ais = s.a.ais, ri = -1, i;
  for(i=0;i<ais.length;i++) if(ais[i].no === '07'){ ri = i; break; }
  if(ri < 0){
    var wi = 0;
    for(i=1;i<ais.length;i++) if(ais[i].reserve < ais[wi].reserve) wi = i;
    ri = wi;
  }
  if(r.chill && B.day < r.chill){ b.heat = Math.max(0.5, heat - 0.06); heat = b.heat; }
  var cap  = b.face * (r.hard ? 1.85 : (r.grudge >= 3 ? 1.7 : 1.45)) * heat;
  var base = r.peace ? 1.08 : (r.grudge >= 2 ? 1.30 : 1.16);
  ais[ri] = { n:'老周', no:'07', lines:LINES, out:false, rival:true,
              reserve: Math.min(Math.round(cap), Math.round(b.face * heat * base * (0.95 + Math.random()*0.15))) };
  s.a.rivalIdx = ri;

  /* 结怨深了：这一车他就是要跟你抢到底，让你白花这个钱 */
  var snipeP = r.peace ? 0 : (r.hard ? 0.42 : (r.grudge >= 2 ? 0.34 : 0.16));
  if(!r.met) snipeP = 0;
  if(Math.random() < snipeP){
    b.snipe = true;
    ais[ri].reserve = Math.min(Math.round(cap), Math.round(b.face * 1.5 * heat));
    s.a.log.unshift('后排有人把 07号 的牌子立了起来');
  }

  /* 和了之后偶尔递信：这车有看头 */
  if(r.tip && s.idx === 0){
    r.tip = 0; b.heat = Math.min(1.1, heat + 0.12); B.save();
  }
}

/* 你举牌，他咬住：抢价战的核心 */
var origBid = LOT.bid;
LOT.bid = function(){
  var s0 = lotState();
  var prev = (s0 && s0.a) ? s0.a.price : null;
  origBid();
  try{
    var s = lotState(); if(!s || !s.a || s.a.done) return;
    var a = s.a, r = state();
    if(prev === null || a.price === prev) return;   /* 没举成（钱不够等），战况不升级 */
    a.__pBid = true;
    if(typeof a.rivalIdx !== 'number' || a.rivalIdx < 0) return;
    var ai = a.ais[a.rivalIdx]; if(!ai || ai.out) return;
    var step = Math.max(20, Math.round(a.price * 0.06 / 10) * 10);
    var cap  = a.b.face * (r.hard ? 1.85 : (r.grudge >= 3 ? 1.7 : 1.45)) * (a.b.heat || 1);
    var target = a.price + step;
    var p = a.b.snipe ? 0.9 : (r.peace ? 0.15 : AGGRO + Math.min(0.25, r.grudge * 0.06));
    if(Math.random() < p && target <= cap && ai.reserve < target){
      ai.reserve = target;        /* 他不缺钱，他是不想让你拿走 */
    }
  }catch(e){ console.error('[rival:bid]', e); }
};

/* ===================== 记账：谁赢了，账都记下 ===================== */
var origRender = window.renderAuction;
window.renderAuction = function(){
  var r0 = origRender.apply(this, arguments);
  try{ settle(); paintExtra(); }catch(e){ console.error('[rival:render]', e); }
  return r0;
};

function settle(){
  var s = lotState(); if(!s || !s.a || !s.a.done || s.a.__rc) return;
  var a = s.a; a.__rc = true;
  var r = state();

  /* 冷场捡漏跟老周没关系，先记（冷场他不下场，rivalIdx 是 -1） */
  if(a.won && a.b && a.b.heat < 0.62) r.steals++;

  if(typeof a.rivalIdx !== 'number' || a.rivalIdx < 0){ B.save(); return; }
  if(a.won){
    r.wins++;
    r.grudge = Math.min(6, r.grudge + 1);   /* 输给生面孔，他记住了 */
    if(a.b.snipe && a.price >= a.b.face * 1.05){
      B.toast('落槌 ' + Math.round(a.price / Math.max(1, a.b.face) * 100) / 100 + ' 倍图录——这口价里，有一半是替老周付的');
    }
  } else if(a.winner === '老周'){
    r.losses++;
    if(a.__pBid) r.grudge = Math.min(6, r.grudge + 1);  /* 真抢过才记仇；你放手他买走，不算 */
  }
  B.save();
}

/* ===================== 场内注入：底图 / 老陈提点 ===================== */
/* paint 是 lot 的内部函数包不到：盯住场景重绘，重绘完补教 卡和底图 */
var moPend = 0;
var mo = ('MutationObserver' in window) ? new MutationObserver(function(){
  if(moPend) return;
  moPend = setTimeout(function(){ moPend = 0; try{ paintExtra(); }catch(e){} }, 60);
}) : null;

function paintExtra(){
  var scene = document.getElementById('scene-auction'); if(!scene) return;
  var hall = scene.querySelector('.hall'); if(!hall) return;
  try{ settle(); }catch(e){}                  /* timer 落槌不走 renderAuction，在这里补结账 */

  /* 拍场底图：旧图压暗，只留一点轮廓，不抢字 */
  try{
    if(typeof IMG !== 'undefined' && IMG.stage){
      hall.style.backgroundImage = 'linear-gradient(rgba(24,18,11,.88), rgba(17,12,8,.96)), url(' + IMG.stage + ')';
      hall.style.backgroundSize = 'cover';
      hall.style.backgroundPosition = 'center 28%';
    }
  }catch(e){}

  var s = lotState(); if(!s) return;
  var a = s.a, t = tips();

  /* 首次冷场：老陈提点（跟着这一场，别一闪就没） */
  if(a && !a.done && a.b && a.b.heat < 0.62 && !t.cold){
    t.cold = 1; a.__tc = 1; B.save();
  }
  if(a && a.__tc && !hall.querySelector('.rteach')){
    injectTeach(hall, '老陈提点 · 冷场',
      '今天这车没人捧。牌立不起来不是坏事——他们心理价压不过起拍价，' +
      '按起拍价出价，落槌就是你的。别嫌货冷，行里赚钱全靠冷场。');
  }
  /* 首次流拍：行里的话 */
  if((s.pass||0) >= 1 && !t.pass){
    t.pass = 1; B.save();
    injectTeach(hall, '行里的话 · 流拍',
      '三声没人应，货就撤了，这一件不算你的，也不扣钱。' +
      '流拍的车多数是热场里的冷货——贵，没人抬。真捡漏要去冷场里等。');
  }
  /* 首次被抢：认认人 */
  if(a && !a.done && a.b && a.b.snipe && !t.snipe){
    t.snipe = 1; a.__ts = 1; B.save();
  }
  if(a && a.__ts && !hall.querySelector('.rteach')){
    injectTeach(hall, '行里的话 · 有人跟你抢',
      '07号 老周，行里叫他周扒皮。他不是真想要这车货，' +
      '他是不想让你顺顺当当拿走。抢这种车之前，先想想图录价——过了线就撒手。');
  }
  /* 首次入仓：待拆仓规矩 */
  if((s.batches||[]).length >= 1 && !t.box){
    t.box = 1; B.save();
    injectTeach(hall, '行里的话 · 待拆仓',
      '整批拉的货按「批」占格：一批一格，拆开一件不腾格，拆空了才还格。' +
      '要腾地方，就拆一批，或者整批七折转手。');
  }
}

function injectTeach(hall, title, text){
  if(hall.querySelector('.rteach')) return;
  var d = document.createElement('div');
  d.className = 'rteach';
  d.innerHTML = '<b>' + title + '</b><span>' + text + '</span>';
  hall.appendChild(d);
}

/* 教学卡样式：铜线暗卡，不起眼，但看得清 */
(function(){
  var st = document.createElement('style');
  st.textContent =
    '.rteach{margin:10px 12px 2px;padding:9px 12px;border-left:2px solid #b3893f;' +
    'background:rgba(179,137,63,.07);font-size:11.5px;line-height:1.8;color:#b3a888}' +
    '.rteach b{display:block;font-size:10.5px;letter-spacing:2px;color:#d8b45c;margin-bottom:3px}' +
    '.rteach span{color:#a89a7e}';
  document.head.appendChild(st);
})();

/* ===================== 账房弹窗（小院「门楣 · 账房」进入） =====================
   页面里不再塞「玩法手册」「账房」整卡：手册入口在小院「屋里」，账房在这里。 */
window.openLedgerPanel = function(){
  try{
    ledgerFlush();   /* 先结当日现金变动，账房打开就能看到最新累计 */
    var r = state(), s = lotState() || {}, L = B.state('ledger');
    var c = B.state('chen');
    var bonds = (B.state('fate').bonds || {});
    var bl = [], k;
    for(k in bonds){ if((bonds[k].lv||0) >= 1) bl.push(bonds[k].n + '（' + '●'.repeat(Math.min(3, bonds[k].lv)) + '）'); }

    B.panel(
      '<div class="card sec" style="text-align:left"><div class="sec-h"><b>账房</b></div><div class="sec-b">' +
        '<div class="statgrid">' +
          '<div class="sg"><b style="color:#7fbf95">' + money(L.in||0) + '</b><span>累计进账</span></div>' +
          '<div class="sg"><b style="color:#c46a5a">' + money(L.out||0) + '</b><span>累计支出</span></div>' +
          '<div class="sg"><b>' + money((L.in||0) - (L.out||0)) + '</b><span>净流水</span></div>' +
          '<div class="sg"><b>' + (s.won||0) + '</b><span>拍下批次</span></div>' +
          '<div class="sg"><b>' + (s.pass||0) + '</b><span>流拍让手</span></div>' +
          '<div class="sg"><b>' + (r.steals||0) + '</b><span>冷场捡漏</span></div>' +
        '</div>' +
        '<p class="sub" style="margin:8px 0 0">交情：' + (bl.length ? bl.join('、') : '还没记下谁的人情') + '</p>' +
        '<p class="sub" style="margin:4px 0 0">老陈：' + (c.met ? '认识了' + (c.lv||0) + ' 分交情' + ((c.lv||0) >= 2 ? '，肯给你递话' : '') : '还没通过姓名') +
          ' · 老周：' + (r.met ? (r.peace ? '和了，面子上过得去' : '结着' + r.grudge + ' 分怨') + '，你 ' + r.wins + ' 胜 ' + r.losses + ' 负' : '还没照过面') + '</p>' +
        (s.unlocked ? '' : '<p class="sub" style="margin:4px 0 0">拍下批次 / 流拍让手 / 冷场捡漏是整批拍卖的账，净资产满 3 万、老陈带你开张后才开始记。</p>') +
      '</div></div>' +
      '<button class="btn ghost" style="margin-top:10px" onclick="closeMask()">合上</button>'
    );
  }catch(e){ console.error('[rival:ledger]', e); }
};

/* 手册：书册式弹窗——一页目录、每页两节，翻页看，不用滚 */
var MAN = [
  ['这游戏在玩什么', '你守着园区里一间驿站起家：拆包裹、举牌、囤货、捐博物馆。' +
    '钱从信息差里来——别人不知道箱子里是什么，你知道一点，敢下手，就赚。' +
    '没有失败判负，只有越滚越大的净资产，和一路记下的人情与怨。'],
  ['每天做什么', '驿站每天到 9 个包裹，拆开是货，货能卖能囤能捐。' +
    '行情每天变，卖出价跟着行情走；拍卖行隔几天开一次市。' +
    '点「打烊」过一天，日更的数都在那晚刷新。'],
  ['拍卖行 · 单件', '单件拍卖看三样：图录价、起拍价、有没有人跟你抢。' +
    '没人抢就按起拍价拿；有人抢先想清楚这东西值不值。' +
    '买到手可以自用、转卖、捐博物馆（同名不重复收）。'],
  ['整批盲拍（老陈的门路）', '净资产 3 万后老陈请你上台：一车一车拍，不拆封、不看内容，' +
    '只知道<b class="bk-b">件数、品类构成、起拍、均价</b>。均价 = 起拍 ÷ 件数，是判断值不值的关键锚点。' +
    '拍下后三选：<b class="bk-b">当场拆</b>（逐件处置：卖 / 存 / 捐）、<b class="bk-b">拉回待拆仓</b>（按批占 1 格）、<b class="bk-b">整批转手</b>（七折，稳但薄）。'],
  ['冷场与流拍', '每车货有冷热。冷场（约两成）：对手心理价压不过起拍价，' +
    '无人出价，老陈数「一次、两次、三次」，三声没人应就<b>流拍</b>——货撤了，不扣钱。' +
    '冷场是按起拍价捡漏的地方；热场要小心，对手抢着出价，价格容易抬过图录。'],
  ['老陈', '收摊以后在巷口喝茶的那个人。认识他之后：他有时透货（下一场有冷车），' +
    '能借到钱也能借出去（到日子连本带息还），交情够了他会替你说话。' +
    '拍场里他偶尔凑过来私语——冷热、真伪，他只提点，不打包票。'],
  ['老周（07号）', '每一场都坐在后排的那个人。你赢他，他记怨；怨深了，' +
    '他专门跟你抢，抢到你多花一倍才撒手。放风声、抬价、使绊子都干得出来。' +
    '结怨到头会有个台阶——摆一桌酒，和，或者继续硬碰。不想结怨，第一次见面客气点。'],
  ['人情', '帮过的人记在账上：李姐、老张、小满、沈先生。' +
    '交情两层以上，你遭难时会有人替你出头（博物馆后窗、假货举报都有用）。' +
    '受过恩不表示，交情就凉了；装作不知道，直接清零。'],
  ['库房与待拆仓', '私人库房存单件，扩容每次 +2 格，越扩越贵。' +
    '待拆仓存整批，一批一格，拆一件不腾格，拆空才还。' +
    '两个仓分开算，别指望互相腾地方。'],
  ['博物馆与地图', '捐藏品换日票收入，集齐套装有永久出售加成，同名不重复收。' +
    '地图按净资产解锁，越贵的图货越好、坑也越多。'],
  ['交易所', '净资产 15 万、开到第 6 张图后解锁。股票：一天 12 个盘口（早/午/尾各 4），走完自动收盘，' +
    '收盘后不能交易；想提前打烊，剩下的盘口也会按收盘价一次性走完，躲不掉。' +
    '买卖按实时价成交，另有佣金、印花税和冲击成本；大单会推动现价（钱够大能拉抬或砸盘），T+0 当日可卖。' +
    '板块有资金流向：净流入的板块个股更容易走强，顺着资金做短线比逆势猜底胜率高；机构（北向/量化/公募/游资）也会在里面抢筹派发。' +
    '主板涨跌停 ±10%，戴 *ST 帽的只有 ±5%；收盘价连续三天低于 1 元会被停牌、终止上市，清算只按最后价格的 12% 兑付。' +
    '基金：净值日终更新，每日一次申赎。房产：吃租金，会空置。' +
    '「今日看板」看大盘、涨跌家数和涨跌幅榜。钱压在里面，净资产照算，但也会蒸发。' +
    '海外通：净资产 100 万开港通买港股红利——波动小，每年分红日按持股发息；净资产 500 万开美通买美股科技——波动大，长期向上。' +
    '分红日就是每 365 天的生日当天，拿满一年才领得到息；「吃息一族」称号港美股手续费 8 折。'],
  ['岁月 · 纪念册', '主角 22 岁接手快递站，每 365 天过一次生日：年岁涨一岁，年轻时收家里的红包，立业之后轮到你给家里包。' +
    '小院「偏房 · 纪念」开纪念册：八档一次性纪念，各有截止日，错过就永远错过，只有重开新档才有第二次机会。' +
    '陪店走过整年还有称号：守店一年、三年老仓、五年守望。生活里也有零碎事：妈妈来电、老同学婚礼、相亲、体检——过什么年纪，遇什么事。'],
  ['主题展', '博物馆页可以办「主题展」：把馆里四件有来路的东西凑成一条线，花一笔布展费，展期 30 天。' +
    '展期内门票最高涨八成，闭展后门票永久加 5%~10%，还会留下一段故事。四个展：一九九八年的行李、厂里的最后一批、一桌人的体面、没人要的东西。' +
    '跟「套装」不是一回事——套装看的是你手上有什么，展看的是你馆里摆着什么。'],
  ['街区 · 片区', '街区人气会变：卖东西的价钱跟着乘。人气由老街改造、老周的事和别人对你的看法决定，不是固定值。' +
    '第 90 天有片区承包竞标，6 万保证金换独家，之后每天落一笔派件费，每年生日交 6 万承包费。' +
    '第 120 天老街要「微更新」：牵头出 8 万，施工一个月人气掉到六成，完工后长期涨两成多、房租也涨；' +
    '领 15 万补偿搬走，这条街往后就不是原来那条了。老周要是出了事，你还有一次机会决定怎么对他。'],
  ['收山', '净资产滚到一亿，行里会给你办一桌收山酒。' +
    '结一张总账，之后想接着干就接着干，想留个档新开一局也随你。']
];
var BOOK_PER = 2;

function manual(){
  var st = window.__book = window.__book || { page: 0 };
  st.per = BOOK_PER;
  st.total = Math.ceil(MAN.length / st.per);
  st.paint = function(){
    var body = document.getElementById('book-body');
    if(!body) return;
    if(st.page <= 0){
      body.innerHTML = '<div class="bk-toc">' + MAN.map(function(s, i){
        return '<button class="bk-mi" onclick="__book.go(' + (Math.floor(i / st.per) + 1) + ')">' +
          '<i class="bk-mi-i">' + (i + 1) + '</i><span class="bk-mi-s">' + s[0] + '</span></button>';
      }).join('') + '</div>';
    } else {
      var from = (st.page - 1) * st.per;
      body.innerHTML = MAN.slice(from, from + st.per).map(function(s, i){
        return '<div class="bk-sec"><div class="bk-h"><i class="bk-h-i">' + (from + i + 1) + '</i>' + s[0] + '</div>' +
          '<p class="bk-p">' + s[1] + '</p></div>';
      }).join('');
    }
    var pg = document.getElementById('book-pg');
    if(pg) pg.textContent = st.page <= 0 ? '目录' : st.page + ' / ' + st.total;
    var pv = document.getElementById('book-prev'), nx = document.getElementById('book-next');
    if(pv) pv.disabled = st.page <= 0;
    if(nx) nx.disabled = st.page >= st.total;
    body.classList.remove('flip'); void body.offsetWidth; body.classList.add('flip');
  };
  st.go = function(p){
    st.page = Math.max(0, Math.min(p, st.total));
    st.paint();
  };
  st.page = 0;
  B.panel(
    '<div class="book">' +
      '<div class="bk-top"><b class="bk-top-b">行里手册</b><span class="bk-top-s">老城西仓 · 内规</span></div>' +
      '<div class="bk-body" id="book-body"></div>' +
      '<div class="bk-foot">' +
        '<button class="bk-nav" id="book-prev" onclick="__book.go(__book.page-1)">‹ 上一页</button>' +
        '<button class="bk-pg" id="book-pg" onclick="__book.go(0)">目录</button>' +
        '<button class="bk-nav" id="book-next" onclick="__book.go(__book.page+1)">下一页 ›</button>' +
      '</div>' +
    '</div>' +
    '<button class="btn ghost" style="margin-top:10px" onclick="closeMask()">合上</button>'
  );
  st.paint();
}

/* 书册样式：米绢纸页 + 朱红章节印 + 装订线 */
(function(){
  var st = document.createElement('style');
  st.textContent =
    '.book{background:#efe5d0;color:#3a3126;border-radius:3px;position:relative;overflow:hidden;' +
      'border:1px solid #c9b692;text-align:left;box-shadow:0 3px 14px rgba(0,0,0,.4),inset 0 0 56px rgba(150,115,70,.14)}' +
    '.book::before{content:"";position:absolute;left:0;top:0;bottom:0;width:7px;pointer-events:none;' +
      'background:linear-gradient(90deg,rgba(110,80,45,.3),rgba(110,80,45,.05))}' +
    '.bk-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:12px 15px 8px 18px;' +
      'border-bottom:1px solid rgba(140,110,70,.32)}' +
    '.bk-top b{font-size:14px;letter-spacing:2px;color:#5a4326;font-family:"Songti SC","STSong",serif}' +
    '.bk-top span{font-size:9.5px;color:#9c8764;letter-spacing:1px}' +
    '.bk-body{min-height:300px;padding:12px 15px 6px 18px}' +
    '.bk-body.flip{animation:bkf .2s ease-out}' +
    '@keyframes bkf{from{opacity:.35;transform:translateX(3px)}to{opacity:1;transform:none}}' +
    '.bk-toc{display:grid;grid-template-columns:1fr 1fr;column-gap:12px}' +
    '.bk-mi{display:flex;align-items:center;gap:7px;padding:8px 2px;background:none;border:none;' +
      'border-bottom:1px dashed rgba(140,110,70,.3);color:#4a3a24;font-size:11.5px;text-align:left;' +
      'cursor:pointer;font-family:inherit;line-height:1.3}' +
    '.bk-mi i{font-style:normal;flex:none;width:16px;height:16px;border:1px solid #b8452c;color:#b8452c;' +
      'font-size:9px;display:flex;align-items:center;justify-content:center;border-radius:2px}' +
    '.bk-mi:active{background:rgba(160,120,70,.12)}' +
    '.bk-sec{margin:0 0 13px}' +
    '.bk-h{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:700;color:#4a3318;margin-bottom:4px}' +
    '.bk-h i{font-style:normal;flex:none;width:17px;height:17px;border-radius:50%;background:#b8452c;color:#f6efe3;' +
      'font-size:9.5px;font-weight:400;display:flex;align-items:center;justify-content:center}' +
    '.bk-sec p{margin:0;font-size:12px;line-height:1.95;color:#4d4132}' +
    '.bk-sec b{color:#6a4520}' +
    '.bk-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;' +
      'padding:8px 13px 10px 16px;border-top:1px solid rgba(140,110,70,.32);background:rgba(160,125,75,.07)}' +
    '.bk-nav{border:none;background:none;color:#7a5a2e;font-size:11.5px;padding:5px 3px;' +
      'cursor:pointer;font-family:inherit}' +
    '.bk-nav:disabled{opacity:.28}' +
    '.bk-pg{border:1px solid rgba(140,110,70,.45);background:rgba(255,250,235,.55);border-radius:3px;' +
      'color:#7a5a2e;font-size:10px;padding:3px 9px;cursor:pointer;font-family:inherit;letter-spacing:1px}';
  document.head.appendChild(st);
})();

function manSec(t, d){
  return '<div style="margin:0 0 12px"><b style="color:#d8b45c;font-size:12.5px">' + t + '</b>' +
         '<p class="sub" style="line-height:1.9;margin:3px 0 0">' + d + '</p></div>';
}

/* ===================== 收山结算 ===================== */
var NW_END = 100000000;   /* 收山线：一亿。利滚利比体感快，三百万太早收摊 */
function endcheck(){
  var s = B.S; if(!s || s.mods && s.mods.endgame) return;
  if(B.netWorth() < NW_END) return;
  if(!s.mods) s.mods = {};
  s.mods.endgame = { seen: B.day }; B.save();
  var r = state(), L = B.state('ledger'), lot = lotState() || {};
  var c = B.state('chen');
  whenClear(function(){
    B.panel(
      '<div class="card notice" style="text-align:left">' +
        '<div style="font-size:10.5px;letter-spacing:2px;color:#d8b45c;margin-bottom:7px">收山</div>' +
        '<h3 style="margin:0 0 9px">行里给你摆了一桌</h3>' +
        '<p class="sub" style="line-height:1.95;margin:0 0 10px">' +
          '第 ' + B.day + ' 天，净资产 ' + money(B.netWorth()) + '。老陈说：这个数，够收山了。</p>' +
        '<div class="statgrid" style="margin-bottom:12px">' +
          '<div class="sg"><b>' + money(L.in||0) + '</b><span>累计进账</span></div>' +
          '<div class="sg"><b>' + money(L.out||0) + '</b><span>累计支出</span></div>' +
          '<div class="sg"><b>' + (S.unboxCount||0) + '</b><span>拆过的箱</span></div>' +
          '<div class="sg"><b>' + (lot.won||0) + '</b><span>拍下车次</span></div>' +
          '<div class="sg"><b>' + (r.wins||0) + ' : ' + (r.losses||0) + '</b><span>对老周战绩</span></div>' +
          '<div class="sg"><b>' + (c.met ? '有' : '无') + '</b><span>老陈这份交情</span></div>' +
        '</div>' +
        '<button class="btn" onclick="__rival.stay()">这行还没干够，接着来</button>' +
        '<button class="btn ghost" onclick="__rival.restartAsk()">留个档，新开一局</button>' +
      '</div>'
    );
  });
}
function stay(){ B.close(); }
function restartAsk(){
  B.panel(
    '<div class="card notice" style="text-align:left">' +
      '<h3 style="margin:0 0 9px">新开一局</h3>' +
      '<p class="sub" style="line-height:1.9;margin:0 0 14px">' +
        '当前进度会先自动存档。新开局将重新求签，从驿站重新开始。</p>' +
      '<button class="btn" onclick="__rival.doRestart()">新开一局</button>' +
      '<button class="btn ghost" onclick="__rival.stay()">继续经营</button>' +
    '</div>'
  );
}
function doRestart(){ B.close(); try{ resetGame(); }catch(e){ try{ location.reload(); }catch(e2){} } }

/* ===================== 注册 ===================== */
G.reg('rival', {
  init: function(){
    if(mo){
      var sc = document.getElementById('scene-auction');
      /* paint 现在走增量更新，只有盯子树才能在教学时机收到通知 */
      if(sc) mo.observe(sc, { childList: true, subtree: true });
    }
    window.__rival = {
      state: function(){ return state(); },
      introPick: introPick, done: done,
      manual: manual, stay: stay, restartAsk: restartAsk, doRestart: doRestart
    };
  },
  tick: function(){
    try{
      var s = lotState();
      /* 第一车到手，老周就该照面了。弹窗被占就先排着，哪天腾出来哪天上 */
      if(s && (s.won||0) >= 1 && !state().intro && !introQ){
        introQ = true;
        whenClear(function(){ introQ = false; if(!state().intro) intro(); });
        return;
      }
      endcheck();
    }catch(e){ console.error('[rival:tick]', e); }
  },
  render: function(){ try{ paintExtra(); }catch(e){} }
});

})();

/* ---------- 模块层收尾：首屏 renderAll 跑在模块包装安装之前 ----------
   主脚本在所有 <script> 块解析完之前就调了 renderAll，拍卖行景是
   包装安装前画的——整批盲拍入口首进不显示，切走再回来才出来。
   这里在全部模块注册完之后补一次重绘，只此一次。 */
(function(){
  var B = window.Bridge;
  setTimeout(function(){
    try{ if(B && B.ready && typeof window.renderAll === 'function') window.renderAll(); }
    catch(e){ console.error('[mods:repaint]', e); }
  }, 0);
})();

})();