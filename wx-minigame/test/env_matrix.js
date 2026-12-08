/* ============================================================
 * V5.14 环境矩阵测试：把微信基础库 3.x 可能的 window/document 组合全跑一遍
 * C1 window 只读 undefined / document 残缺只读
 * C2 window 独立可写对象
 * C3 window 独立但冻结（不可扩展）★ 换机/换基础库最危险的一种
 * C4 window === globalThis 别名
 * C5 window / document 均只读 undefined
 *
 * 断言：任何组合下——
 *   1. 10 个逻辑文件全部加载成功（无 object is not extensible）
 *   2. 无 [mod] 找不到可挂载 / [lot] 找不到 renderAuction
 *   3. 无 [dom] onclick 出错（开屏按钮求值表可用）
 *   4. localStorage.length / key() 可用（存档槽枚举）
 *   5. globalThis 上 scrollTo/innerWidth/addEventListener 均已注入
 * ============================================================ */
'use strict';
const cp = require('child_process');
const CASES = ['C1', 'C2', 'C3', 'C4', 'C5'];

if (process.argv[2]) { runCase(process.argv[2]); }
else {
  let ok = 0, bad = 0;
  CASES.forEach(function (c) {
    try {
      const out = cp.execFileSync(process.execPath, [__filename, c], {
        encoding: 'utf8', timeout: 60000, env: Object.assign({}, process.env, { CASE: c })
      });
      const lines = out.trim().split('\n');
      const last = lines[lines.length - 1];
      if (last.indexOf('RESULT_OK') === 0) { console.log('OK   ' + c + '  ' + last.slice(10)); ok++; }
      else { console.log('FAIL ' + c + '  ' + last); bad++; }
    } catch (e) {
      console.log('FAIL ' + c + '  ' + String(e.stdout || '').trim().split('\n').slice(-3).join(' | ') + ' :: ' + e.message);
      bad++;
    }
  });
  console.log('通过 ' + ok + '，失败 ' + bad);
  process.exit(bad ? 1 : 0);
}

