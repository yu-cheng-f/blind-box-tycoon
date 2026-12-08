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
   V4.23 意外事件「街上的事」
   间隔随机：多数隔两三天到一周，偶尔安静半个月。
   好坏都有，不限次数，最近四次不重样。
   独立模块，整块删掉不影响任何旧功能。
   ============================================================ */
(function(){
  var G = window.G, B = window.Bridge;
  if(!G || !B) return;

  var KEY = 'fate';
  var st = null, cur = null, busy = false;

  function state(){
    st = B.state(KEY);
    if(typeof st.next !== 'number') st.next = (B.day || 1) + 3;
    if(!Array.isArray(st.log)) st.log = [];
    if(typeof st.count !== 'number') st.count = 0;
    if(!st.bonds || typeof st.bonds !== 'object') st.bonds = {};
    return st;
  }

  /* 人情账：谁帮过你，帮到第几层。lv1 认得，lv2 肯为你出头 */
  function bond(k, nm){
    if(!st) state();
    var b = st.bonds[k];
    if(!b) st.bonds[k] = { n:nm, day:B.day, lv:1 };
    else { b.lv = Math.min(3, (b.lv||0) + 1); b.day = B.day; }
    B.save();
  }
  function bondTop(){
    var k, best = null;
    for(k in st.bonds){ if((st.bonds[k].lv||0) >= 1 && (!best || st.bonds[k].lv > st.bonds[best].lv)) best = k; }
    return best;
  }

  /* 间隔分布：多数隔三到七天，偶尔第二天就来，偶尔安静十几天 */
  function rollGap(){
    var r = Math.random();
    if(r < 0.18) return 1 + Math.floor(Math.random() * 2);   /* 1-2 天 */
    if(r < 0.50) return 3 + Math.floor(Math.random() * 2);   /* 3-4 天 */
    if(r < 0.78) return 5 + Math.floor(Math.random() * 3);   /* 5-7 天 */
    if(r < 0.90) return 8 + Math.floor(Math.random() * 3);   /* 8-10 天 */
    if(r < 0.97) return 11 + Math.floor(Math.random() * 5);  /* 11-15 天 */
    return 16 + Math.floor(Math.random() * 13);              /* 16-28 天 */
  }

  /* 金额跟着净资产走，前期不痛不痒，后期有肉有血 */
  function cash(a, b, lo, hi){
    var v = B.netWorth() * (a + Math.random() * (b - a));
    return Math.max(lo, Math.min(hi, Math.round(v / 10) * 10));
  }

  function giveItem(g, toMuseum){
    var it = genGiftLoot(g), s = B.S;
    try{ dexDiscover(it.name); }catch(e){}
    if(toMuseum && s.museum.length < 40){
      s.museum.push({ name:it.name, value:it.base, ticket:museumTicketOf(it.base, it.name), art:it.art, swap:0, uniq:!!uniqOfName(it.name) });
      it.where = 'museum';
    } else if(s.store.length < s.storeCap){
      s.store.push({ name:it.name, base:it.base, art:it.art, map:MAPS[s.map].name, gift:1 });
      it.where = 'store';
    } else {
      it.cash = Math.max(100, sellPrice(it.base));
      B.adjust(it.cash);
      it.where = 'cash';
    }
    return it;
  }

  function where(it){
    if(it.where === 'museum') return '已直接进博物馆';
    if(it.where === 'cash')  return '库房满了，折现 ' + money(it.cash);
    return '已收进库房';
  }

  /* ---------------- 事件池 ---------------- */
  var POOL = [

    { id:'purse', tone:'good', w:12, title:'路边的信封',
      body: function(){
        var v = [
          '巷口的地上躺着一只牛皮纸信封，鼓鼓囊囊。风把一角吹得一掀一掀，四下一个人也没有。',
          '送完一趟货回来，你看见自己车筐里多了个信封。不记得什么时候放进去的。',
          '台阶上压着一只信封，边角被雨水洇深了一圈，看不出放在这儿几天了。',
          '你把门口扫到一半，扫帚碰到个硬东西，拨开落叶，是一只没写字的信封。'
        ];
        return v[Math.floor(Math.random() * v.length)];
      },
      choices: [{ label:'捡起来', run: function(){
        var g = cash(0.008, 0.025, 200, 30000); B.adjust(g);
        return '信封里是 ' + money(g) + ' 现金。你回头看了一眼，巷子还是空的。<br><br>现金 +' + money(g);
      }}]},

    { id:'car', tone:'good', w:7, title:'门口的车抛锚了',
      body: function(){ return '一辆黑车在你店门口趴了窝，车主蹲在轮胎边，西装袖子挽到胳膊肘。他抬头看你：师傅，能搭把手吗？'; },
      choices: [
        { label:'帮他换胎', run: function(){
            bond('shen', '沈先生');
            if(Math.random() < 0.6){
              var g = cash(0.012, 0.03, 500, 40000); B.adjust(g);
              return '胎换好了，他掏出一沓钱塞给你，没数，转身上车就走。<br><br>现金 +' + money(g);
            }
            var it = giveItem(4, false);
            return '胎换好了。他打开后备箱翻了半天，塞给你一件东西：拿着，家里用不上。<br><br>获得【' + it.name + '】，' + where(it);
          }},
        { label:'借他个电话', ghost:true, run: function(){
            var g = cash(0.002, 0.005, 100, 3000); B.adjust(g);
            return '他打完电话，从钱包里抽了几张给你，说了句谢了。<br><br>现金 +' + money(g);
          }}
      ]},

    { id:'donate', tone:'good', w:5, title:'门口多了只木箱',
      body: function(){ return '早上开门，台阶上放着一只木箱，钉得严严实实。盖子上用粉笔写了两个字：送你。'; },
      choices: [{ label:'撬开', run: function(){
        var it = giveItem(6, true);
        return '箱子里垫着稻草，中间卧着一件【' + it.name + '】，估值 ' + money(it.base) + '。<br><br>日票 +' + money(museumTicketOf(it.base, it.name)) + ' · ' + where(it);
      }}]},

    { id:'boxes', tone:'good', w:9, title:'门口堆着三个包裹',
      body: function(){ return '不知道谁放的，单号是空的，收件人写着你店名。三个都挺沉，摇一摇，里头有东西在响。'; },
      choices: [{ label:'拆开', run: function(){
        var lines = [], got = 0;
        for(var i=1;i<=3;i++){
          var r = Math.random();
          if(r < 0.15){ lines.push('第 ' + i + ' 个是空的，只有几层气泡膜。'); }
          else if(r < 0.55){
            var v = Math.round(rnd(80, 400)); B.adjust(v); got += v;
            lines.push('第 ' + i + ' 个是些零碎，卖了 ' + money(v) + '。');
          } else {
            var it = giveItem(int(1, 3), false); got += it.base;
            lines.push('第 ' + i + ' 个是【' + it.name + '】，值 ' + money(it.base) + '。');
          }
        }
        return lines.join('<br>') + '<br><br>三个箱子合计 ' + money(got) + '。';
      }}]},

    { id:'cat', tone:'good', w:7, title:'卡在缝里的橘猫',
      body: function(){ return '一只橘猫卡在电线杆和墙的缝里，叫得撕心裂肺。你搬梯子把它抱下来，它脖子上的牌子写着一串电话。'; },
      choices: [
        { label:'打过去', run: function(){
            var g = cash(0.01, 0.022, 300, 20000); B.adjust(g);
            st.kind = (st.kind || 0) + 1; bond('cat', '李姐'); B.save();
            if(Math.random() < 0.3){
              var it = giveItem(4, false);
              return '猫主人赶来，抱着猫一个劲道谢，硬塞给你 ' + money(g) + '，临走又从包里掏出一件东西。<br><br>现金 +' + money(g) + '，获得【' + it.name + '】';
            }
            return '猫主人赶来，抱着猫一个劲道谢，硬塞给你 ' + money(g) + '。<br><br>现金 +' + money(g);
          }},
        { label:'喂点水，让它自己走', ghost:true, run: function(){
            return '猫喝了两口，蹭了蹭你的裤腿，翻墙走了。牌子上的电话你终究没打。';
          }}
      ]},

    { id:'bird', tone:'good', w:5, title:'撞在玻璃上的鸟',
      body: function(){ return '一只小鸟撞在玻璃上，晕在窗台。你把它放进纸盒，喂了点水。下午它扑棱两下，飞走了。'; },
      choices: [{ label:'接着忙自己的', run: function(){
        var it = giveItem(1, false);
        st.kind = (st.kind || 0) + 1; B.save();
        return '傍晚关窗，窗台上多了一样东西，像是从哪儿叼来的：【' + it.name + '】。<br><br>值 ' + money(it.base) + ' · ' + where(it);
      }}]},

    { id:'neighbor', tone:'good', w:8, title:'老张的纸箱',
      body: function(){ return '老张抱着一只纸箱站在门口。儿子接他去外地，这些破烂带不走，你要是不嫌弃就留着。'; },
      choices: [{ label:'收下', run: function(){
        var s = B.S; s.free = (s.free || 0) + 1; bond('zhang', '老张');
        return '箱子里塞着七八个没拆的快递，都还没过保质期。<br><br>今天的免费包裹 +1';
      }}]},

    { id:'fall', tone:'bad', w:10, title:'台阶上滑了一跤',
      body: function(){
        var v = [
          '下雨，台阶上的青苔没清。你一脚踩空，膝盖磕在门槛上，半天没爬起来。',
          '搬箱子下楼，最后一阶踩空了。箱子飞出去，你坐在地上揉脚踝。',
          '巷子里的地砖翘起来一块，你光顾着看手机，脚尖正好勾住。',
          '卷帘门卡住了，你踮脚去拽，整个人往后仰过去，后脑勺撞在墙上。'
        ];
        return v[Math.floor(Math.random() * v.length)];
      },
      choices: [{ label:'去诊所', run: function(){
        var g = cash(0.005, 0.015, 150, 20000); B.adjust(-g);
        return '拍片、上药、包扎，一套下来 ' + money(g) + '。医生让你少爬楼梯，你点头，回头继续搬箱子。<br><br>支出 ' + money(g);
      }}]},

    { id:'leak', tone:'bad', w:8, title:'库房漏水了',
      cond: function(s){ return s.store.length > 0; },
      body: function(){
        var v = [
          '楼上水管爆了，水顺着墙缝渗下来，靠墙那排货全泡在水里。',
          '连着下了三天雨，屋顶的老缝开始滴水，正对着你堆货的角落。',
          '半夜一声闷响，你起来看，是墙上那根老管子的接头崩了。'
        ];
        return v[Math.floor(Math.random() * v.length)];
      },
      choices: [
        { label:'赶紧抢救', run: function(){
            var s = B.S, cost = cash(0.003, 0.008, 100, 8000);
            B.adjust(-cost);
            var lost = 0;
            if(s.store.length){ s.store.splice(Math.floor(Math.random() * s.store.length), 1); lost = 1; }
            return '你叫上两个人一起搬，泡得最狠的那件还是救不回来。<br><br>抢救花了 ' + money(cost) + '，损失 ' + lost + ' 件货。';
          }},
        { label:'随它去', run: function(){
            var s = B.S, n = Math.min(s.store.length, 2 + Math.floor(Math.random() * 2)), names = [];
            for(var i=0;i<n;i++){
              if(!s.store.length) break;
              var idx = Math.floor(Math.random() * s.store.length);
              names.push(s.store[idx].name); s.store.splice(idx, 1);
            }
            return '水退了以后，墙角那排货已经发霉。<br><br>损失 ' + names.length + ' 件：' + (names.join('、') || '几件旧货');
          }}
      ]},

    { id:'theft', tone:'bad', w:6, title:'后窗被撬了',
      cond: function(s){ return s.museum.length > 0 && !milGuard(); },   /* V4.71：院里有镇宅整机，没人敢来 */
      body: function(){
        var s = B.S;
        if(!s.museum.length){ cur.victim = null; return '后窗的插销被剪断，玻璃碎了一地。展柜是空的，你还没什么可偷的。'; }
        var idx = -1;
        for(var i=0;i<s.museum.length;i++) if(!s.museum[i].relic && (idx < 0 || s.museum[i].value > s.museum[idx].value)) idx = i;
        if(idx < 0){ cur.victim = null;
          return '后窗的插销被剪断，玻璃碎了一地。偷的人盯着镇馆之宝看了半天——那台发动机太重，四个人都没抬动，最后空手走了。'; }
        /* 识货的人不挑最贵的，挑最难得的：馆里有孤品就先偷孤品 */
        for(var j=0;j<s.museum.length;j++) if(uniqOfName(s.museum[j].name)){ idx = j; break; }
        cur.victim = idx;
        var vn = s.museum[idx].name, isU = !!uniqOfName(vn);
        return '后窗的插销被剪断，玻璃碎了一地。展柜空了一格——丢的是【' + vn + '】，估值 ' + money(s.museum[idx].value) + '。' +
          (isU ? '<br><br>那是馆里唯一的孤品。偷的人显然识货，别的东西一件没动。' : '');
      },
      choices: [
        { label:'悬赏追回', run: function(){
            var s = B.S;
            if(cur.victim === null || !s.museum[cur.victim]) return '你翻遍了通讯录，也没找到能帮上忙的人。';
            var v = s.museum[cur.victim], fee = Math.max(200, Math.round(v.value * 0.3 / 10) * 10);
            B.adjust(-fee);
            if(Math.random() < 0.65) return '钱递出去第三天，东西被送了回来，包在旧毛巾里，一样没少。<br><br>悬赏花了 ' + money(fee) + '，藏品已归位。';
            uniqLose(v.name, 'stolen');
            s.museum.splice(cur.victim, 1);
            st.lost = true; B.save();
            return '钱花了，人没找到。那件东西再也没回来。<br><br>损失 ' + money(v.value) + '，另付悬赏 ' + money(fee) +
              (uniqOfName(v.name) ? '<br><br>它会重新流回市面——只是下一次挂出来，价钱就不是这个数了。' : '');
          }},
        { label:'不追了', run: function(){
            var s = B.S;
            if(cur.victim === null || !s.museum[cur.victim]) return '你把碎玻璃扫了，换了把新锁，没再提这件事。';
            var v = s.museum[cur.victim];
            uniqLose(v.name, 'stolen');
            s.museum.splice(cur.victim, 1);
            st.lost = true; B.save();
            return '你把碎玻璃扫了，换了把新锁，没再提这件事。<br><br>【' + v.name + '】永久失去，估值 ' + money(v.value) +
              (uniqOfName(v.name) ? '<br><br>世上唯一的那件，从此不在你手上了。' : '');
          }}
      ]},

    { id:'report', tone:'bad', w:7, title:'有人举报你卖假货',
      body: function(){ return '市监的人上门，拿着一份举报材料，说你上个月卖出去的一件东西是赝品。'; },
      choices: [
        { label:'认罚', run: function(){
            var g = cash(0.01, 0.02, 300, 30000); B.adjust(-g);
            return '罚款 ' + money(g) + '，当场结清。临走时对方说了句：下回进货看清楚。<br><br>支出 ' + money(g);
          }},
        { label:'找人说说情', run: function(){
            var g = cash(0.01, 0.02, 300, 30000), fee = Math.round(g * 0.4);
            B.adjust(-fee);
            if(Math.random() < 0.55) return '一顿饭的工夫，事情压下去了，只花了请客的 ' + money(fee) + '。';
            var fine = Math.round(g * 1.5); B.adjust(-fine);
            return '话没说到位，反而被认定态度不好。<br><br>请客 ' + money(fee) + '，罚款 ' + money(fine);
          }},
        { label:'托个熟人', show: function(){
            if(!st) state();
            var k;
            for(k in st.bonds) if((st.bonds[k].lv||0) >= 2) return true;
            var c = B.state('chen');
            return !!(c.met && (c.lv||0) >= 2);
          }, run: function(){
            var fee = cash(0.002, 0.005, 150, 3000);
            B.adjust(-fee);
            if(Math.random() < 0.72){
              return '电话打过去，那边说：知道了，你别管了。<br><br>两天后通知下来，只让整改，没罚款。请人吃了顿饭，花了 ' + money(fee) + '。';
            }
            var g = cash(0.01, 0.02, 300, 30000); B.adjust(-g);
            return '人情薄，话没递到位，罚还是照罚。请客 ' + money(fee) + '，罚款 ' + money(g);
          }}
      ]},

    { id:'buyer', tone:'bad', w:6, title:'买家堵在门口',
      body: function(){ return '一个中年男人拎着东西站在店门口，嗓门很大：你这儿买的，人家说是新的！'; },
      choices: [
        { label:'退货赔钱', run: function(){
            var g = cash(0.006, 0.012, 200, 15000); B.adjust(-g);
            return '你把钱退了，东西收回来，转手扔进了杂物堆。<br><br>支出 ' + money(g);
          }},
        { label:'硬扛', run: function(){
            var g = cash(0.002, 0.005, 100, 6000); B.adjust(-g);
            return '你让他去鉴定，他骂骂咧咧走了，在门口站了一下午，赶跑了两个客人。<br><br>当天少赚 ' + money(g);
          }}
      ]},

    { id:'rival', tone:'neutral', w:5, title:'老周在门口放话',
      body: function(){ return '老周在拍卖行门口跟人聊天，声音不小：下回他举牌，我跟他顶到底。'; },
      choices: [
        { label:'懒得理他', run: function(){
            var s = B.S;
            if(Math.random() < 0.5 && s.store.length){
              var i = Math.floor(Math.random() * s.store.length), it = s.store[i];
              var p = Math.round(sellPrice(it.base) * 1.3);
              s.store.splice(i, 1); B.adjust(p);
              return '第二天他倒是先来了，把你库里那件【' + it.name + '】按高出三成的价买走了，走的时候还哼着歌。<br><br>现金 +' + money(p);
            }
            var g = cash(0.002, 0.004, 80, 3000); B.adjust(-g);
            return '这话传出去，当天来问价的人少了一半。<br><br>少赚 ' + money(g);
          }},
        { label:'请他喝一杯', ghost:true, run: function(){
            B.adjust(-200);
            return '两杯下肚，他说都是混口饭吃。散场时他拍拍你肩膀：下回拍卖，我不跟你抢。<br><br>支出 ' + money(200);
          }}
      ]},

    { id:'dog', tone:'neutral', w:6, title:'门口来了条黄狗',
      body: function(){ return '一条黄狗趴在卷帘门下，瘦得肋骨根根分明，看你出来也不躲。'; },
      choices: [
        { label:'给它买根肠', run: function(){
            B.adjust(-30);
            st.kind = (st.kind || 0) + 1; bond('dog', '那条黄狗'); B.save();
            if(Math.random() < 0.5){
              var it = giveItem(1, false);
              return '它吃完没走，第二天叼了样东西放在门口：【' + it.name + '】。<br><br>支出 ' + money(30) + '，' + where(it);
            }
            return '它吃完就跑了，再没回来。<br><br>支出 ' + money(30);
          }},
        { label:'把门关上', ghost:true, run: function(){
            return '你把卷帘门放下来一半。它看了你一会儿，自己走了。';
          }}
      ]},

    /* ---------------- 条件事件：只有你混到这个份上，才会遇上 ---------------- */

    { id:'sketch', tone:'good', w:6, title:'美院学生来借场地',
      cond: function(s){ return s.museum.length >= 3; },
      body: function(){ return '三个背画板的学生站在门口，问能不能进博物馆临摹两天。带头的那个说，场地费不会让你白出。'; },
      choices: [
        { label:'让他们进门', run: function(){
            var s = B.S, sum = 0, i;
            for(i=0;i<s.museum.length;i++) sum += s.museum[i].value;
            var g = Math.max(150, Math.min(45000, Math.round(sum * 0.045 / 10) * 10));
            B.adjust(g);
            if(Math.random() < 0.25 && s.museum.length){
              var k = Math.floor(Math.random() * s.museum.length), it = s.museum[k], before = it.value;
              it.value = Math.max(50, Math.round(before * 0.6 / 10) * 10);
              it.ticket = museumTicketOf(it.value, it.name);
              return '两天下来收了 ' + money(g) + '。人走了以后你在展柜前站了一会儿才看出来，【' + it.name + '】的边沿磕掉一小块。<br><br>场地费 +' + money(g) + '，估值 ' + money(before) + ' 变成 ' + money(it.value);
            }
            return '两天下来收了 ' + money(g) + '。走的时候学生把画架收得整整齐齐，还把门槛扫了。<br><br>场地费 +' + money(g);
          }},
        { label:'在门口画就行', run: function(){
            var s = B.S, sum = 0, i;
            for(i=0;i<s.museum.length;i++) sum += s.museum[i].value;
            var g = Math.max(80, Math.min(15000, Math.round(sum * 0.014 / 10) * 10));
            B.adjust(g);
            return '他们搬了三个小马扎坐在台阶上，画了一下午门脸。<br><br>收了 ' + money(g);
          }},
        { label:'说馆里在整理', ghost:true, run: function(){
            return '他们道了谢，去了街对面那家。';
          }}
      ]},

    { id:'guild', tone:'neutral', w:5, title:'收藏协会的空位',
      cond: function(s){ var sum = 0, i; for(i=0;i<s.museum.length;i++) sum += s.museum[i].value; return sum >= 60000; },
      body: function(){ return '一个穿中山装的老先生递来一张烫金名片，说市里收藏协会有个空位，问你有没有兴趣。会费不便宜。'; },
      choices: [
        { label:'入会', run: function(){
            var fee = cash(0.01, 0.02, 800, 15000);
            if(B.S.money < fee) return '你翻了翻账本，这个月的现金实在腾不出来，只好把名片收进抽屉。';
            B.adjust(-fee); st.guild = true; B.save();
            return '会费 ' + money(fee) + '，一次交清。老先生把你的名字写进册子，说以后街面上有什么事，报协会的名字。<br><br>支出 ' + money(fee) + ' · 此后街上的好事更容易找上你';
          }},
        { label:'婉拒', ghost:true, run: function(){
            return '你说自己庙小，担不起。老先生笑了笑，名片还是留下了。';
          }}
      ]},

    { id:'clutter', tone:'bad', w:7, title:'消防通道堆满了',
      cond: function(s){ return s.store.length >= 8; },
      body: function(){ return '街道的人来转了一圈，说你门口到楼梯口那一排货把消防通道占了，让三天内清出来。'; },
      choices: [
        { label:'租下隔壁那间', run: function(){
            var s = B.S, cap = s.storeCap || 6;
            var sc = (window.CFG && CFG.store && CFG.store.cost) ? CFG.store.cost(cap) : Math.round(2000 * Math.pow(2, cap - 6));
            /* 一次拿 4 格，等于连做两次扩容；收官方价的六五折，便宜但不白送 */
            var fee = Math.round(sc * 3 * 0.65 / 10) * 10;
            if(s.money < fee) return '你算了算，这笔钱现在拿不出来，只好想别的办法。';
            B.adjust(-fee); s.storeCap = cap + 4; B.save();
            return '隔壁空了很久，房东要价不高。你把墙打通，货全挪了过去。<br><br>支出 ' + money(fee) + ' · 库房容量 +4';
          }},
        { label:'低价清一批', run: function(){
            var s = B.S, names = [], got = 0;
            for(var i=0;i<3;i++){
              if(!s.store.length) break;
              var k = Math.floor(Math.random() * s.store.length), it = s.store[k];
              var p = Math.max(50, Math.round(sellPrice(it.base) * 0.6));
              s.store.splice(k, 1); got += p; names.push(it.name);
            }
            B.adjust(got);
            return '你把三件货摆在门口，挂了张清仓的牌子，半天出完。<br><br>' + (names.join('、') || '几件旧货') + '<br>现金 +' + money(got);
          }},
        { label:'先拖着', ghost:true, run: function(){
            if(Math.random() < 0.4){
              var g = cash(0.006, 0.012, 200, 12000); B.adjust(-g);
              return '拖到第五天，罚单还是来了。<br><br>支出 ' + money(g);
            }
            return '你把货往里挪了半米，勉强让开了通道。检查的人看了两眼，没说什么。';
          }}
      ]},

    { id:'debt', tone:'neutral', w:6, title:'老李拿东西抵账',
      cond: function(s){ return s.money < 2000; },
      body: function(){ return '常来的老李站在门口搓手，说上回赊的那笔钱实在还不上了，家里有件东西，问你要不要拿去抵。'; },
      choices: [
        { label:'收下抵账', run: function(){
            var it = giveItem(2, false);
            return '他把东西放在柜台上，说了声对不住，走了。你翻了翻，是【' + it.name + '】，值 ' + money(it.base) + '。<br><br>' + where(it);
          }},
        { label:'再宽他几天', run: function(){
            var s = B.S; s.free = (s.free || 0) + 1; B.save();
            return '你摆摆手说算了，什么时候有什么时候给。他愣了一下，出门时把门口那堆纸箱顺走卖了。<br><br>今天的免费包裹 +1';
          }}
      ]},

    { id:'hawker', tone:'neutral', w:6, title:'巷口的内部货',
      cond: function(){ if(!st) state(); return typeof st.lastBox === 'number' && (B.day - st.lastBox) >= 3; },
      body: function(){ return '巷口蹲着个人，脚边一只蛇皮袋，拉链只拉了一半。他说是仓库里流出来的内部货，不还价，一口价。'; },
      choices: [
        { label:'掏钱', run: function(){
            var price = cash(0.008, 0.016, 300, 9000);
            if(B.S.money < price) return '你摸了摸口袋，钱不够。他看了你一眼，把袋子往怀里搂了搂。';
            B.adjust(-price);
            if(Math.random() < 0.6){
              var it = giveItem(5, false);
              return '他收了钱，把袋子往你手里一塞就走了。<br><br>支出 ' + money(price) + ' · 获得【' + it.name + '】，值 ' + money(it.base) + ' · ' + where(it);
            }
            return '袋子倒出来，是一堆压扁的纸盒和两只断了腿的塑料衣架。<br><br>支出 ' + money(price);
          }},
        { label:'不买', ghost:true, run: function(){
            return '他看你不接话，把拉链拉上，往巷子深处去了。';
          }}
      ]},

    { id:'shadow', tone:'bad', w:5, title:'那人又来了',
      cond: function(){ if(!st) state(); return !!st.lost; },
      body: function(){ return '你在门口看见一个人，鞋跟磨得歪向一边。上回撬窗的就是这双鞋。他也看见你了，没走。'; },
      choices: [
        { label:'报警', run: function(){
            B.adjust(-500);
            if(Math.random() < 0.5){
              st.lost = false; B.save();
              var g = cash(0.03, 0.06, 800, 50000); B.adjust(g);
              return '人在所里待了半天，托人把东西退了回来，还补了一笔钱。<br><br>支出 ' + money(500) + ' · 追回 ' + money(g);
            }
            return '笔录做完，人放了，东西还是没有下落。<br><br>支出 ' + money(500);
          }},
        { label:'自己跟上去', run: function(){
            if(Math.random() < 0.35){
              st.lost = false; B.save();
              var g = cash(0.02, 0.05, 500, 40000); B.adjust(g);
              return '你跟了两条街，在一家当铺门口把他堵住了。他没敢动手，把东西还了，还赔了一笔。<br><br>现金 +' + money(g);
            }
            var med = cash(0.004, 0.01, 200, 10000); B.adjust(-med);
            return '拐角处他回过头。你还没看清，肋骨上就挨了一下。<br><br>医药费 ' + money(med);
          }},
        { label:'当没看见', ghost:true, run: function(){
            return '你转身进门，把卷帘门拉到底。';
          }}
      ]},

    { id:'press', tone:'good', w:5, title:'区报的记者来了',
      cond: function(s){ return s.museum.length >= 10; },
      body: function(){ return '区报的记者扛着相机来，说想写一篇老城区私人收藏的稿子，问你能不能进去拍。'; },
      choices: [
        { label:'让他拍', run: function(){
            var s = B.S, sum = 0, i;
            for(i=0;i<s.museum.length;i++) sum += s.museum[i].value;
            var g = Math.max(300, Math.min(50000, Math.round(sum * 0.05 / 10) * 10));
            B.adjust(g);
            return '稿子登在周末版，占了大半个版面。之后两天来的人明显多了，门口那只铁皮盒塞了不少零钱。<br><br>参观收入 +' + money(g);
          }},
        { label:'只拍门脸', run: function(){
            B.adjust(150);
            return '他拍了张门脸，问了两个问题就走了。稿子登出来只有一小块。<br><br>稿费 +' + money(150);
          }}
      ]},

    { id:'appraise', tone:'neutral', w:6, title:'拎放大镜的老头',
      cond: function(s){ return s.store.length >= 5; },
      body: function(){ return '一个拎着放大镜的老头挨家挨户敲门，说能看货，看不准不要钱。'; },
      choices: [
        { label:'让他看', run: function(){
            var fee = cash(0.005, 0.01, 200, 6000);
            if(B.S.money < fee) return '你摸了摸口袋，说改天吧。他也不恼，往下一家去了。';
            B.adjust(-fee);
            var s = B.S, k = 0, i;
            for(i=1;i<s.store.length;i++) if(s.store[i].base > s.store[k].base) k = i;
            var it = s.store[k], before = it.base;
            if(Math.random() < 0.5){
              it.base = Math.round(before * 1.25);
              return '他对着光看了很久，说这是好东西，你之前低估了。<br><br>鉴定费 ' + money(fee) + ' · 【' + it.name + '】估值 ' + money(before) + ' 变成 ' + money(it.base);
            }
            it.base = Math.max(50, Math.round(before * 0.7));
            return '他看了半分钟就放下了，说这是后仿的，工不对。<br><br>鉴定费 ' + money(fee) + ' · 【' + it.name + '】估值 ' + money(before) + ' 变成 ' + money(it.base);
          }},
        { label:'不用', ghost:true, run: function(){
            return '你说自己看货还行，把门关上了。';
          }}
      ]},

    { id:'kids', tone:'neutral', w:6, title:'一颗球砸了玻璃',
      cond: function(s){ return (s.day || 1) >= 15; },
      body: function(){ return '一颗球从巷子里飞过来，玻璃碎了一角。隔壁小孩站在那儿，手里还攥着球拍。'; },
      choices: [
        { label:'找他家长', run: function(){
            var g = cash(0.003, 0.008, 200, 8000); B.adjust(g);
            return '他妈拎着孩子过来赔了钱，一路数落。孩子低着头，眼睛往你货架上看。<br><br>赔偿 +' + money(g);
          }},
        { label:'算了', run: function(){
            st.kind = (st.kind || 0) + 1; bond('kid', '小满');
            var s = B.S; s.free = (s.free || 0) + 1; B.save();
            return '你说算了，下回往空地打。第二天他抱着一摞纸箱站在门口，说是帮你收的。<br><br>今天的免费包裹 +1';
          }}
      ]},

    { id:'offer', tone:'neutral', w:5, title:'有人想买你最好的那件',
      cond: function(s){
        var mx = 0, i;
        for(i=0;i<s.museum.length;i++) if(s.museum[i].value > mx) mx = s.museum[i].value;
        return mx >= 30000;
      },
      body: function(){
        var s = B.S, k = -1, i;
        for(i=0;i<s.museum.length;i++) if(!s.museum[i].relic && (k < 0 || s.museum[i].value > s.museum[k].value)) k = i;
        if(k < 0){ st.kind = (st.kind || 0) + 1; B.save();
          return '老先生在镇馆之宝前站了半小时，最后摇摇头：这件我知道来路，好好摆着吧。'; }
        return '一个拄拐的老先生在展柜前站了半小时，最后抬头问你：【' + s.museum[k].name + '】，卖不卖？他出价不低。';
      },
      choices: [
        { label:'卖', run: function(){
            var s = B.S, k = -1, i;
            for(i=0;i<s.museum.length;i++) if(!s.museum[i].relic && (k < 0 || s.museum[i].value > s.museum[k].value)) k = i;
            var it = s.museum[k], p = Math.round(it.value * 1.45 / 10) * 10;
            s.museum.splice(k, 1); B.adjust(p);
            return '他数钱的时候手很稳。东西包好，他抱在怀里，走得比来时慢。<br><br>现金 +' + money(p) + ' · 【' + it.name + '】已出手';
          }},
        { label:'不卖', run: function(){
            st.kind = (st.kind || 0) + 1; B.save();
            return '他点点头说理解，留下名片，又买了一张年票。';
          }}
      ]},

    { id:'stray', tone:'neutral', w:5, title:'它把崽子带来了',
      cond: function(){ if(!st) state(); return (st.kind || 0) >= 1; },
      body: function(){ return '卷帘门拉到一半，一只橘猫从缝里钻进来，后头跟着三只小的。它熟门熟路地跳上柜台，回头看你。'; },
      choices: [
        { label:'留下', run: function(){
            st.pet = B.day; B.save();
            return '你找出一个旧纸箱，垫了件不穿的T恤。它趴进去就不动了。<br><br>往后它隔一阵会叼点东西回来';
          }},
        { label:'赶出去', ghost:true, run: function(){
            return '你跺了跺脚。它看了你两秒，叼起一只崽子，从缝里走了。';
          }}
      ]},

    { id:'cousin', tone:'neutral', w:5, title:'表弟来投奔',
      cond: function(s){ return (s.day || 1) >= 25; },
      body: function(){ return '一个自称你表弟的年轻人拎着行李箱站在门口，说在城里找了半个月工作没找着，想在你那儿挤几天。'; },
      choices: [
        { label:'让他住下', run: function(){
            B.adjust(-300); st.cousin = B.day; B.save();
            return '你把里屋那张折叠床支起来。他睡得很沉，半夜还在说梦话。<br><br>支出 ' + money(300) + ' · 半个月伙食';
          }},
        { label:'给点车费', run: function(){
            B.adjust(-200);
            return '你塞给他两百块，说车站往东走两个路口。他接过去，没抬头。<br><br>支出 ' + money(200);
          }}
      ]},

    /* ---------------- 老陈的事：认识他之后才会遇上 ---------------- */

    { id:'chen-tea', tone:'good', w:8, title:'收摊以后的那壶茶',
      cond: function(){ var c = B.state('chen'); return !!c.met; },
      body: function(){ return '侧门锁上，人都走了。老陈说走，喝口茶。巷子口那家小铺还亮着灯，他给自己倒一杯，也给你倒一杯。'; },
      choices: [
        { label:'坐下，问他明天放什么货', run: function(){
            var c = B.state('chen'); c.tip = (c.tip|0) + 1; B.save();
            var lv = (c.lv||0); c.lv = Math.max(lv, 1); B.save();
            return '他用指节敲了敲桌面：明天第三车，纸壳包的，行里没人看好。你要真想要，别等别人开口。' +
                   '<br><br>你记下了。<br><span class="sub" style="font-size:11px">下一场有一车冷场的货，起拍价拿走</span>';
          }},
        { label:'喝完就走', ghost:true, run: function(){
            return '茶有点涩，你喝了两口就放下了。他也没留你。';
          }}
      ]},

    { id:'chen-loan', tone:'neutral', w:6, title:'老陈开不了口',
      cond: function(){ var c = B.state('chen'); return !!c.met && B.S.money >= 2000; },
      body: function(){ return '老陈在你门口站了半天，手里捏着烟没点。最后说：儿子那边要交一笔钱，我手头差三千，下月发了我还你。'; },
      choices: [
        { label:'借他三千', run: function(){
            if(B.S.money < 3000) return '你翻了翻钱箱，这个数实在拿不出来。他摆摆手说算了。';
            B.adjust(-3000);
            var c = B.state('chen'); c.owe = B.day + 12; c.oweAmt = 3600; c.lv = Math.min(3, (c.lv||0) + 1); B.save();
            return '你数了三千给他。他接过去，捏在手里没立刻揣起来。<br><br>支出 ' + money(3000) + ' · 他说下月还';
          }},
        { label:'借他一千', run: function(){
            if(B.S.money < 1000) return '你掏了掏口袋，只够几百。他说不用了。';
            B.adjust(-1000);
            var c = B.state('chen'); c.owe = B.day + 14; c.oweAmt = 1200; B.save();
            return '你把一千块推过去：先拿着。他看了你一眼，收下了。<br><br>支出 ' + money(1000);
          }},
        { label:'说手头也紧', ghost:true, run: function(){
            return '你说这个月压了货，实在腾不出来。他点点头：我懂，我再想办法。走的时候烟还是没点。';
          }}
      ]},

    { id:'chen-shop', tone:'good', w:6, title:'替他看半天柜台',
      cond: function(){ var c = B.state('chen'); return !!c.met; },
      body: function(){ return '老陈要去医院复查，行里没人替。他把钥匙给你：就半天，有人来问价，你就说等他回来。'; },
      choices: [
        { label:'答应', run: function(){
            var c = B.state('chen'); c.lv = Math.min(3, (c.lv||0) + 1); B.save();
            var it = giveItem(4, false);
            return '半天来了四个人，两个问价，一个问厕所，还有一个只是进来避风。' +
                   '他下午回来，从包里摸出一样东西塞给你：拿着，不值钱。<br><br>' +
                   '获得【' + it.name + '】，' + where(it);
          }},
        { label:'推掉', ghost:true, run: function(){
            return '你说自己也走不开。他把钥匙揣回去，说没事，改天再去。';
          }}
      ]},

    /* ---------------- 转危为安：你帮过的人，这回帮了你 ---------------- */

    { id:'rescue', tone:'good', w:10, title:'后窗上的划痕',
      cond: function(s){
        if(!st) state();
        if(!s.museum.length) return false;
        var k, ok = false;
        for(k in st.bonds){ if((st.bonds[k].lv||0) >= 1 && (B.day - st.bonds[k].day) >= 4) ok = true; }
        return ok;
      },
      body: function(){
        var k = bondTop();
        cur.who = k;
        var how = {
          cat:  '李姐半夜起来喂猫，看见后窗底下蹲着个人影。她抄起扫帚喊了一嗓子，那人翻墙跑了。',
          zhang:'老张起夜，看见巷子里有手电光。他拎着晾衣杆站在后门口，那人跟他打了个照面，转身走了。',
          kid:  '小满在楼下打球，看见有人从你家后墙翻出来，抱着球一路喊，半条街的灯都亮了。',
          shen: '沈先生的车停在巷口，他没下车，只把远光灯打开，照着那个人，一直照到他自己走掉。',
          dog:  '那条黄狗不知什么时候卧在后门。半夜有人来，它叫得整条巷子都醒了。'
        }[k] || (st.bonds[k].n + '路过，看见后窗被人撬了，喊了一声。');
        return '后半夜，有人摸到你博物馆的后窗。<br><br>' + how +
               '<br><br>展柜一格没少。第二天早上你才看见窗框上的划痕。';
      },
      choices: [
        { label:'包个红包送过去', run: function(){
            var g = cash(0.008, 0.016, 200, 8000);
            B.adjust(-g);
            var b = st.bonds[cur.who]; if(b){ b.lv = Math.min(3, (b.lv||0) + 1); b.day = B.day; }
            B.save();
            return '你把钱塞过去，对方推了两下还是收了。<br><br>支出 ' + money(g) + ' · 这份情记到第二层';
          }},
        { label:'送点他正缺的东西', run: function(){
            var gift = { cat:'两箱猫罐头', zhang:'两条烟', kid:'一副新球拍', shen:'一盒好茶', dog:'两根火腿肠' }[cur.who] || '一点心意';
            var g = Math.max(40, Math.round(cash(0.003, 0.006, 60, 1200)));
            B.adjust(-g);
            var b = st.bonds[cur.who]; if(b){ b.lv = Math.min(3, (b.lv||0) + 1); b.day = B.day; }
            B.save();
            return '你买了' + gift + '，趁热送过去。对方愣了一下，笑出了声。<br><br>支出 ' + money(g) + ' · 这份情记到第二层';
          }},
        { label:'口头道谢', run: function(){
            return '你说改天请你吃饭。对方摆摆手：邻里之间，说这个干什么。';
          }},
        { label:'装作不知道', ghost:true, run: function(){
            var b = st.bonds[cur.who];
            if(b){ b.lv = 0; b.day = B.day; }
            st.cold = (st.cold|0) + 1; B.save();
            return '你换了把锁，没提这件事。后来在巷子里碰见，对方点了下头就走过去了。';
          }}
      ]},

    /* ---------------- 老周的事：07号，那个总坐在后排的人 ---------------- */

    { id:'rival-table', tone:'neutral', w:9, title:'有人请你坐一桌',
      cond: function(){ var r = B.state('rival'); return !!r.met && (r.grudge||0) >= 2 && !r.peace; },
      body: function(){ return '采买的老宋拐到你门口：周老板说了，都是吃饭的手艺，犯不上见回面抢一回。找天晚上，摆一桌，把话说开？'; },
      choices: [
        { label:'应约，摆一桌', run: function(){
            var g = cash(0.004, 0.008, 400, 20000); B.adjust(-g);
            var r = B.state('rival');
            if(Math.random() < 0.6){
              r.grudge = Math.max(0, (r.grudge||0) - 2); B.save();
              return '酒过三巡，他把杯子顿下：你抢你的，我抢我的，场上见真章，场下是场下。<br><br>支出 ' + money(g) + ' · 怨气消了一截';
            }
            r.grudge = Math.max(0, (r.grudge||0) - 1); B.save();
            return '这顿饭吃得很客气，也很空。他送你到门口：改天再聚。<br><br>支出 ' + money(g) + ' · 话没说透，但好歹吃了饭';
          }},
        { label:'让老陈作陪', show: function(){ return B.state('chen').lv >= 1; }, run: function(){
            var g = cash(0.002, 0.004, 300, 9000); B.adjust(-g);
            var r = B.state('rival');
            if(Math.random() < 0.8){
              r.grudge = Math.max(0, (r.grudge||0) - 2); B.save();
              return '有老陈在中间坐镇，话就好说了。散场时老周拍了拍你肩膀：年轻人，手上有点准头。<br><br>支出 ' + money(g) + ' · 怨气消了一截';
            }
            return '老陈说了半天，老周光笑不接话。这桌饭算是白请了。<br><br>支出 ' + money(g);
          }},
        { label:'回他：场上见', ghost:true, run: function(){
            var r = B.state('rival'); r.grudge = Math.min(6, (r.grudge||0) + 1); B.save();
            return '老宋把话带到，回头传回来一个字：好。<br><br>听着不像善意的那个好。';
          }}
      ]},

    { id:'rival-wind', tone:'bad', w:7, title:'风声不好听',
      cond: function(){ var r = B.state('rival'); return !!r.met && (r.grudge||0) >= 2 && !r.peace; },
      body: function(){ return '这几天行里有人嚼舌根，说你的货来路不干净，说你是拆了别人的箱子再卖的。你用脚指头想都知道是谁放的风。'; },
      choices: [
        { label:'花钱登报澄清', run: function(){
            var g = cash(0.002, 0.004, 200, 6000); B.adjust(-g);
            return '报屁股上登了一小块声明。风声这种东西，盖过去比辩过去快。<br><br>支出 ' + money(g);
          }},
        { label:'找老陈出面', show: function(){ return B.state('chen').lv >= 1; }, run: function(){
            var r = B.state('rival');
            if(Math.random() < 0.7){
              return '老陈在行里坐了三十年，他说你这人干净，比十张报纸都管用。风声几天就停了。';
            }
            r.chill = B.day + 10; B.save();
            return '老陈摇摇头：他这回是存心的，我说话压不住。接下来几天，你的货怕是要受冷眼。';
          }},
        { label:'不理，让它过去', ghost:true, run: function(){
            var r = B.state('rival'); r.chill = B.day + 10; B.save();
            return '你不接这个茬。风声停没停不知道，反正接下来几场，看你的车的人少了些。';
          }}
      ]},

    { id:'rival-drink', tone:'neutral', w:10, title:'巷口的酒',
      cond: function(){ var r = B.state('rival'); return !!r.met && (r.grudge||0) >= 4 && !r.peace; },
      body: function(){ return '收摊后巷口的小酒馆，老周一个人坐着，面前两杯酒。他看见你，把其中一杯往对面推了推。'; },
      choices: [
        { label:'坐下，把这杯喝了', run: function(){
            var g = cash(0.006, 0.012, 600, 30000); B.adjust(-g);
            var r = B.state('rival');
            r.peace = true; r.grudge = 1; r.hard = false; B.save();
            return '他没说软话，就说了一句：你小子比我当年狠。我服这个。<br><br>' +
                   '酒钱你抢着付了，支出 ' + money(g) + ' · 从这往后，场上他还抢，但不下死手了';
          }},
        { label:'站着跟他碰一杯，就走', run: function(){
            var g = Math.min(200, Math.max(60, Math.round(B.S.money * 0.001))); B.adjust(-g);
            var r = B.state('rival'); r.hard = true; B.save();
            return '你把酒一口干了，杯子扣在桌上。他笑了笑，自己把那杯也喝了。<br><br>支出 ' + money(g) + ' · 他记住了这个动作。之后跟你抢，只会更狠。';
          }},
        { label:'当没看见，绕开走', ghost:true, run: function(){
            var r = B.state('rival'); r.hard = true; B.save();
            return '你从街对面走的。第二天他就知道了。<br>这种人，你退一步他进三步。';
          }}
      ]},

    { id:'rival-tip', tone:'good', w:6, title:'一张折起来的纸条',
      cond: function(){ var r = B.state('rival'); return !!r.peace; },
      body: function(){ return '门缝里塞着一张折起来的纸条，字很硬：明天头一车，有看头。——没落款，不用落款。'; },
      choices: [
        { label:'记下，回头谢他', run: function(){
            var r = B.state('rival'); r.tip = 1; B.save();
            var g = Math.min(300, Math.max(80, Math.round(B.S.money * 0.002))); B.adjust(-g);
            return '第二天散场，你托老宋捎了两条烟过去。烟收了，话没有。<br><br>支出 ' + money(g) + ' · 下一场头一车，有点东西';
          }},
        { label:'收着就是', run: function(){
            var r = B.state('rival'); r.tip = 1; B.save();
            return '你把纸条收进口袋。和了之后，他还是那个不爱说话的人。<br>下一场头一车，有点东西。';
          }}
      ]}
  ];

  /* ---------------- 展示 ---------------- */
  function toneOf(t){
    if(t === 'bad') return { c:'#c9705a', n:'出了点事' };
    if(t === 'good') return { c:'#7fbf95', n:'街上的事' };
    return { c:'#c09a6a', n:'街上的事' };
  }

  /* 条件事件：cond 返回 false 就不进池子。不满足条件的事，不该发生在你身上 */
  function okCond(e){
    if(!e.cond) return true;
    try{ return !!e.cond(B.S); }catch(err){ return false; }
  }

  function eligible(){
    var list = POOL.filter(function(e){
      if(st.log.indexOf(e.id) >= 0) return false;
      return okCond(e);
    });
    return list.length ? list : POOL.slice();
  }

  /* 入会之后，好事更容易找上门 */
  function weightOf(e){
    if(st && st.guild && e.tone === 'good') return e.w * 1.35;
    return e.w;
  }

  function pickOne(){
    var list = eligible(), total = 0, i;
    for(i=0;i<list.length;i++) total += weightOf(list[i]);
    var r = Math.random() * total;
    for(i=0;i<list.length;i++){ r -= weightOf(list[i]); if(r <= 0) return list[i]; }
    return list[0];
  }

  function ask(ev){
    cur = { ev: ev, victim: null };
    var tn = toneOf(ev.tone), body;
    try{ body = ev.body() || ''; }catch(e){ body = ''; }
    /* show() 为假的选择不出现：有些话，得先有那个交情才说得出口 */
    var btns = ev.choices.map(function(c, i){
      var ok = true;
      if(typeof c.show === 'function'){ try{ ok = !!c.show(); }catch(e){ ok = false; } }
      if(!ok) return '';
      return '<button class="btn' + (c.ghost ? ' ghost' : '') + '" onclick="__fate.pick(' + i + ')">' + c.label + '</button>';
    }).join('');
    B.panel(
      '<div class="card notice" style="text-align:left">' +
        '<div style="font-size:10.5px;letter-spacing:2px;color:' + tn.c + ';margin-bottom:7px">' + tn.n + '</div>' +
        '<h3 style="margin:0 0 9px">' + ev.title + '</h3>' +
        '<p class="sub" style="line-height:1.95;margin:0 0 14px">' + body + '</p>' +
        btns +
      '</div>'
    );
  }

  function pick(i){
    if(busy || !cur) return;
    var ev = cur.ev, c = ev.choices[i];
    if(!c) return;
    if(!st) state();
    busy = true;
    var out = '';
    try{ out = c.run() || ''; }catch(e){ out = '这事最后不了了之。'; console.error('[fate]', e); }
    try{
      st.count = (st.count || 0) + 1;
      st.log.unshift(ev.id); st.log = st.log.slice(0, 4);
      st.next = B.day + rollGap();
      B.save();
    }catch(e){ console.error('[fate:state]', e); }
    B.refresh();
    B.panel(
      '<div class="card notice" style="text-align:left">' +
        '<div style="font-size:10.5px;letter-spacing:2px;color:' + toneOf(ev.tone).c + ';margin-bottom:7px">' + ev.title + '</div>' +
        '<p class="sub" style="line-height:1.95;margin:0 0 14px">' + out + '</p>' +
        '<button class="btn" onclick="__fate.done()">知道了</button>' +
      '</div>'
    );
    busy = false;
  }

  /* 等别的弹窗先说完，再上街上的事 */
  function later(fn, day){
    var tries = 0;
    function check(){
      var m = document.getElementById('mask');
      if(m && !m.classList.contains('hide')){
        if(++tries > 30){ st.next = day; B.save(); return; }
        setTimeout(check, 500); return;
      }
      fn();
    }
    setTimeout(check, 700);
  }

  function maybe(day){
    if(busy || cur || !B.ready) return;
    if(B.S.auction) return;               /* 拍卖进行中不打断，等下一场 */
    state();
    if(day < st.next) return;
    var ev = pickOne();
    if(!ev) return;
    st.next = day + rollGap();
    B.save();
    later(function(){ ask(ev); }, day);
  }

  window.__fate = {
    pick: pick,
    done: function(){ cur = null; B.close(); },
    force: function(id){
      var ev = null;
      for(var i=0;i<POOL.length;i++) if(POOL[i].id === id) ev = POOL[i];
      if(ev){ state(); cur = null; ask(ev); return true; }
      return false;
    },
    list: function(){ return POOL.map(function(e){ return e.id; }); },
    dist: function(n){
      if(!st) state();
      var c = {}, i, e;
      for(i=0;i<n;i++){ e = pickOne(); c[e.id] = (c[e.id] || 0) + 1; }
      return c;
    },
    gap: rollGap
  };

  /* 时间到了才兑现的事：猫叼东西回来、表弟住满走人 */
  function follow(day){
    var changed = false;
    if(st.pet && day - st.pet >= 8){
      st.pet = day; changed = true;
      if(Math.random() < 0.5){
        var it = giveItem(1, false);
        B.toast('橘猫叼回来一样东西：【' + it.name + '】');
      }
    }
    if(st.cousin && day - st.cousin >= 12){
      st.cousin = 0; changed = true;
      var it2 = giveItem(3, false);
      B.toast('表弟走了，留下一件【' + it2.name + '】');
    }

    /* 老陈借的钱，到日子会还 */
    var c = B.state('chen');
    if(c.owe && day >= c.owe){
      var back = c.oweAmt || 3000;
      c.owe = 0; c.oweAmt = 0; c.lv = Math.min(3, (c.lv||0) + 1);
      B.adjust(back); changed = true;
      B.toast('老陈把钱还了，' + money(back) + '，多的算利息');
    }

    /* 交情深了，隔一阵会有人往你门口放点东西 */
    var k;
    for(k in st.bonds){
      var b = st.bonds[k];
      if((b.lv||0) >= 2 && day - b.day >= 9 && Math.random() < 0.4){
        b.day = day; changed = true;
        var g = giveItem(2, false);
        B.toast(b.n + ' 送来一样东西：【' + g.name + '】');
      }
    }
    if(changed) B.save();
  }

  G.reg('fate', {
    init: function(){
      /* 记录最后一次开箱的日子，「多久没开张」要用 */
      G.on('box', function(){
        state();
        st.lastBox = B.day;
        B.save();
      });
    },
    tick: function(day){ state(); follow(day); maybe(day); },
    render: function(){}
  });
})();

})();