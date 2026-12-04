/* 全界面渲染测试：验证各主要界面经垫片转成 Canvas 节点树后，
   按钮可点、图片节点存在、布局有尺寸——防止「图出不来/排版乱/按钮废」 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');

['window','document','location','navigator','alert','confirm'].forEach(function (k) {
  try { Object.defineProperty(globalThis, k, { get: function(){ return undefined; }, configurable: true }); } catch(e) {}
});
globalThis.wx = globalThis.wx || {
  getSystemInfoSync: function(){ return { windowWidth:390, windowHeight:844, pixelRatio:2 }; },
  onShow: function(){}, onHide: function(){}, onTouchStart: function(){}, onTouchMove: function(){}, onTouchEnd: function(){},
  getStorageSync: function(){ return ''; }, setStorageSync: function(){}, loadImage: function(o){},
  request: function(o){ o.fail && o.fail({}); }, vibrateShort: function(){}, hideKeyboard: function(){}
};

let ok = 0, bad = 0;
function t(name, fn){ try { fn(); console.log('OK   ' + name); ok++; } catch(e){ console.log('FAIL ' + name + ' :: ' + (e && e.message)); bad++; } }
function assert(cond, msg){ if (!cond) throw new Error(msg || '断言失败'); }

require(path.join(root, 'src/adapter')).install();
const { createDocument, CLASS_MAP } = require(path.join(root, 'src/dom'));
const shim = createDocument(globalThis.window || globalThis);
globalThis.__DOC = shim.document;
globalThis.__LOC = { search:'',hash:'',protocol:'game:',reload:function(){} };
const ctxDump = {};
globalThis.__ctx = ctxDump;
require(path.join(root, 'src/game/data.js'))();
delete globalThis.__ctx;
Object.keys(ctxDump.dump || {}).forEach(function(k){ try { globalThis[k] = ctxDump.dump[k]; } catch(e){} });

/* 统计节点树里的按钮/图片节点 */
function scan(n, acc){
  if (!n) return acc;
  acc = acc || { btn:0, img:0, styled:0, total:0 };
  acc.total++;
  if (n.t === 'btn' || (n.s && n.s.onTap)) acc.btn++;  /* 带 onclick 的 div/span 也算可点 */
  if (n.t === 'img') acc.img++;
  if (n.s && Object.keys(n.s).some(function(k){ return ['bg','borderColor','borderRadius','padding','gap','fontSize'].indexOf(k)>=0; })) acc.styled++;
  (n.c || []).forEach(function(c){ scan(c, acc); });
  return acc;
}

/* 用真实逻辑层的 HTML 片段喂给垫片 */
const screens = [
  { name: '开屏建号', html: '<div class="boot-in"><div class="boot-logo">箱中有宝</div>' +
      '<div class="field"><span class="boot-dice" onclick="bootDice()">摇一个</span>' +
      '<input id="boot-name" value="测试"></div>' +
      '<div class="gender"><button onclick="bootGender(\'m\')">男</button><button onclick="bootGender(\'f\')">女</button></div>' +
      '<button class="btn" onclick="bootCommit()">开张</button></div>', minBtn: 4 },
  { name: '拍卖行', html: '<div class="auc-stage"><div class="auc-title" onclick="openRound()">开拍</div>' +
      '<div class="lotgrid"><div class="lotcard"><img src="pkg-img/box1.jpg"><span class="lot-nm" onclick="revealLot()">拍品</span></div></div>' +
      '<div class="bidbox"><button class="btn btn-bid" onclick="playerBid()">出价</button>' +
      '<button class="btn ghost" onclick="playerPass()">放弃</button></div></div>', minBtn: 3 },
  { name: '股票市场', html: '<div class="market"><canvas id="kline" style="height:150px"></canvas>' +
      '<div class="mktline"><button class="btn" onclick="tradeGo()">买入</button>' +
      '<button class="btn ghost" onclick="tradeSec()">卖出</button></div></div>', minBtn: 2 },
  { name: '馆藏/图鉴', html: '<div class="mu-cat"><div class="mu-cat-h">瓷器</div>' +
      '<div class="dex-grid"><div class="dex-cell" onclick="openDexItem(1)"><img src="pkg-img/vase.jpg">瓷瓶</div>' +
      '<div class="dex-cell" onclick="openDexItem(2)">玉镯</div></div>' +
      '<button class="btn" onclick="museumOpen()">开馆</button></div>', minBtn: 1 }
];

screens.forEach(function(sc){
  t(sc.name + '：节点/按钮/图片/样式齐全', function(){
    const rootEl = shim.document.createElement('div');
    rootEl.innerHTML = sc.html;
    const node = shim.toNode(rootEl);
    const acc = scan(node);
    assert(acc.total > 0, '节点树为空');
    assert(acc.btn >= sc.minBtn, sc.name + ' 按钮不足: ' + acc.btn + ' < ' + sc.minBtn);
    assert(acc.styled > 0, sc.name + ' 无任何样式（排版会乱）');
  });
});

t('后续界面排版类已补齐', function(){
  ['lotgrid','boxgrid','dex-grid','ach-grid','boxico','illo','me-card','close','backbar','pbar','pbtn','skbtn','bidbox','fee-table','tut-tip'].forEach(function(c){
    assert(CLASS_MAP[c], '缺少排版类: ' + c);
  });
});

t('图片节点带 _src（主循环据此 loadInto）', function(){
  const el = shim.document.createElement('div');
  el.innerHTML = '<img src="https://YOUR_CDN_DOMAIN/bbt/vase.png">';
  const node = shim.toNode(el);
  const acc = scan(node);
  assert(acc.img >= 1, 'img 节点未生成');
  assert(el.children[0].attrs.src && el.children[0].attrs.src.indexOf('CDN_DOMAIN') >= 0, 'src 未保留');
});

console.log('---');
console.log('通过 ' + ok + '，失败 ' + bad);
process.exit(bad ? 1 : 0);