function runCase(CASE) {
  const root = '/workspace/wx-minigame/';
  const warns = [];
  const origWarn = console.warn, origLog = console.log;
  console.warn = function () { warns.push('W|' + Array.from(arguments).join(' ')); };
  console.error = function () { warns.push('E|' + Array.from(arguments).join(' ')); };
  console.log = function () { warns.push('L|' + Array.from(arguments).join(' ')); };

  let fakeWin = null, fakeDoc = {};
  function defRO(k, getter) {
    try { Object.defineProperty(globalThis, k, { get: getter, configurable: false }); } catch (e) {}
  }
  if (CASE === 'C1') {
    defRO('window', function () { return undefined; });
    defRO('document', function () { return fakeDoc; });
  } else if (CASE === 'C2') {
    fakeWin = { addEventListener: function () {}, removeEventListener: function () {}, scrollTo: function () {} };
    defRO('window', function () { return fakeWin; });
    defRO('document', function () { return fakeDoc; });
  } else if (CASE === 'C3') {
    fakeWin = Object.freeze({ addEventListener: function () {}, removeEventListener: function () {}, scrollTo: function () {} });
    defRO('window', function () { return fakeWin; });
    defRO('document', function () { return fakeDoc; });
  } else if (CASE === 'C4') {
    defRO('window', function () { return globalThis; });
    defRO('document', function () { return fakeDoc; });
  } else {
    defRO('window', function () { return undefined; });
    defRO('document', function () { return undefined; });
  }
  ['navigator', 'location', 'alert', 'confirm'].forEach(function (k) {
    try { Object.defineProperty(globalThis, k, { get: function () { return undefined; }, configurable: true }); } catch (e) {}
  });

  const mockCtx = new Proxy({}, {
    get: function (t, k) { return (k in t) ? t[k] : function () {}; },
    set: function (t, k, v) { t[k] = v; return true; }
  });
  globalThis.wx = {
    getSystemInfoSync: function () { return { windowWidth: 390, windowHeight: 844, pixelRatio: 2 }; },
    getStorageInfoSync: function () { return { keys: ['s1', 's2', 's3'] }; },
    createCanvas: function () { return { width: 390, height: 844, getContext: function () { return mockCtx; } }; },
    createOffscreenCanvas: function () { return { getContext: function () { return mockCtx; } }; },
    createImage: function () { return { set src(v) {}, onload: null, onerror: null }; },
    onShow: function () {}, onHide: function () {},
    onTouchStart: function () {}, onTouchMove: function () {}, onTouchEnd: function () {},
    getStorageSync: function (k) { return k === 's1' ? '{"day":3}' : ''; },
    setStorageSync: function () {}, removeStorageSync: function () {},
    loadSubpackage: function (o) { o && o.success && o.success(); },
    vibrateShort: function () {}, showKeyboard: function () {}, hideKeyboard: function () {},
    onKeyboardInput: function () {}, onKeyboardConfirm: function () {},
    request: function (o) { o && o.fail && o.fail({}); }, createWebAudioContext: null
  };

  const fails = [];
  function chk(name, cond) { if (!cond) fails.push(name); }

  require(root + 'src/adapter').install();
  const { createDocument } = require(root + 'src/dom');
  const shim = createDocument(globalThis);   /* V5.14：求值表恒为 globalThis */
  globalThis.__DOC = shim.document;
  globalThis.__LOC = { search: '', hash: '', protocol: 'game:', reload: function () {} };
  if (fakeDoc && typeof fakeDoc === 'object') {
    Object.getOwnPropertyNames(shim.document).forEach(function (k) {
      try {
        Object.defineProperty(fakeDoc, k, {
          configurable: true, enumerable: true,
          get: function () { return shim.document[k]; },
          set: function (x) { shim.document[k] = x; }
        });
      } catch (e) {}
    });
  }

  const ctxDump = {};
  globalThis.__ctx = ctxDump;
  try { require(root + 'src/game/data.js')(); }
  catch (e) { fails.push('data.js 加载抛 ' + e.message); }
  delete globalThis.__ctx;
  Object.keys(ctxDump.dump || {}).forEach(function (k) {
    globalThis[k] = ctxDump.dump[k];
    try { if (globalThis.window && globalThis.window !== globalThis) globalThis.window[k] = ctxDump.dump[k]; } catch (e) {}
  });
  const syncWin = globalThis.__syncWindowGlobals || function () {};
  ['logic_00', 'logic_01', 'logic_03', 'logic_04', 'logic_05', 'logic_06', 'logic_07', 'logic_08', 'logic_09']
    .forEach(function (n) {
      try { require(root + 'src/game/' + n + '.js'); syncWin(); }
      catch (e) { fails.push(n + ' 加载抛 ' + e.message); }
    });

  console.warn = function () { warns.push('CLICK|' + Array.from(arguments).join(' ')); };
  try { shim.evalInline("bootGender('M')"); } catch (e) { fails.push('bootGender 抛 ' + e.message); }
  try { shim.evalInline("bootPickSlot(0)"); } catch (e) { fails.push('bootPickSlot 抛 ' + e.message); }
  try { shim.evalInline("bootDice()"); } catch (e) { fails.push('bootDice 抛 ' + e.message); }
  console.warn = origWarn; console.log = origLog;

  const joined = warns.join('\n');
  chk('出现 [mod] 找不到可挂载', joined.indexOf('找不到可挂载') < 0);
  chk('出现 [lot] 找不到 renderAuction', joined.indexOf('找不到 renderAuction') < 0);
  chk('出现 [dom] onclick 出错', joined.indexOf('onclick 出错') < 0);
  chk('出现 object is not extensible', joined.indexOf('not extensible') < 0);
  chk('window 遮蔽未指向 globalThis', ctxDump.dump && typeof globalThis.renderAll === 'function');
  chk('renderAll 未被 mod 挂载', globalThis.renderAll && globalThis.renderAll.__hooked === true);
  /* renderAuction 被 logic_06/lot 与 logic_07 两层包装（后者最终生效），
     只要最终仍是可调用函数且无「找不到」警报，即证明冻结 window 下挂载链路完整 */
  chk('renderAuction 最终不可用', typeof globalThis.renderAuction === 'function');
  chk('localStorage.length 缺失', typeof globalThis.localStorage.length === 'number' && globalThis.localStorage.length === 3);
  chk('localStorage.key 缺失', typeof globalThis.localStorage.key === 'function' && globalThis.localStorage.key(0) === 's1');
  chk('globalThis.scrollTo 缺失', typeof globalThis.scrollTo === 'function');
  chk('globalThis.innerWidth 缺失', typeof globalThis.innerWidth === 'number');
  chk('globalThis.addEventListener 缺失', typeof globalThis.addEventListener === 'function');

  if (fails.length) { console.log('RESULT_FAIL ' + fails.join(' ; ')); }
  else { console.log('RESULT_OK 12 项断言全通过'); }
  process.exit(fails.length ? 1 : 0);
}
