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

/* ============================================================
   V4.28 拍场 · 整批盲拍
   一场三件，逐件上拍。主持人老陈报幕，冷场会流拍。
   拍中三选：当场拆 / 拉回待拆仓 / 整批转手。
   拆出来的真品逐件问去处：卖、存库房、捐博物馆。
   独立模块：包装 renderAuction，旧函数体 0 行改动。
   ============================================================ */
(function(){
  var G = window.G, B = window.Bridge;
  if(!G || !B) return;

  var KEY = 'lots';

  /* ================= 配置 ================= */
  var C = {
    packRate:  1.36,          /* 整批货的加价倍率，用来反推单件成本 */
    startRate: 0.60,          /* 起拍 = 图录 × 0.6 */
    resell:    0.70,          /* 整批转手按图录的七折 */
    reserve:   [0.66, 0.78, 0.90, 1.00, 1.10],   /* 四个对手的心理价 / 图录 */
    heatLow:   0.50,          /* 冷场时的场子热度 */
    heatHigh:  1.10,
    coldRate:  0.18,          /* 一车货里有多少比例是冷场 */
    capBase:   4, capStep: 2, capCost: 6000, capGrow: 1.8,
    unlockNW:  30000,
    perFair:   3,             /* 一场放几件 */
    openProb:  0.62,          /* 有人抢在你前面开口的概率 */
    beatMs:    2800           /* 老陈数一次的间隔 */
  };
  window.LOT_CFG = C;

  var HOST  = '陈守拙';
  var AIS = [
    { n:'老周',     no:'07', up:['这个价格可以。','我加价。','继续加。'] },
    { n:'阿珍',     no:'12', up:['我也出价。','我加价。','这个价格还行。'] },
    { n:'戴眼镜的', no:'23', up:['我再加一点。','不算贵。','我要了。'] },
    { n:'拎布包的', no:'31', up:['我加价。','我也试试。','还没到我的心理价位。'] },
    { n:'后排那位', no:'48', up:['我出价。','我要了。','我再出。'] }
  ];
  var HINTS = ['杂物','旧纸','疑似瓷','木器','铁件','布匹'];
  var SRC   = ['老城区清出来的','城东一户腾房的','拆迁那边收的','巷子深处一户人家端出来的','隔壁县收上来的'];
  var TAIL  = ['封条没动过','没开过箱','原封的，上头还带着灰','箱子都没翻过'];
  var CHASE = ['这个价格，还有加价的吗？','还有出价更高的吗？','没有人再加价了吗？','还有出价的吗？'];
  var CD    = ['一次','两次'];
  var CALL  = ['下一件。看号，不拆封。','这一车只走一遍，看好了。','号牌拿稳，起价不高。','箱子没动过，出价前自己看清楚。'];

  function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
  function ri(a,b){ return a + Math.floor(Math.random()*(b-a+1)); }
  function uid(){ return 'L' + Date.now().toString(36) + Math.floor(Math.random()*46656).toString(36); }
  function m(n){ return money(n); }
  function shuffle(a){
    for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; }
    return a;
  }

  /* ================= 状态 ================= */
  var st = null;
  function state(){
    st = B.state(KEY);
    if(st.mode !== 'lot') st.mode = 'single';
    if(typeof st.cap !== 'number') st.cap = C.capBase;
    if(!Array.isArray(st.batches)) st.batches = [];
    if(st.unlocked !== true) st.unlocked = false;
    if(typeof st.won !== 'number') st.won = 0;
    if(typeof st.pass !== 'number') st.pass = 0;
    if(typeof st.idx !== 'number') st.idx = 0;
    if(!Array.isArray(st.res)) st.res = [];
    if(st.phase !== 'sold' && st.phase !== 'end') st.phase = 'ready';
    if(st.deal === undefined) st.deal = null;
    return st;
  }
  function save(){ try{ B.save(); }catch(e){} }
  function ti(){ var n = B.netWorth(); return n < 150000 ? 0 : (n < 600000 ? 1 : 2); }

  /* 老陈的交情：0 没认识 / 1 认得 / 2 肯跟你透话 */
  function chenLv(){
    var c = B.state('chen');
    return c.met ? (c.lv || 0) : 0;
  }

  /* ================= 定时器（不落存档） ================= */
  var T = [];
  function clearT(){ for(var i=0;i<T.length;i++) clearTimeout(T[i]); T = []; }
  function after(fn, ms){ T.push(setTimeout(fn, ms)); }

  /* ================= 批次 ================= */
  function hintOf(n){
    var pool = shuffle(HINTS.slice()), hint = [], left = n, k;
    while(left > 0 && pool.length){
      k = Math.min(left, ri(1,3));
      hint.push(pool.pop() + ' ' + k);
      left -= k;
    }
    if(left > 0) hint.push('杂物 ' + left);
    return hint.join(' · ');
  }

  function rollBatch(){
    var t = ti(), cc = [[3,4],[4,5],[5,7]][t], n = ri(cc[0], cc[1]);
    var nw = Math.max(8000, B.netWorth());
    var face = Math.round(nw * (0.20 + Math.random()*0.07) * (0.88 + Math.random()*0.26) / 10) * 10;
    face = Math.max(1200, face);
    var unit  = Math.max(60, Math.round(face / (n * C.packRate)));
    var start = Math.round(face * C.startRate / 10) * 10;
    /* 场子热度：冷场没人愿意举牌，热场一路顶上去 */
    var heat = (Math.random() < C.coldRate)
      ? (C.heatLow + Math.random()*0.12)
      : (0.74 + Math.random()*(C.heatHigh - 0.74));

    var b = { id:uid(), n:n, tot:n, unit:unit, face:face, start:start, heat:heat,
              map:B.S.map, at:B.day, loot:[], tv:0, gem:false,
              hint:hintOf(n), src:pick(SRC), tail:pick(TAIL) };

    /* 货在落槌前就定死了：拆一件和全拆，出来的东西一样 */
    var i, L, v, mx = 0;
    for(i=0;i<n;i++){
      L = genBoxLoot(unit, b.map);
      b.loot.push(L);
      v = valueOf(L, b);
      b.tv += v;
      if(v > mx) mx = v;
    }
    b.gem = (mx >= (b.tv / Math.max(1,n)) * 2.2) && (mx >= face * 0.35);
    return b;
  }

  function todayLots(){
    var s = state(), day = B.day, mp = B.S.map;
    if(s.day !== day || s.map !== mp || !Array.isArray(s.today) || !s.today.length){
      s.today = []; s.res = [];
      for(var i=0;i<C.perFair;i++) s.today.push(rollBatch());
      /* 老陈在茶馆里透的那一车：压成冷场，起拍价就能拿走 */
      var ck = B.state('chen');
      if(ck.tip && s.today.length){
        ck.tip = 0;
        s.today[0].heat = 0.52; s.today[0].told = true;
        try{ B.save(); }catch(e){}
      }
      s.day = day; s.map = mp; s.idx = 0; s.phase = 'ready'; s.a = null;
      clearT();
      save();
    }
    return s.today;
  }

  function curLot(){
    var s = state(), list = todayLots();
    while(s.idx < list.length && !list[s.idx]) s.idx++;
    if(s.idx >= list.length){ s.phase = 'end'; save(); return null; }
    return list[s.idx];
  }

  /* ================= 出价 ================= */
  function stepOf(a, p){
    p = (typeof p === 'number') ? p : a.price;
    return Math.max(20, Math.round(p * 0.06 / 10) * 10);
  }
  function aliveCount(a){
    var n = 0, i;
    for(i=0;i<a.ais.length;i++) if(!a.ais[i].out) n++;
    return n;
  }
  function tagOf(ai){ return ai.no + '号 ' + ai.n; }

  function begin(){
    var s = state();
    if(s.a) return;
    var b = curLot(); if(!b) return;

    var pool = shuffle(AIS.slice()), ais = [], i;
    for(i=0;i<4;i++){
      ais.push({ n:pool[i].n, no:pool[i].no, lines:pool[i].up, out:false,
                 reserve: Math.round(b.face * C.reserve[i] * b.heat * (0.94 + Math.random()*0.12)) });
    }
    var best = 0;
    for(i=0;i<ais.length;i++) if(ais[i].reserve > best) best = ais[i].reserve;

    clearT();
    s.a = {
      b:b, price:b.start, base:b.start, aiPrice:0, anyBid:false,
      leader:-2, ais:ais, busy:false, done:false, won:false, winner:'',
      lastIdx:-1, log:[], pass:false, playerIn:true, passed:false,
      cd:0, chase:'', hammer:'',
      host: pick(CALL),
      willOpen: (best >= b.start) && (Math.random() < C.openProb),
      openAt: 420 + Math.floor(Math.random()*900)      /* 比人快一步：别每次都让玩家先举 */
    };
    save(); paint(); arm(s.a, 2400);
    if(s.a.willOpen) after(function(){ openByAI(s.a); }, s.a.openAt);
  }

  /* 对手先开口：把底价顶上去，逼你表态 */
  function openByAI(a){
    if(!a || a.done || a.anyBid || st.a !== a) return;
    var cands = [], i;
    for(i=0;i<a.ais.length;i++) if(!a.ais[i].out && a.ais[i].reserve >= a.base) cands.push(i);
    if(!cands.length) return;
    var idx = whoBids(a, cands);
    a.price = a.base; a.leader = idx; a.aiPrice = a.base;
    a.anyBid = true; a.lastIdx = idx; a.cd = 0; a.busy = false;
    a.log.unshift(tagOf(a.ais[idx]) + ' 举牌 · ' + m(a.base));
    a.chase = '有人出价了，还有加价的吗？';
    a.host = tagOf(a.ais[idx]) + ' 出价，' + m(a.base) + '。';
    save(); paint();
    /* 场子热的时候，底下立刻有人接第二口——不是只有你一个人在举 */
    if(Math.random() < 0.55){
      var q = [], j;
      for(j=0;j<a.ais.length;j++) if(!a.ais[j].out && j !== idx && a.ais[j].reserve >= a.base + stepOf(a)) q.push(j);
      if(q.length) after(function(){
        if(!a || a.done || st.a !== a) return;
        var k = q[Math.floor(Math.random()*q.length)];
        var nx = a.price + stepOf(a);
        a.price = nx; a.leader = k; a.aiPrice = nx; a.lastIdx = k;
        a.log.unshift(tagOf(a.ais[k]) + ' · ' + pick(a.ais[k].lines) + ' ' + m(nx));
        a.chase = '又有人加价。';
        a.host = '加价到 ' + m(nx) + '。';
        save(); paint();
      }, 620);
    }
    arm(a, 3000);
  }

  /* 老陈数数：没人应就流拍，有人应就落槌。
     每次重新起拍都换一个号，旧的那条链自己作废，不会两条一起数。 */
  function arm(a, delay){
    var my = a.arm = (a.arm || 0) + 1;
    after(function(){
      if(!a || a.done || st.a !== a || a.arm !== my) return;
      a.cd = 0;
      a.host = a.anyBid
        ? (leadName(a) + '，' + m(a.price) + '，还有加价的吗？')
        : ('起拍 ' + m(a.base) + '，有人出价吗？');
      paint();
      beat(a, my);
    }, delay || C.beatMs);
  }

  function beat(a, my){
    after(function(){
      if(!a || a.done || st.a !== a || a.arm !== my) return;
      if(a.busy){ beat(a, my); return; }        /* 对手正在叫价，先等 */
      a.cd++;
      if(a.cd <= CD.length){
        a.host = a.anyBid
          ? (leadName(a) + '，' + m(a.price) + '，' + CD[a.cd - 1] + '。')
          : ('起拍 ' + m(a.base) + '，' + CD[a.cd - 1] + '。');
        save(); paint();
        beat(a, my);
        return;
      }
      finish();                                 /* 三声过，落槌或流拍 */
    }, C.beatMs);
  }

  function whoBids(a, list){
    var pool = [], i;
    for(i=0;i<list.length;i++) if(list[i] !== a.lastIdx) pool.push(list[i]);
    if(!pool.length) pool = list;
    if(pool.length === 1) return pool[0];
    var sorted = pool.slice().sort(function(x,y){ return a.ais[y].reserve - a.ais[x].reserve; });
    return Math.random() < 0.62 ? sorted[0] : pool[Math.floor(Math.random()*pool.length)];
  }

  function leadName(a){
    if(a.leader === -1) return '你';
    if(a.leader === -2) return '还没人出价';
    return a.ais[a.leader].no + '号 ' + a.ais[a.leader].n;
  }

  function playerBid(){
    var a = st.a;
    if(!a || a.busy || a.done) return;
    var wasLead = (a.leader === -1);         /* 这本就是你的价，再举就是自己往上抬 */
    a.playerIn = true;                       /* 放下过牌子也能再举 */
    var nx = a.price + stepOf(a);
    if(B.S.money < nx){ B.toast('现金不足'); return; }
    a.busy = true; a.pass = false; a.cd = 0;
    a.price = nx; a.leader = -1; a.anyBid = true;
    a.log.unshift('你举牌 · ' + m(nx));
    a.chase = '';
    a.host = wasLead
      ? ('你追加出价到 ' + m(nx) + '。还有加价的吗？')
      : ('你出价 ' + m(nx) + '。还有加价的吗？');
    save(); paint();
    setTimeout(function(){ aiRespond(a); }, 700);
  }

  function playerPass(){
    var a = st.a;
    if(!a || a.busy || a.done || !a.playerIn) return;
    a.playerIn = false; a.pass = true; a.busy = true; a.cd = 0;
    if(a.leader === -1){                       /* 举过的牌收回，这一口作废 */
      a.leader = -2;
      a.log.unshift('你撤回了出价');
    } else {
      a.log.unshift('你放下牌子');
    }
    save(); paint();
    setTimeout(function(){ aiWar(a); }, 620);
  }

  /* 玩家出价后，让一个人接一口；偶尔两个人连着抢 */
  function aiRespond(a){
    if(!a || a.done) return;
    function step(){
      if(!a || a.done) return;
      var cands = [], i;
      for(i=0;i<a.ais.length;i++){
        if(a.ais[i].out) continue;
        if(a.ais[i].reserve >= a.price + stepOf(a)) cands.push(i);
      }
      if(!cands.length){ a.busy = false; save(); paint(); arm(a, 2400); return; }

      var idx = whoBids(a, cands);
      var nx = a.price + stepOf(a);
      a.price = nx; a.leader = idx; a.aiPrice = nx; a.anyBid = true; a.lastIdx = idx;
      a.log.unshift(tagOf(a.ais[idx]) + ' · ' + pick(a.ais[idx].lines) + ' ' + m(nx));
      a.chase = pick(CHASE);
      save(); paint();

      if(Math.random() < 0.3){
        setTimeout(step, 720);
      } else {
        a.busy = false; a.chase = ''; save(); paint();
        arm(a, 2600);
      }
    }
    setTimeout(step, 560);
  }

  /* 玩家退出后，剩下的人自己抢到底 */
  function aiWar(a){
    if(!a || a.done) return;
    var cands = [], i;
    for(i=0;i<a.ais.length;i++){
      if(!a.ais[i].out && a.ais[i].reserve >= a.price + stepOf(a)) cands.push(i);
    }
    if(!cands.length){ a.busy = false; finish(); return; }

    if(cands.length === 1){
      var only = cands[0];
      var px = a.anyBid ? Math.min(a.ais[only].reserve, a.price + stepOf(a)) : a.base;
      a.price = px; a.leader = only; a.aiPrice = px; a.anyBid = true;
      a.log.unshift(tagOf(a.ais[only]) + ' · ' + pick(a.ais[only].lines) + ' ' + m(px));
      a.chase = '';
      a.busy = false;
      save(); paint();
      setTimeout(function(){ finish(); }, 900);
      return;
    }

    var idx = whoBids(a, cands);
    var nx2 = a.anyBid ? a.price + stepOf(a) : a.base;
    a.price = nx2; a.leader = idx; a.aiPrice = nx2; a.anyBid = true; a.lastIdx = idx;
    a.log.unshift(tagOf(a.ais[idx]) + ' · ' + pick(a.ais[idx].lines) + ' ' + m(nx2));

    for(i=0;i<a.ais.length;i++){
      if(i !== idx && !a.ais[i].out && a.ais[i].reserve < nx2){
        a.ais[i].out = true;
        a.log.unshift(a.ais[i].no + '号 摇头，退出');
        break;
      }
    }
    a.chase = pick(CHASE);
    save(); paint();
    setTimeout(function(){ aiWar(a); }, 820 + Math.random()*520);
  }

  function finish(){
    var a = st.a; if(!a || a.done) return;
    clearT();
    var i;
    for(i=0;i<a.ais.length;i++){
      if(!a.ais[i].out && a.ais[i].reserve < a.price) a.ais[i].out = true;
    }
    a.done = true; a.busy = false; a.chase = ''; a.cd = 0;

    if(a.leader === -2){
      a.passed = true; a.won = false; a.winner = '流拍';
      a.hammer = '无人出价，流拍。';
      st.pass = (st.pass||0) + 1;
      a.host = '无人出价，流拍。下一件。';
    } else if(a.leader === -1){
      a.won = true; a.winner = '你';
      a.hammer = '落槌，归你。';
      a.host = '成交，' + m(a.price) + '，归你。';
    } else {
      a.won = false; a.winner = a.ais[a.leader].n;
      a.hammer = '落槌，' + a.ais[a.leader].no + '号 ' + a.winner + ' 拿走。';
      a.host = '成交，' + m(a.price) + '。';
    }
    st.phase = 'sold';
    st.res[st.idx] = a.passed ? 'pass' : 'sold';
    save();
    try{ sfx && sfx('coin'); }catch(e){}
    paint();
  }

  /* ================= 落槌之后 ================= */
  function take(kind){
    var s = state(), a = s.a;
    if(!a || !a.done || !a.won) return;
    if(B.S.money < a.price){
      B.toast('资金不足，已放弃该批');
      s.a = null; s.idx++; s.phase = 'ready'; save(); paint(); return;
    }
    if(kind === 'store' && s.batches.length >= s.cap){ B.toast('待拆仓满了，先腾一批'); return; }

    B.adjust(-a.price);
    var b = a.b;
    b.paid = a.price;                        /* 记成本：拆箱结果要跟这一笔比 */
    s.today[s.idx] = null;

    if(kind === 'flip'){
      var got = Math.round(b.face * C.resell / 10) * 10;
      B.adjust(got);
      s.a = null; s.idx++; s.phase = 'ready'; save();
      B.toast('整批转手，进账 ' + m(got));
      try{ renderAll(); }catch(e){ paint(); }
      return;
    }

    if(kind === 'store'){
      s.batches.push(b);
      s.won++;
      s.a = null; s.idx++; s.phase = 'ready'; save();
      B.toast(b.n + ' 件拉回待拆仓');
      try{ renderAll(); }catch(e){ paint(); }
      return;
    }

    s.a = null; s.idx++; s.phase = 'ready';
    s.won++;
    save();
    openWhole(b);
    try{ renderAll(); }catch(e){ paint(); }
  }

  function nextLot(){
    var s = state();
    clearT();
    s.a = null;
    s.idx = (s.idx || 0) + 1;
    s.phase = 'ready';
    save();
    try{ renderAll(); }catch(e){ paint(); }
  }

  /* ================= 拆箱 ================= */
  /* 把一条战利品换算成结果；silent=true 时不进旧物集，只用来估真值 */
  function toItem(L, b, silent){
    var mapName = (MAPS[b.map] || {}).name || '';
    if(!L) return { kind:'empty', cash:0, line:'空箱' };
    if(L.type === 'empty') return { kind:'empty', cash:0, line:'空箱，只有几层气泡膜' };
    if(L.type === 'junk'){
      var g = Math.round(L.base * sellMultJunk());
      return { kind:'junk', cash:g, line:'杂物【' + L.name + '】折现 ' + m(g) };
    }
    if(L.type === 'broken'){
      var g2 = (typeof brokenResale === 'function') ? brokenResale(L.cat, L.price || 0) : Math.round(fakeBaseOf(L.cat, 1, 0.15));
      return { kind:'broken', cash:g2, line:'磕坏的【' + L.cat.items[0] + '】折现 ' + m(g2) };
    }
    if(L.type === 'fake' || L.type === 'print'){
      var isP = (L.type === 'print');
      var nm = isP ? L.paint.name : (L.cat.items[0] + ' · 仿品');
      var bs = isP ? L.paint.v[0] : fakeBaseOf(L.cat, 1, 0.35);
      var g3 = Math.round(bs * sellMultJunk());
      return { kind:'fake', cash:g3, line:(isP ? '印刷品' : '仿品') + '【' + nm + '】折现 ' + m(g3) };
    }
    var name2, base2, art;
    if(L.type === 'paint'){
      var p = L.paint;
      name2 = p.name + ' · ' + p.painter + (p.status === '真迹' ? ' 真迹' : ' · ' + p.status);
      base2 = Math.round(int(p.v[0], p.v[1]) * (L.ps || 1));
      if(L.cap && base2 > L.cap) base2 = Math.round(L.cap * rnd(0.55,1) / 10) * 10;
      art = itemArt({ a:'fan', photo:'scroll' });
    } else {
      name2 = L.name + (L.era ? ' · ' + L.era : '');
      base2 = L.base;
      art = itemArt(L);
    }
    if(!silent){ try{ dexDiscover(name2); }catch(e){} }
    return { kind:'good', name:name2, base:base2, art:art, map:mapName, act:'', got:0 };
  }

  function valueOf(L, b){
    var r = toItem(L, b, true);
    return r.kind === 'good' ? (r.base || 0) : (r.cash || 0);
  }

  function rollInto(b, n){
    var s = state(), goods = [], cash = 0, junk = [], i, L, r;
    var share = b.paid ? Math.round(b.paid * n / Math.max(1, b.tot)) : 0;
    for(i=0;i<n && b.n>0;i++){
      L = (b.loot && b.loot.length) ? b.loot.shift() : genBoxLoot(b.unit, b.map);
      r = toItem(L, b);
      b.n--;
      if(r.kind === 'good') goods.push(r);
      else { cash += r.cash || 0; if(r.line) junk.push(r.line); }
    }
    if(cash > 0) B.adjust(cash);
    if(!s.deal) s.deal = { items:[], cash:0, junk:[], cost:0 };
    s.deal.items = s.deal.items.concat(goods);
    s.deal.cash += cash;
    s.deal.cost = (s.deal.cost || 0) + share;
    s.deal.junk = s.deal.junk.concat(junk).slice(-12);
    return { n:goods.length, cash:cash };
  }

  function openWhole(b){
    rollInto(b, b.n);
    save();
    dealPanel();
  }

  function unpackFrom(bi, all){
    var s = state(), b = s.batches[bi];
    if(!b || b.n <= 0) return;
    var n = all ? b.n : 1;
    rollInto(b, n);
    if(b.n <= 0) s.batches.splice(bi, 1);
    save();
    dealPanel();
    paint();
  }

  function dealAll(){
    var s = state(), d = s.deal;
    if(!d) return;
    var i, v = 0;
    for(i=0;i<d.items.length;i++){
      if(d.items[i].act) continue;
      v += Math.round(sellPrice(d.items[i].base));
      d.items[i].act = 'sold';
      d.items[i].got = Math.round(sellPrice(d.items[i].base));
    }
    if(v > 0) B.adjust(v);
    save();
    dealPanel();
  }

  function dealKeepAll(){
    var s = state(), d = s.deal;
    if(!d) return;
    var i, room = B.S.storeCap - B.S.store.length, kept = 0;
    for(i=0;i<d.items.length && room>0;i++){
      if(d.items[i].act) continue;
      B.S.store.push({ name:d.items[i].name, base:d.items[i].base, art:d.items[i].art, map:d.items[i].map, gift:1 });
      d.items[i].act = 'stored';
      room--; kept++;
    }
    save();
    if(kept < d.items.filter(function(x){ return !x.act; }).length) B.toast('库房只放得下 ' + kept + ' 件');
    dealPanel();
  }

  function itemSell(i){
    var s = state(), d = s.deal; if(!d) return;
    var it = d.items[i]; if(!it || it.act) return;
    var v = Math.round(sellPrice(it.base));
    it.act = 'sold'; it.got = v;
    B.adjust(v); save();
    dealPanel();
  }

  function itemKeep(i){
    var s = state(), d = s.deal; if(!d) return;
    var it = d.items[i]; if(!it || it.act) return;
    if(B.S.store.length >= B.S.storeCap){ B.toast('库房满了'); return; }
    B.S.store.push({ name:it.name, base:it.base, art:it.art, map:it.map, gift:1 });
    it.act = 'stored'; save();
    dealPanel();
  }

  function itemGive(i){
    var s = state(), d = s.deal; if(!d) return;
    var it = d.items[i]; if(!it || it.act) return;
    var ck;
    try{ ck = museumCheck({ name:it.name, base:it.base }); }catch(e){ ck = { st:'new' }; }
    if(ck.st !== 'new'){ B.toast('馆里已经有一件同名了'); return; }
    var tk = museumTicketOf(it.base, it.name);
    B.S.museum.push({ name:it.name, value:it.base, ticket:tk, art:it.art, swap:0, uniq:!!uniqOfName(it.name),
                      nw: it.nw != null ? it.nw : (uniqOfName(it.name) ? uniqCostOf(uniqOfName(it.name).k, it.base) : null) });
    it.act = 'donated'; it.got = tk;
    try{ commCheck(); }catch(e){}
    save();
    dealPanel();
  }

  function dealPanel(){
    var s = state(), d = s.deal;
    if(!d){ return; }
    var left = d.items.filter(function(x){ return !x.act; }).length;
    if(!d.items.length && !d.junk.length){ s.deal = null; save(); try{ closeMask(); }catch(e){} return; }

    /* 总账：成本 vs 拆出来的东西 */
    var worth = d.cash, i;
    for(i=0;i<d.items.length;i++) worth += d.items[i].base || 0;
    var cost = d.cost || 0;
    var profit = worth - cost;
    var pct = cost > 0 ? Math.round(profit / cost * 100) : 0;
    var bestI = -1, bestV = -1;
    for(i=0;i<d.items.length;i++){
      if((d.items[i].base || 0) > bestV){ bestV = d.items[i].base; bestI = i; }
    }

    var rows = d.items.map(function(it, i){
      if(i === bestI && bestI >= 0) return '';      /* 最好的那件已经单列，不重复 */
      if(it.act){
        var t = it.act === 'sold' ? '已卖 ' + m(it.got)
              : it.act === 'stored' ? '已存库房'
              : '已捐博物馆 · 日票 ' + m(it.got);
        return '<div class="drow done"><div class="dn">' + it.name + '</div><div class="dt">' + t + '</div></div>';
      }
      var full = B.S.store.length >= B.S.storeCap;
      var mk;
      try{ mk = museumCheck({ name:it.name, base:it.base }); }catch(e){ mk = { st:'new' }; }
      var canM = (mk.st === 'new');
      return '<div class="drow">' +
        '<div class="dn">' + it.name + '</div>' +
        '<div class="dv">' + m(it.base) + '</div>' +
        '<div class="db">' +
          '<button class="dbtn" onclick="__lot.sell(' + i + ')">卖 ' + m(Math.round(sellPrice(it.base))) + '</button>' +
          '<button class="dbtn" onclick="__lot.keep(' + i + ')" ' + (full ? 'disabled' : '') + '>' + (full ? '库房满' : '存') + '</button>' +
          '<button class="dbtn" onclick="__lot.give(' + i + ')" ' + (canM ? '' : 'disabled') + '>' + (canM ? '捐' : '重名') + '</button>' +
        '</div></div>';
    }).join('');

    var bestHTML = '';
    if(bestI >= 0 && !d.items[bestI].act){
      var bi = d.items[bestI];
      bestHTML = '<div class="dbest">' +
        '<div class="dbest-k">这一批最好的</div>' +
        '<div class="dbest-n">' + bi.name + '</div>' +
        '<div class="dbest-v">' + m(bi.base) + '<small>' + (cost > 0 ? ('占成本 ' + Math.round(bi.base / cost * 100) + '%') : '') + '</small></div>' +
        '<div class="dbx">' +
          '<button class="dbtn x" onclick="__lot.sell(' + bestI + ')">卖 ' + m(Math.round(sellPrice(bi.base))) + '</button>' +
          '<button class="dbtn x" onclick="__lot.keep(' + bestI + ')">存进库房</button>' +
        '</div></div>';
    }

    var junk = d.junk.length
      ? '<div class="djunk">另有 ' + d.junk.length + ' 件杂物残件，折现 ' + m(d.cash) + '</div>' : '';

    var html =
      '<div class="deal">' +
        '<div class="dtop">' +
          '<div class="dkick">拆封 · ' + (d.items.length + d.junk.length) + ' 件</div>' +
          '<div class="dsum ' + (profit >= 0 ? 'gain' : 'loss') + '">' +
            (profit >= 0 ? '+' : '−') + m(Math.abs(profit)) +
            '<small>' + (cost > 0 ? ('成本 ' + m(cost) + ' · 拆出 ' + m(worth)) : ('拆出现值 ' + m(worth))) +
            (cost > 0 ? ' · ' + (profit >= 0 ? '赚' : '亏') + ' ' + Math.abs(pct) + '%' : '') + '</small>' +
          '</div>' +
        '</div>' +
        bestHTML +
        junk +
        '<div class="dlist-h">其余 ' + Math.max(0, d.items.length - (bestHTML ? 1 : 0)) + ' 件</div>' +
        '<div class="dlist">' + rows + '</div>' +
        (left ? '<div class="dbar">' +
          '<button class="dbtn wide" onclick="__lot.dealAll()">全卖 ' + totalSellable(d) + '</button>' +
          '<button class="dbtn wide" onclick="__lot.dealKeep()">全存库房</button>' +
        '</div>' : '<div class="dfin">都处理完了</div>') +
        '<button class="dbtn close" onclick="__lot.dealClose()">' + (left ? '先放着，回头再定' : '收好') + '</button>' +
      '</div>';

    B.panel(html);
  }

  function totalSellable(d){
    var v = 0, i;
    for(i=0;i<d.items.length;i++) if(!d.items[i].act) v += Math.round(sellPrice(d.items[i].base));
    return m(v);
  }

  function dealClose(){
    st.deal = null;
    save();
    try{ closeMask(); }catch(e){}
    paint();
  }

  /* ================= 仓库 ================= */
  function resell(bi){
    var s = state(), b = s.batches[bi];
    if(!b) return;
    var leftRate = b.n / b.tot;
    var price = Math.round(b.face * leftRate * C.resell / 10) * 10;
    s.batches.splice(bi, 1);
    B.adjust(price);
    save();
    B.toast('整批转手，进账 ' + m(price));
    try{ renderAll(); }catch(e){ paint(); }
  }

  function capCost(){ return Math.round(C.capCost * Math.pow(C.capGrow, (state().cap - C.capBase) / C.capStep)); }
  function grow(){
    var s = state(), cost = capCost();
    if(B.S.money < cost){ B.toast('钱不够扩仓'); return; }
    B.adjust(-cost); s.cap += C.capStep; save();
    B.toast('待拆仓扩到 ' + s.cap + ' 批');
    paint();
  }

  /* ================= 样式 ================= */
  (function injectCSS(){
    if(document.getElementById('lot-css')) return;
    var css = document.createElement('style');
    css.id = 'lot-css';
    css.textContent =
      /* 场子的底色与铜线 */
      '.hall{--br:#b3893f;--br2:#d8b878;--ink:#efe7d7;--ink2:#a0937c;--ink3:#776d5c;' +
        'color:var(--ink);font-variant-numeric:tabular-nums;letter-spacing:.2px}' +
      '.hall .lotmode{display:flex;gap:0;margin:0 0 14px;border:1px solid rgba(179,137,63,.34)}' +
      '.hall .lotmode button{flex:1;padding:10px 0;border:0;background:transparent;color:var(--ink2);' +
        'font-size:12.5px;font-family:inherit;letter-spacing:2px;cursor:pointer}' +
      '.hall .lotmode button+button{border-left:1px solid rgba(179,137,63,.22)}' +
      '.hall .lotmode button.on{background:rgba(179,137,63,.14);color:#f2e8d4}' +

      /* 场次条 */
      '.hh{display:flex;align-items:baseline;gap:7px;padding:0 0 9px;margin:0 0 13px;' +
        'border-bottom:1px solid rgba(179,137,63,.34);font-size:10.5px;color:var(--ink2);letter-spacing:1.6px}' +
      '.hh b{color:var(--br2);font-weight:600;font-size:11.5px;letter-spacing:2.2px}' +
      '.hh .r{margin-left:auto;font-size:10px;color:var(--ink3);letter-spacing:1px}' +

      /* 拍品板 */
      '.plate{position:relative;padding:14px 15px 12px;margin:0 0 13px;' +
        'background:linear-gradient(168deg,#251f18 0%,#1b1712 58%,#16130f 100%);' +
        'border:1px solid rgba(179,137,63,.42);box-shadow:inset 0 0 30px rgba(0,0,0,.45)}' +
      '.plate:before,.plate:after{content:"";position:absolute;width:10px;height:10px;border:1px solid var(--br);opacity:.85}' +
      '.plate:before{left:4px;top:4px;border-right:0;border-bottom:0}' +
      '.plate:after{right:4px;bottom:4px;border-left:0;border-top:0}' +
      '.pl-top{display:flex;align-items:flex-start;gap:12px}' +
      '.pl-no{font:600 25px/1 "Songti SC","STSong","Noto Serif SC",serif;color:var(--br2);letter-spacing:1px}' +
      '.pl-no small{display:block;font-size:8.5px;letter-spacing:2.4px;color:var(--ink3);margin-top:5px;font-weight:400}' +
      '.pl-meta{margin-left:auto;text-align:right;font-size:10.5px;color:var(--ink2);line-height:1.75;letter-spacing:.6px}' +
      '.pl-name{margin:11px 0 3px;font:600 15.5px/1.5 "Songti SC","STSong",serif;letter-spacing:1.2px;color:#f4ecdb}' +
      '.pl-sub{font-size:11.5px;color:var(--ink2);line-height:1.75}' +
      '.pl-grid{display:flex;margin:12px 0 0;border-top:1px solid rgba(179,137,63,.22)}' +
      '.pl-cell{flex:1;padding:9px 0 0}' +
      '.pl-cell span{display:block;font-size:8.5px;letter-spacing:1.6px;color:var(--ink3);margin-bottom:3px}' +
      '.pl-cell b{font-size:14px;font-weight:600;color:var(--ink);letter-spacing:.4px}' +
      '.pl-cell.mid{text-align:center;border-left:1px solid rgba(179,137,63,.14);border-right:1px solid rgba(179,137,63,.14)}' +
      '.pl-cell.r{text-align:right}' +

      /* 主持人的口播 */
      '.host{display:flex;gap:10px;align-items:stretch;margin:0 0 12px}' +
      '.host .bar{width:2px;flex:0 0 2px;background:linear-gradient(180deg,var(--br2),rgba(179,137,63,.12))}' +
      '.host .who{font-size:9.5px;letter-spacing:2.2px;color:var(--ink3);margin:0 0 3px}' +
      '.host .who b{color:var(--br2);font-size:11px;letter-spacing:1.4px;margin-left:5px}' +
      '.host q{display:block;font:400 13.5px/1.9 "Songti SC","STSong",serif;color:#e9e0cc;quotes:none}' +
      '.host .anon{color:var(--ink3);font-size:11px}' +

      /* 私语：老陈透的话，只对交了情分的人说 */
      '.whisper{margin:10px 0 0;padding:9px 11px;border-left:1px solid rgba(179,137,63,.5);' +
        'background:rgba(179,137,63,.07);font-size:11.5px;line-height:1.85;color:#cfc0a2}' +
      '.whisper b{color:var(--br2);font-weight:600;letter-spacing:1px}' +

      /* 价格 */
      '.bidbox{text-align:center;padding:16px 0 12px;margin:0 0 4px;' +
        'background:radial-gradient(88% 130% at 50% 0%,rgba(179,137,63,.13),transparent 72%)}' +
      '.bidprice{font:600 35px/1 "Songti SC","STSong",serif;color:#f6ecd6;letter-spacing:1px}' +
      '.bidprice small{display:block;font:400 10px/1.7 -apple-system,"PingFang SC",sans-serif;' +
        'letter-spacing:1.6px;color:var(--ink3);margin-top:8px}' +
      '.bidprice.up{animation:bidup .45s ease-out}' +
      '@keyframes bidup{0%{color:#fff6df;transform:translateY(2px)}100%{color:#f6ecd6;transform:none}}' +

      /* 叫价记录 */
      '.tx{margin:12px 0 0;border-top:1px solid rgba(179,137,63,.22);padding-top:9px}' +
      '.tx div{position:relative;padding-left:10px;font-size:11.5px;line-height:1.95;color:var(--ink2)}' +
      '.tx div:before{content:"";position:absolute;left:0;top:.9em;width:4px;height:1px;background:rgba(179,137,63,.7)}' +
      '.tx .you{color:#f4ead6}' +
      '.tx .you:before{background:var(--br2)}' +
      '.tx .out{color:#6d6353}' +

      /* 号牌 */
      '.pad{display:inline-block;padding:0 4px;margin-right:5px;border:1px solid rgba(179,137,63,.45);' +
        'font-size:9px;letter-spacing:.8px;color:var(--br2);line-height:1.6;vertical-align:1px}' +

      /* 举牌按钮 */
      '.pbtn{position:relative;display:flex;justify-content:space-between;align-items:center;width:100%;' +
        'margin-top:10px;padding:14px 16px;border:1px solid rgba(179,137,63,.55);' +
        'background:linear-gradient(180deg,#3b3023,#251e16);color:#f2e8d4;' +
        'font:600 13px/1 "Songti SC","STSong",serif;letter-spacing:2.4px;cursor:pointer;transition:.12s}' +
      '.pbtn:after{content:"";position:absolute;inset:3px;border:1px solid rgba(179,137,63,.16);pointer-events:none}' +
      '.pbtn em{font-style:normal;font-size:16px;letter-spacing:.6px;color:var(--br2)}' +
      '.pbtn:active{transform:translateY(1px)}' +
      '.pbtn[disabled]{opacity:.4}' +
      '.pbtn.flat{background:transparent;border-color:rgba(179,137,63,.28);color:var(--ink2);font-weight:400;justify-content:center}' +

      /* 印章 */
      '.stamp{display:inline-block;padding:7px 16px;border:2px solid #b8563f;color:#cc6d55;' +
        'font:700 19px/1 "Songti SC","STSong",serif;letter-spacing:9px;text-indent:9px;' +
        'transform:rotate(-5deg);box-shadow:inset 0 0 0 1px rgba(184,86,63,.3);margin:2px 0 12px}' +
      '.stamp.ok{border-color:#a8894f;color:#c9a465;box-shadow:inset 0 0 0 1px rgba(168,137,79,.3)}' +

      /* 三选 */
      '.pick3{border:1px solid rgba(179,137,63,.3);padding:11px 12px;margin:0 0 9px;cursor:pointer}' +
      '.pick3:active{background:rgba(179,137,63,.08)}' +
      '.pick3 .t{font:600 13.5px/1.5 "Songti SC","STSong",serif;color:#f0e6d2;letter-spacing:1px}' +
      '.pick3 .d{font-size:11px;color:var(--ink2);line-height:1.7;margin-top:3px}' +

      /* 仓库（沿用旧卡片，但换成铜线） */
      '.lotmode{display:flex;gap:8px;margin:0 0 12px}' +
      '.lotmode button{flex:1;padding:9px 0;border:1px solid var(--line);background:transparent;' +
        'color:var(--text2,#b8ab93);font-size:13px;font-family:inherit;letter-spacing:1px;cursor:pointer}' +
      '.lotmode button.on{background:rgba(160,60,45,.16);border-color:#8a3a2c;color:#e8dcc8}' +
      '.lotcard{border:1px solid rgba(179,137,63,.3);padding:12px;margin:0 0 10px;background:rgba(0,0,0,.18)}' +
      '.lotcard h4{margin:0 0 6px;font-size:13.5px;font-weight:400;letter-spacing:1px;color:#e6dcc6}' +
      '.lotline{font-size:12px;color:#a0937c;line-height:1.85}' +
      '.lotkick{font-size:10px;letter-spacing:2px;color:#8a6a3a;margin-bottom:7px}' +
      '.lotlog{margin:10px 0 12px;border-top:1px solid rgba(120,90,50,.3);padding-top:8px}' +
      '.lotlog div{font-size:11.5px;line-height:1.85;color:#6a5a40}' +
      '.lotlog .you{color:#2a1e10;font-weight:600}' +
      '.lotlog .out{color:#a89880}' +
      '.lotrow{border:1px solid rgba(120,90,50,.32);padding:10px;margin:0 0 9px;background:rgba(120,90,50,.06)}' +
      '.lotrow.done{opacity:.55}' +
      '.lotrow-n{font-size:13.5px;color:#2e2416;line-height:1.5}' +
      '.lotrow-v{font-size:12px;color:#8a6a3a;margin-top:2px}' +
      '.lotrow-t{font-size:11.5px;color:#8a7d67;margin-top:3px}' +
      '.lotrow-b{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}' +
      '.lotrow-b .btn{flex:1;min-width:88px;padding:8px 4px;font-size:12px}' +
      '.lotjunk{font-size:11.5px;color:#8a7d67;padding:6px 0 10px;border-bottom:1px dashed rgba(120,90,50,.3);margin-bottom:10px}' +
      '.lotbar{display:flex;gap:8px;margin-top:10px}' +
      '.lotbar .btn{flex:1}' +
      '.lotflag{display:inline-block;font-size:10px;letter-spacing:1px;padding:1px 6px;border:1px solid #b09a70;color:#8a6a3a;margin-left:6px}' +
      '.lotdim{opacity:.6}' +

      /* 拆封结果：成本 / 拆出 / 盈亏，最好那件单独拎出来 */
      '.deal{color:#efe7d7;text-align:left;font-variant-numeric:tabular-nums}' +
      '.dtop{padding:2px 0 13px;border-bottom:1px solid rgba(179,137,63,.3);margin-bottom:13px}' +
      '.dkick{font-size:10px;letter-spacing:2.6px;color:#8a7a5c;margin-bottom:7px}' +
      '.dsum{font:600 31px/1.1 "Songti SC","STSong",serif;letter-spacing:1px}' +
      '.dsum.gain{color:#e0574a}.dsum.loss{color:#4a9a68}' +
      '.dsum small{display:block;font:400 10.5px/1.8 -apple-system,"PingFang SC",sans-serif;' +
        'color:#a0937c;letter-spacing:.7px;margin-top:7px}' +
      '.dbest{position:relative;border:1px solid rgba(179,137,63,.55);padding:12px 13px;margin:0 0 12px;' +
        'background:linear-gradient(158deg,rgba(179,137,63,.16),rgba(179,137,63,.03) 68%)}' +
      '.dbest:before{content:"";position:absolute;left:4px;top:4px;width:9px;height:9px;' +
        'border:1px solid #b3893f;border-right:0;border-bottom:0;opacity:.9}' +
      '.dbest-k{font-size:9.5px;letter-spacing:2.6px;color:#d8b878}' +
      '.dbest-n{font:600 15px/1.55 "Songti SC","STSong",serif;letter-spacing:.8px;margin:6px 0 3px;color:#f4ecdb}' +
      '.dbest-v{font:600 22px/1.2 "Songti SC","STSong",serif;color:#f0dfb8}' +
      '.dbest-v small{font:400 10px/1 -apple-system,sans-serif;color:#a0937c;margin-left:8px;letter-spacing:.6px}' +
      '.dbx{display:flex;gap:6px;margin-top:10px}' +
      '.djunk{font-size:11px;color:#8a7a5c;padding:9px 0;border-top:1px dashed rgba(179,137,63,.2);' +
        'border-bottom:1px dashed rgba(179,137,63,.2);margin-bottom:4px}' +
      '.dlist-h{font-size:9.5px;letter-spacing:2.4px;color:#8a7a5c;margin:12px 0 2px}' +
      '.drow{display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid rgba(179,137,63,.14)}' +
      '.drow.done{opacity:.55}' +
      '.dn{flex:1;min-width:0;font-size:12.5px;line-height:1.55;color:#e8dfcb}' +
      '.dv{flex:none;font-size:12px;color:#d8b878;letter-spacing:.3px}' +
      '.dt{flex:none;font-size:11px;color:#8a7a5c}' +
      '.db{flex:none;display:flex;gap:4px}' +
      '.dbtn{background:transparent;border:1px solid rgba(179,137,63,.45);color:#e6dcc6;' +
        'font:400 10.5px/1 -apple-system,"PingFang SC",sans-serif;padding:7px 9px;letter-spacing:.4px;cursor:pointer}' +
      '.dbtn:active{background:rgba(179,137,63,.12)}' +
      '.dbtn[disabled]{opacity:.32}' +
      '.dbtn.x{flex:1;padding:9px 0;font-size:11.5px;letter-spacing:.8px}' +
      '.dbar{display:flex;gap:6px;margin-top:12px}' +
      '.dbtn.wide{flex:1;padding:12px 0;font-size:12px;letter-spacing:1.8px;' +
        'font-family:"Songti SC","STSong",serif}' +
      '.dbtn.close{width:100%;margin-top:8px;padding:11px 0;border-color:rgba(179,137,63,.22);color:#a0937c}' +
      '.dfin{font-size:12px;color:#a0937c;text-align:center;padding:12px 0 2px;letter-spacing:1.4px}';
    document.head.appendChild(css);
  })();

  /* ================= 渲染 ================= */
  function tabs(){
    var s = state();
    return '<div class="lotmode">' +
      '<button class="' + (s.mode === 'single' ? 'on' : '') + '" onclick="__lot.setMode(\'single\')">单件明拍</button>' +
      '<button class="' + (s.mode === 'lot' ? 'on' : '') + '" onclick="__lot.setMode(\'lot\')">整批盲拍' +
        (s.unlocked ? '' : '<span style="font-size:9px;opacity:.75"> · 未开通</span>') + '</button>' +
      '</div>';
  }

  /* 重绘：.hall 元素不重建（底图挂在它身上，重建一次就要重新解一张几 MB 的图，
     这就是拍卖时一跳一跳的来源）。结构没变的时候只改数字、口播和记录。 */
  function paint(){
    var el = document.getElementById('scene-auction');
    if(!el) return;
    var s = state();
    if(s.mode !== 'lot') return;
    var hall = el.querySelector('.hall');
    if(!hall){
      el.innerHTML = '<div class="hall">' + tabs() + bodyHTML() + '</div>';
      var h0 = el.querySelector('.hall');
      if(h0) h0.__k = paintKey(s);
      return;
    }
    var k = paintKey(s);
    if(hall.__k === k && s.a && !s.a.done){ softPaint(hall, s.a); return; }
    if(hall.__k === k) return;
    hall.__k = k;
    hall.innerHTML = tabs() + bodyHTML();
  }

  function paintKey(s){
    var a = s.a;
    return [s.mode, s.unlocked ? 1 : 0, s.phase, s.idx,
            a ? (a.done ? 'd' : 'b') + a.b.id : '-',
            (s.batches || []).length, s.deal ? 1 : 0,
            s.won || 0, s.pass || 0].join('|');
  }

  /* 只改会变的东西：价格、老陈口播、叫价记录、两个按钮 */
  function softPaint(hall, a){
    var px = hall.querySelector('.bidprice');
    if(px){
      var lead = leadName(a), small = '当前最高价 · 领先 ' + lead + ' · 场上 ' + aliveCount(a) + ' 人';
      var npx = px.firstChild;
      if(npx && npx.nodeType === 3){ npx.nodeValue = m(a.price); }
      else { px.innerHTML = m(a.price) + '<small>' + small + '</small>'; }
      var sm = px.querySelector('small'); if(sm) sm.textContent = small;
      px.classList.remove('up'); void px.offsetWidth;
      if(a.anyBid) px.classList.add('up');
    }
    var q = hall.querySelector('.host q');
    if(q) q.textContent = '「' + a.host + '」';
    var tx = hall.querySelector('.tx');
    if(tx){ tx.innerHTML = logHTML(a); }
    var bid = document.getElementById('lot-bid');
    if(bid){
      var nx = a.price + stepOf(a), poor = B.S.money < nx;
      bid.disabled = !!(a.busy || poor);
      var sp = bid.querySelector('span'), em = bid.querySelector('em');
      if(sp) sp.textContent = poor ? '现金不足' : (a.leader === -1 ? '追加' : (a.anyBid ? '加价' : '出价'));
      if(em) em.textContent = poor ? m(a.price) : m(nx);
    }
    var pass = document.getElementById('lot-pass');
    if(pass) pass.disabled = !!(a.busy || !a.playerIn);
  }

  function logHTML(a){
    return a.log.slice(0,6).map(function(t){
      var cls = t.indexOf('你') === 0 ? 'you' : (t.indexOf('退出') >= 0 ? 'out' : '');
      t = t.replace(/^(\d\d)号/, '<span class="pad">$1</span>');
      return '<div class="' + cls + '">' + t + '</div>';
    }).join('');
  }

  function bodyHTML(){
    var s = state();
    var h = '';
    if(!s.unlocked) return lockHTML();
    if(s.a && !s.a.done) h += biddingHTML(s.a);
    else if(s.a && s.a.done) h += soldHTML(s.a);
    else if(s.phase === 'end') h += endHTML();
    else h += fairHTML();
    h += warehouseHTML();
    try{ h += mapToggleBar(); }catch(e){}
    return h;
  }

  function hostLine(quote, extra){
    var c = B.state('chen');
    var named = !!c.met;
    return '<div class="host"><div class="bar"></div><div style="flex:1">' +
      '<div class="who">' + (named ? ('拍卖师<b>' + HOST + '</b>　行里叫他老陈') : '<span class="anon">拍卖师 · 还没通过姓名</span>') +
        (extra ? '<span style="float:right;font-size:10px;color:#776d5c;letter-spacing:.6px">' + extra + '</span>' : '') + '</div>' +
      '<q>「' + quote + '」</q></div></div>';
  }

  function headBar(){
    var s = state(), list = todayLots();
    var done = 0, pass = 0, i;
    for(i=0;i<list.length;i++){
      if(s.res[i] === 'sold') done++;
      if(s.res[i] === 'pass') pass++;
    }
    var cur = Math.min(s.idx + 1, list.length);
    return '<div class="hh"><b>本场 ' + list.length + ' 件</b>' +
      '<span>第 ' + cur + ' 件</span>' +
      '<span class="r">落槌 ' + done + (pass ? ' · 流拍 ' + pass : '') + '</span></div>';
  }

  function plateHTML(b, idx, total){
    var per = Math.max(1, Math.round(b.start / b.tot));
    var pct = Math.round(C.startRate * 100);
    return '<div class="plate">' +
      '<div class="pl-top">' +
        '<div class="pl-no">No.' + (idx < 9 ? '0' : '') + (idx + 1) + '<small>LOT / ' + total + '</small></div>' +
        '<div class="pl-meta">' + ((MAPS[b.map]||{}).name || '') + '<br>' + b.at + ' 日入册</div>' +
      '</div>' +
      '<div class="pl-name">' + b.hint + '</div>' +
      '<div class="pl-sub">' + b.src + '一车 · ' + b.tail + '</div>' +
      '<div class="pl-grid">' +
        '<div class="pl-cell"><span>件数</span><b>' + b.tot + ' 件</b></div>' +
        '<div class="pl-cell mid"><span>起拍</span><b>' + m(b.start) + '</b></div>' +
        '<div class="pl-cell r"><span>均价 / 件</span><b>' + m(per) + '</b></div>' +
      '</div>' +
      '<div class="pl-sub" style="margin-top:8px;color:#776d5c;font-size:10.5px">' +
        '图录 ' + m(b.face) + ' · 起拍为图录的 ' + pct + '% · 不拆封，不给看</div>' +
      '</div>';
  }

  /* 老陈的两句话：场子冷热、有没有压箱底的 */
  function whisperHTML(b){
    var lv = chenLv();
    if(b.told){
      return '<div class="whisper"><b>老陈</b>：就是我说的那一车。纸壳包的，没人看好，按起拍价出价就能拿到。</div>';
    }
    if(lv < 1) return '';
    var t = '';
    if(b.heat < 0.62)       t = '这车没人要。按起拍价出价，落槌就是你的。';
    else if(b.heat < 0.88)  t = '稀稀拉拉几个人，抬不到哪去。';
    else if(b.heat < 1.02)  t = '今天人来得齐。你要举，心里先定个数。';
    else                    t = '后头那几个一直在看，这车他们想要。';
    if(lv >= 2) t += b.gem
      ? ' 里头有件东西，封条那角被摸过。'
      : ' 都是寻常货，别指望有惊喜。';
    return '<div class="whisper"><b>老陈</b>：' + t + '</div>';
  }

  function lockHTML(){
    return '<div class="card"><h3>整批的货 <span class="tag">还没开通</span></h3>' +
      '<p class="sub">这一场只整批放货，不单卖。拍中自己拉走，拆不拆你说了算。</p>' +
      '<p class="sub">净资产到 ' + m(C.unlockNW) + ' 才有资格坐下，现 ' + m(B.netWorth()) + '。</p>' +
      '<button class="btn" onclick="__lot.ask()">看条件</button>' +
      '</div>';
  }

  function fairHTML(){
    if(!isAuctionDay()){
      return '<div class="card"><h3>今日休市 <span class="tag">还有 ' + daysToAuction() + ' 天</span></h3>' +
        '<p class="sub">整批的货只在开市日放，平时可以在下面拆上一批。</p></div>';
    }
    var s = state(), list = todayLots(), b = curLot();
    if(!b) return endHTML();
    return headBar() +
      hostLine(pick(CALL), '第 ' + (s.idx + 1) + ' / ' + list.length + ' 件') +
      plateHTML(b, s.idx, list.length) +
      whisperHTML(b) +
      '<button class="pbtn" onclick="__lot.begin()">坐下听价<em>' + m(b.start) + ' 起</em></button>' +
      '<button class="pbtn flat" onclick="__lot.skip()">这一件不看</button>';
  }

  function biddingHTML(a){
    var b = a.b;
    var lead = a.leader === -1 ? '你' : (a.leader === -2 ? '还没人出价' : (a.ais[a.leader].no + '号 ' + a.ais[a.leader].n));
    var nx = a.price + stepOf(a);
    var poor = B.S.money < nx;
    var logs = logHTML(a);
    var bang = a.anyBid ? ' class="bidprice up"' : ' class="bidprice"';
    return headBar() + hostLine(a.host) +
      '<div class="plate" style="padding-bottom:6px">' +
        '<div class="pl-top">' +
          '<div class="pl-no">No.' + (st.idx + 1 < 10 ? '0' : '') + (st.idx + 1) + '<small>LOT / ' + todayLots().length + '</small></div>' +
          '<div class="pl-meta">' + b.tot + ' 件 · 未拆<br>' + b.hint + '</div>' +
        '</div>' +
        '<div class="bidbox">' +
          '<div' + bang + '>' + m(a.price) + '<small>当前最高价 · 领先 ' + lead + ' · 场上 ' + aliveCount(a) + ' 人</small></div>' +
        '</div>' +
        (a.chase ? hostLine(a.chase) : '') +
        '<div class="tx">' + logs + '</div>' +
      '</div>' +
      '<button class="pbtn" id="lot-bid" onclick="__lot.bid()" ' + (a.busy || poor ? 'disabled' : '') + '>' +
        '<span>' + (poor ? '现金不足' : (a.leader === -1 ? '追加' : (a.anyBid ? '加价' : '出价'))) + '</span>' +
        '<em>' + (poor ? m(a.price) : m(nx)) + '</em></button>' +
      '<button class="pbtn flat" id="lot-pass" onclick="__lot.pass()" ' + (a.busy || !a.playerIn ? 'disabled' : '') + '>放下牌子，退到一边</button>';
  }

  function soldHTML(a){
    var b = a.b;
    if(a.passed){
      return headBar() +
        '<div class="plate" style="text-align:center;padding:22px 15px">' +
          '<div class="stamp">流拍</div>' +
          '<div class="pl-sub" style="margin-top:6px">起拍 ' + m(a.base) + '，一次都没人应。</div>' +
          '<div class="pl-sub" style="margin-top:2px;color:#776d5c">图录 ' + m(b.face) + ' · ' + b.tot + ' 件</div>' +
        '</div>' +
        hostLine(a.host) +
        '<div class="tx">' + a.log.slice(0,4).map(function(t){
          return '<div>' + t.replace(/^(\d\d)号/, '<span class="pad">$1</span>') + '</div>';
        }).join('') + '</div>' +
        '<button class="pbtn" onclick="__lot.next()">下一件</button>';
    }
    if(!a.won){
      return headBar() +
        '<div class="plate" style="text-align:center;padding:22px 15px">' +
          '<div class="stamp ok">落槌</div>' +
          '<div class="pl-name" style="margin-top:4px">' + a.winner + ' 拿走</div>' +
          '<div class="pl-sub">成交 ' + m(a.price) + ' · ' + b.tot + ' 件</div>' +
        '</div>' +
        hostLine(a.host) +
        '<div class="tx">' + a.log.slice(0,5).map(function(t){
          var cls = t.indexOf('你') === 0 ? 'you' : (t.indexOf('退出') >= 0 ? 'out' : '');
          return '<div class="' + cls + '">' + t.replace(/^(\d\d)号/, '<span class="pad">$1</span>') + '</div>';
        }).join('') + '</div>' +
        '<button class="pbtn" onclick="__lot.next()">下一件</button>';
    }

    var flip = Math.round(b.face * C.resell / 10) * 10;
    var diff = flip - a.price;
    var full = state().batches.length >= state().cap;
    return headBar() +
      '<div class="plate" style="text-align:center;padding:22px 15px 16px">' +
        '<div class="stamp ok">落槌</div>' +
        '<div class="pl-name" style="margin-top:4px">' + b.tot + ' 件，归你</div>' +
        '<div class="pl-sub">成交 ' + m(a.price) + ' · 图录 ' + m(b.face) + '</div>' +
      '</div>' +
      hostLine('一手交钱，一手交货。拆不拆，你说了算。') +
      '<div class="pick3" onclick="__lot.take(\'open\')">' +
        '<div class="t">当场拆开</div>' +
        '<div class="d">不占待拆仓，拆出来的东西逐件问你卖、存还是捐。</div></div>' +
      '<div class="pick3" onclick="__lot.take(\'store\')" style="' + (full ? 'opacity:.4' : '') + '">' +
        '<div class="t">拉回待拆仓</div>' +
        '<div class="d">' + (full ? '仓里满了，先腾一批。' : '占 1 格，之后一件一件拆。') + '</div></div>' +
      '<div class="pick3" onclick="__lot.take(\'flip\')">' +
        '<div class="t">整批转手 ' + m(flip) + '</div>' +
        '<div class="d">不拆，直接出货，' + (diff >= 0 ? '比成交价多 ' + m(diff) : '比成交价少 ' + m(-diff)) + '。</div></div>';
  }

  function endHTML(){
    var s = state(), list = todayLots();
    var sold = 0, pass = 0, i;
    for(i=0;i<list.length;i++){
      if(s.res[i] === 'sold') sold++;
      if(s.res[i] === 'pass') pass++;
    }
    return '<div class="hh"><b>本场 ' + list.length + ' 件</b><span class="r">落槌 ' + sold + ' · 流拍 ' + pass + '</span></div>' +
      '<div class="plate" style="padding:18px 15px">' +
        '<div class="pl-name" style="margin:0">散场了</div>' +
        '<div class="pl-sub" style="margin-top:6px">椅子归位，灯一盏盏关掉。今天的货放完了，明天再来。</div>' +
      '</div>' +
      '<p class="sub" style="font-size:11.5px">待拆仓里的还能拆，拆出来的去藏品仓处理。</p>';
  }

  function warehouseHTML(){
    var s = state();
    var cost = capCost();
    var list = s.batches.map(function(b,i){
      var leftRate = b.n / b.tot;
      var price = Math.round(b.face * leftRate * C.resell / 10) * 10;
      return '<div class="lotcard">' +
        '<h4>' + ((MAPS[b.map]||{}).name || '') + ' · 还剩 ' + b.n + '/' + b.tot + ' 件' +
          '<span class="lotflag">占 1 格</span></h4>' +
        '<div class="lotline">' + b.hint + '</div>' +
        '<div class="lotline">图录估值 ' + m(b.face) + '</div>' +
        '<div style="display:flex;gap:8px;margin-top:9px">' +
          '<button class="btn" onclick="__lot.unpack(' + i + ',0)">拆一件</button>' +
          '<button class="btn ghost" onclick="__lot.unpack(' + i + ',1)">全拆</button>' +
        '</div>' +
        '<button class="btn ghost" style="margin-top:8px" onclick="__lot.resell(' + i + ')">整批转手 ' + m(price) + '</button>' +
        '</div>';
    }).join('');
    if(!list) list = '<p class="sub">待拆仓是空的。</p>';

    var pending = s.deal ? s.deal.items.filter(function(x){ return !x.act; }).length : 0;

    return '<div class="card"><h3>待拆仓 <span class="tag">' + s.batches.length + '/' + s.cap + ' 批</span></h3>' +
      '<p class="sub" style="margin:0 0 10px;font-size:11.5px">按批占格，不管里头几件。拆一件格不腾，整批拆空才还回来。</p>' +
      (pending ? '<button class="btn" onclick="__lot.deal()">还有 ' + pending + ' 件没处置</button>' : '') +
      list +
      '<button class="btn ghost" style="margin-top:10px" onclick="__lot.grow()" ' + (B.S.money < cost ? 'disabled' : '') + '>扩仓 +' + C.capStep + ' 批 ' + m(cost) + '</button>' +
      '</div>';
  }

  /* ================= 挂载 ================= */
  function decorate(){
    var el = document.getElementById('scene-auction');
    if(!el || el.querySelector('.lotmode')) return;
    el.insertAdjacentHTML('afterbegin', tabs());
  }

  function hook(){
    var orig = window.renderAuction;
    if(typeof orig !== 'function'){ console.warn('[lot] 找不到 renderAuction'); return false; }
    window.renderAuction = function(){
      var s = state();
      if(s.mode === 'lot' && !B.S.auction){ paint(); return; }
      var r = orig.apply(this, arguments);
      if(s.mode !== 'lot' && !B.S.auction) decorate();
      return r;
    };
    window.renderAuction.__lotHooked = true;
    return true;
  }

  function setMode(m){
    var s = state();
    if(m === 'lot' && !s.unlocked){ ask(); return; }
    s.mode = m; save();
    try{ renderAll(); }catch(e){ paint(); }
  }

  function whenClear(fn, tries){
    tries = tries || 0;
    var mk = document.getElementById('mask');
    if(mk && !mk.classList.contains('hide')){
      if(tries > 30) return;
      setTimeout(function(){ whenClear(fn, tries + 1); }, 600);
      return;
    }
    fn();
  }

  function ask(){
    var s = state(), nw = B.netWorth(), ok = nw >= C.unlockNW;
    if(s.unlocked){ setMode('lot'); return; }
    whenClear(function(){
      B.panel(
        '<div class="card notice" style="text-align:left">' +
          '<div class="lotkick">老陈把你叫到一边</div>' +
          '<h3 style="margin:0 0 9px">整批的货</h3>' +
          '<p class="sub" style="line-height:1.95;margin:0 0 10px">下个月起有整批的货放出来，一车一车地放，不单卖。' +
            '一手交钱一手交货，拍中自己拉走，拆不拆你说了算。</p>' +
          '<div class="lotline" style="margin-bottom:12px;color:#5f5140">门槛 · 净资产 ' + m(C.unlockNW) + '　现 ' + m(nw) + '</div>' +
          '<button class="btn" onclick="__lot.unlock(1)" ' + (ok ? '' : 'disabled') + '>' +
            (ok ? '接一车试试' : '还差 ' + m(C.unlockNW - nw)) + '</button>' +
          '<button class="btn ghost" onclick="__lot.unlock(0)">再等等</button>' +
        '</div>'
      );
    });
  }

  window.__lot = {
    setMode: setMode,
    ask: ask,
    begin: function(){ begin(); },
    bid: playerBid,
    pass: playerPass,
    take: take,
    next: nextLot,
    skip: function(){
      var s = state();
      if(s.a) return;
      /* 不看就直接跳到下一件，不占场次 */
      s.idx++; s.phase = 'ready'; save();
      try{ renderAll(); }catch(e){ paint(); }
    },
    unpack: function(i, all){ unpackFrom(i, !!all); },
    resell: function(i){ resell(i); },
    grow: grow,
    deal: dealPanel,
    dealAll: dealAll,
    dealKeep: dealKeepAll,
    dealClose: dealClose,
    sell: itemSell,
    keep: itemKeep,
    give: itemGive,
    unlock: function(yes){
      var s = state();
      try{ closeMask(); }catch(e){}
      if(yes){
        if(B.netWorth() < C.unlockNW){ B.toast('还不够'); return; }
        s.unlocked = true; s.mode = 'lot'; s.asked = 0; save();
        var c = B.state('chen'); c.beat = Math.max(c.beat || 0, 2); c.met = true; B.save();
        B.toast('整批的货，随时可以看');
      } else {
        s.asked = B.day; s.mode = 'single'; save();
      }
      try{ renderAll(); }catch(e){}
      paint();
    },
    roll: rollBatch,
    state: function(){ return state(); },
    paint: paint,
    flush: clearT
  };

  G.reg('lot', {
    init: function(){ hook(); },
    tick: function(day){
      state();
      if(st.unlocked) return;
      if(!(B.state('chen').met)) return;        /* 先跟老陈照过面，再谈整批的事 */
      if(B.netWorth() < C.unlockNW) return;
      if(st.asked && day - st.asked < 4) return;
      st.asked = day; save();
      setTimeout(ask, 900);
    },
    render: function(){}
  });
})();

})();