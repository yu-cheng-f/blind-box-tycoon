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
   V4.28 老陈 · 前史三段
   净资产到 6000 认识他，到 20000 他把整批的门路讲给你听，
   到 30000 由 lot 模块接着把他请上台（本模块不管）。
   一次性剧情，按金额触发，不看天数。
   剧情走了才算「认识」：认识之前，拍场上的主持人没有名字。
   独立模块：整块删掉，只是又变回一个没来历的拍卖师。
   ============================================================ */
(function(){
  var G = window.G, B = window.Bridge;
  if(!G || !B) return;

  var KEY = 'chen';
  var st = null, cur = -1, busy = false;

  function state(){
    st = B.state(KEY);
    if(typeof st.met  !== 'boolean') st.met  = false;
    if(typeof st.lv   !== 'number')  st.lv   = 0;
    if(typeof st.beat !== 'number')  st.beat = 0;
    if(typeof st.metDay !== 'number') st.metDay = 0;
    return st;
  }

  /* ---------------- 三段 ---------------- */
  var BEATS = [
    {
      at: 6000,
      kick: '后门的灯',
      title: '躲雨的两个人',
      body: '雨把你逼进拍卖行后门的过道。灯下堆着没上架的旧木箱，一个老师傅坐在小马扎上，' +
            '拿布一圈一圈擦一只铜锁，擦完举起来对着灯看。<br><br>' +
            '他抬眼：站这儿避雨？行。别踩着那箱，里头是瓷器。<br><br>' +
            '后来你才知道他姓陈，名守拙，行里都叫他老陈，在这家拍卖行看了二十六年货。',
      choices: [
        { label:'问他这锁值多少', run: function(){
            var s = state();
            s.met = true; s.lv = Math.max(s.lv, 1); s.metDay = s.metDay || B.day;
            return '他掂了掂：铜的，活儿粗，三十块。<br><br>' +
                   '他把锁放下，指指后头那只木箱：那箱上写着万历，实际是民国的仿。' +
                   '图录上的数，只能信六成，剩下四成在你眼睛里。<br><br>你记住了这句话。';
          }},
        { label:'帮他把箱子挪上架', run: function(){
          var s = state();
          s.met = true; s.lv = Math.max(s.lv, 1); s.metDay = s.metDay || B.day;
          B.adjust(200);
          return '箱子沉，你搭了把手，两个人才挪上第三层。他抹了把汗，从裤兜里摸出两张票子塞给你：工钱。<br><br>现金 +' + money(200);
        }},
        { label:'道声谢就走', ghost:true, run: function(){
          var s = state();
          s.met = true; s.metDay = s.metDay || B.day;
          return '你点点头，等雨小了就走。走出去两步，听见他在后头说：下回别从这儿进，正门有台阶。';
        }}
      ]
    },
    {
      at: 20000,
      kick: '散场以后',
      title: '老陈把你叫到一边',
      body: '人走光了，椅子还歪着。老陈把木槌搁在台上，招手让你过去。<br><br>' +
            '下个月起，行里要放整批的货，一车一车地放，不单卖。拍中自己拉走，拆不拆你说了算。<br><br>' +
            '他顿了顿：你要真想干这个，别急着举牌。先看场子冷不冷。',
      choices: [
        { label:'场子怎么个冷法', run: function(){
            var s = state();
            s.lv = Math.max(s.lv, 2); B.save();
            return '冷场的时候，没人跟你抢，按起拍价出价就能拿到；热场的时候，后面那几个人会一路把价格抬上去。<br><br>' +
                   '他说：往后开拍之前，我跟你透一句。';
          }},
        { label:'整批的货怎么个卖法', run: function(){
            var s = state();
            s.lv = Math.max(s.lv, 2); B.save();
            return '一手交钱，一手交货。图录给你看，封条不许动。<br><br>' +
                   '他伸出三根手指：本钱到三万，才有资格坐下。门槛不是我定的，是行里定的。';
          }},
        { label:'我还没那个本钱', run: function(){
            var s = state();
            s.lv = Math.max(s.lv, 1); B.save();
            return '他说：那就先看。看一年，比拍十场学得多。<br><br>他把木槌揣进怀里，先走了。';
          }}
      ]
    }
  ];

  function show(i){
    var b = BEATS[i]; if(!b) return;
    cur = i;
    var btns = b.choices.map(function(c, k){
      return '<button class="btn' + (c.ghost ? ' ghost' : '') + '" onclick="__chen.pick(' + k + ')">' + c.label + '</button>';
    }).join('');
    try{
      window.flash('旧人', '<div class="card notice" style="text-align:left">' +
        '<div style="font-size:10.5px;letter-spacing:2px;color:#8a6a3a;margin-bottom:7px">' + b.kick + '</div>' +
        '<h3 style="margin:0 0 9px">' + b.title + '</h3>' +
        '<p class="sub" style="line-height:1.95;margin:0 0 14px">' + b.body + '</p>' + btns +
        '</div>', { noClose:true });
    }catch(e){ console.error('[chen]', e); }
  }

  function pick(k){
    if(busy || cur < 0) return;
    var b = BEATS[cur]; if(!b) return;
    var c = b.choices[k]; if(!c) return;
    busy = true;
    var out = '';
    try{ out = c.run() || ''; }catch(e){ out = '你把这件事记下了。'; console.error('[chen:run]', e); }
    var s = state();
    s.beat = Math.max(s.beat, cur + 1);
    s.met = true;
    B.save();
    B.refresh();
    try{
      window.flash('旧人', '<div class="card notice" style="text-align:left">' +
        '<div style="font-size:10.5px;letter-spacing:2px;color:#8a6a3a;margin-bottom:7px">' + b.title + '</div>' +
        '<p class="sub" style="line-height:1.95;margin:0 0 14px">' + out + '</p>' +
        '<button class="btn" onclick="__chen.done()">记住了</button>' +
        '</div>', { noClose:true });
    }catch(e){}
    busy = false;
  }

  /* 等前面的弹窗说完 */
  function whenClear(fn, tries){
    tries = tries || 0;
    var m = document.getElementById('mask');
    if(m && !m.classList.contains('hide')){
      if(tries > 40) return;
      setTimeout(function(){ whenClear(fn, tries + 1); }, 600);
      return;
    }
    fn();
  }

  function maybe(day){
    var s = state();
    if(busy || cur >= 0 || !B.ready) return;
    if(B.S.auction) return;
    if(s.beat >= BEATS.length) return;
    var b = BEATS[s.beat];
    if(B.netWorth() < b.at) return;
    whenClear(function(){ if(!busy && cur < 0) show(s.beat); });
  }

  window.__chen = {
    pick: pick,
    done: function(){ cur = -1; try{ closeMask(); }catch(e){} },
    met: function(){ return !!state().met; },
    lv: function(){ return state().met ? state().lv : 0; },
    force: function(i){ state(); show(i | 0); },
    reset: function(){ var s = state(); s.beat = 0; s.met = false; s.lv = 0; B.save(); },
    beats: function(){ return BEATS.map(function(b){ return b.at; }); }
  };

  G.reg('chen', {
    tick: function(day){ state(); maybe(day); },
    render: function(){}
  });

  console.log('[mod] 老陈就位 · 门槛 ' + BEATS.map(function(b){ return b.at; }).join(' / '));
})();

})();