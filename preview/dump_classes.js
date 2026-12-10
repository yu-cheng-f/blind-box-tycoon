/* 统计九个场景实际用到的 class，与 CLASS_MAP 对比，找出「用的多但没映射」的 */
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const root = '/workspace/wx-minigame';
const SW = 390, SH = 844;
globalThis.__SCREEN = { w: SW, h: SH, dpr: 1 };
const _st = {};
globalThis.wx = {
  getSystemInfoSync: () => ({ windowWidth: SW, windowHeight: SH, pixelRatio: 1 }),
  onShow() {}, onHide() {}, onTouchStart() {}, onTouchMove() {}, onTouchEnd() {},
  getStorageSync: k => (k in _st ? _st[k] : ''), setStorageSync: (k, v) => { _st[k] = v; },
  removeStorageSync: k => { delete _st[k]; }, getStorageInfoSync: () => ({ keys: Object.keys(_st) }),
  loadImage() {}, request(o) { o.fail && o.fail({}); }, vibrateShort() {}, hideKeyboard() {}
};
require(root + '/src/adapter').install();
const { createDocument, CLASS_MAP } = require(root + '/src/dom');
const shim = createDocument(globalThis);
globalThis.__DOC = shim.document;
globalThis.__LOC = { search: '', hash: '', protocol: 'game:', reload() {} };
const dump = {};
globalThis.__ctx = dump;
require(root + '/src/game/data.js')();
delete globalThis.__ctx;
Object.keys(dump.dump || {}).forEach(k => { try { globalThis[k] = dump.dump[k]; } catch (e) {} });
shim.document.body.innerHTML = require(root + '/src/game/shell');
globalThis.$ = shim.$;

globalThis.appStart();
try { globalThis.lawOk && globalThis.lawOk(); } catch (e) {}
try { globalThis.launchDone && globalThis.launchDone(''); } catch (e) {}
try { globalThis.hideBoot && globalThis.hideBoot(); } catch (e) {}
try { globalThis.newGame && globalThis.newGame({}); } catch (e) {}

const count = {};
['hall', 'market', 'ach', 'courier', 'auction', 'museum', 'store', 'invest', 'me'].forEach(sc => {
  try { globalThis.switchTab && globalThis.switchTab(sc); } catch (e) {}
  const el = shim.document.querySelector('#scene-' + sc);
  if (!el) return;
  const html = el.innerHTML || '';
  [...html.matchAll(/class="([^"]+)"/g)].forEach(m => {
    m[1].split(/\s+/).forEach(c => { if (c) count[c] = (count[c] || 0) + 1; });
  });
});
const missing = Object.entries(count).filter(([c]) => !CLASS_MAP[c]).sort((a, b) => b[1] - a[1]);
console.log('场景内出现的 class 种类', Object.keys(count).length, '｜未映射', missing.length);
console.log('\n未映射（按出现次数）：');
missing.forEach(([c, n]) => console.log(`  ${String(n).padStart(3)}  ${c}`));
fs.writeFileSync(path.join(__dirname, 'class_missing.json'), JSON.stringify(missing));
