/* ============================================================
 * 好友身家榜 · 主域
 *   1) 净资产变化 → wx.setUserCloudStorage 上报 KV（60s 节流）
 *   2) 右下角「榜」浮标（破纪录时红点）
 *   3) 打开面板 → postMessage 给开放数据域 → 把 sharedCanvas 贴到主画布
 *
 * 降级：touristappid / 开发者工具未登录时 getOpenDataContext 可能不可用，
 *       此时按钮变灰，点开给一行提示，绝不抛异常打断主循环。
 * ============================================================ */
'use strict';

var REPORT_GAP = 60000;          /* 两次上报最小间隔 */
var KEY_BEST = 'bbt.rank.best';
var KEY_LAST = 'bbt.rank.last';

function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
function rect(x, y, w, h) { return { x: x, y: y, w: w, h: h }; }
function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

function createRank(engine, opts) {
  opts = opts || {};
  var ctx = engine.ctx, W = engine.W, H = engine.H;
  var DPR = opts.dpr || 2;
  /* 开发者工具里 getFriendCloudStorage 不回调、sharedCanvas 也画不出东西，
     主域直接给中文提示，避免弹窗里一片空白（真机登录后走开放数据域） */
  var IS_DEVTOOLS = (function () {
    try {
      if (typeof wx === 'undefined' || typeof wx.getSystemInfoSync !== 'function') return false;
      var si = wx.getSystemInfoSync();
      return !!(si && si.platform === 'devtools');
    } catch (e) { return false; }
  })();
  var getScore = opts.getScore || function () { return 0; };
  var getDay = opts.getDay || function () { return 0; };
  var navH = opts.navH || 58;

  var best = num(safeGet(KEY_BEST));
  var lastAt = num(safeGet(KEY_LAST));
  var lastVal = -1;
  var newBest = false;          /* 红点：本次净资产刷新了自己历史最好 */
  var degraded = false;         /* 开放数据域不可用 */
  var open = false;
  var odc = null, shared = null;
  var checkAcc = 0;
  var fab = rect(0, 0, 40, 40);
  var card = { x: 0, y: 0, w: 0, h: 0 };
  var inner = { x: 0, y: 0, w: 0, h: 0 };
  var closeBtn = rect(0, 0, 0, 0);
  var pushed = 0;
  var lastSize = '';

  /* ---------------- 存储 ---------------- */
  function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) { } }

  /* ---------------- 开放数据域 ---------------- */
  function ctxOfOpenData() {
    if (odc || degraded) return odc;
    try {
      if (typeof wx === 'undefined' || typeof wx.getOpenDataContext !== 'function') { degraded = true; return null; }
      odc = wx.getOpenDataContext();
      shared = odc && odc.canvas;
      if (!shared) { degraded = true; odc = null; }
    } catch (e) { degraded = true; odc = null; shared = null; }
    return odc;
  }

  function post(msg) {
    var o = ctxOfOpenData();
    if (!o) return false;
    try { o.postMessage(msg); return true; } catch (e) { degraded = true; return false; }
  }

  /* ---------------- 上报 ---------------- */
  function canReport() {
    return typeof wx !== 'undefined' && typeof wx.setUserCloudStorage === 'function';
  }

  function maybeReport(force) {
    var nw = 0;
    try { nw = Math.round(getScore() || 0); } catch (e) { return; }
    if (!(nw > 0)) return;

    if (nw > best) {                       /* 破自己的纪录 → 红点点亮（首次建基线不亮） */
      if (best > 0) newBest = true;
      best = nw;
      safeSet(KEY_BEST, best);
    }
    if (!force) {
      if (nw === lastVal) return;
      if (Date.now() - lastAt < REPORT_GAP) return;
    }
    lastVal = nw; lastAt = Date.now();
    safeSet(KEY_LAST, lastAt);
    if (!canReport()) return;

    var t = Math.floor(Date.now() / 1000);
    var day = 0;
    try { day = Math.round(getDay() || 0); } catch (e) { }
    var kv = [
      { key: 'nw', value: JSON.stringify({ wxgame: { score: nw, update_time: t } }) }
    ];
    if (day > 0) kv.push({ key: 'day', value: JSON.stringify({ wxgame: { score: day, update_time: t } }) });
    try {
      wx.setUserCloudStorage({
        KVDataList: kv,
        success: function () { pushed++; },
        fail: function () { }
      });
    } catch (e) { }
  }

  /* ---------------- 面板开合 ---------------- */
  function openPanel() {
    open = true;
    newBest = false;
    /* 尺寸在 drawPanel 里算好后统一 post（见 lastSize），这里不重复发 */
  }
  function closePanel() {
    open = false;
    post({ type: 'hide' });
  }

  /* ---------------- 绘制 ---------------- */
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function label(s, x, y, color, px, bold, align) {
    ctx.font = (bold ? 'bold ' : '') + px + 'px sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y);
    ctx.textAlign = 'left';
  }

  function drawFab() {
    /* V8.0.3 缩小贴边：原来 46px 压在拍卖页的「小动作/线索」文字上。
       子场景有「返回园区」条时，浮标并排停到那条右侧的空白里，
       不再压住正文的按钮/文字（dock 由 game.js 每帧给）。 */
    var dk = opts.dock && opts.dock();
    fab = dk ? rect(W - 48, dk.y, 40, 40) : rect(W - 48, H - navH - 52, 40, 40);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
    ctx.fillStyle = 'rgba(28,21,12,.94)';
    roundRect(fab.x, fab.y, fab.w, fab.h, 11); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(216,180,106,.55)'; ctx.lineWidth = 1;
    roundRect(fab.x, fab.y, fab.w, fab.h, 11); ctx.stroke();
    label('榜', fab.x + fab.w / 2, fab.y + fab.h / 2 + 1, '#e8cf95', 17, true, 'center');
    if (newBest) {
      ctx.fillStyle = '#c2453d';
      ctx.beginPath(); ctx.arc(fab.x + fab.w - 5, fab.y + 5, 5, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawPanel() {
    ctx.fillStyle = 'rgba(8,7,6,.88)';
    ctx.fillRect(0, 0, W, H);

    var cw = Math.min(W - 28, 344);
    var ch = Math.min(H - 130, 486);
    card = { x: (W - cw) / 2, y: (H - ch) / 2, w: cw, h: ch };
    inner = { x: card.x + 8, y: card.y + 40, w: cw - 16, h: ch - 48 };

    /* 卡片 */
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18;
    ctx.fillStyle = '#1a130b';
    roundRect(card.x, card.y, card.w, card.h, 14); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(216,180,106,.42)'; ctx.lineWidth = 1.4;
    roundRect(card.x, card.y, card.w, card.h, 14); ctx.stroke();

    /* 标题条 */
    ctx.fillStyle = '#d8b46a';
    ctx.fillRect(card.x + 12, card.y + 13, 3, 15);
    label('好友身家榜', card.x + 21, card.y + 21, '#f0d79a', 14, true);

    /* 关闭按钮 */
    closeBtn = rect(card.x + card.w - 42, card.y + 6, 36, 30);
    label('✕', closeBtn.x + closeBtn.w / 2, closeBtn.y + closeBtn.h / 2, '#a49c8c', 16, false, 'center');

    /* 内容区尺寸变化才重发（避免每帧 postMessage） */
    var sig = inner.w + 'x' + inner.h;
    if (sig !== lastSize) {
      lastSize = sig;
      if (!IS_DEVTOOLS && ctxOfOpenData()) post({ type: 'show', w: inner.w, h: inner.h, dpr: DPR });
    }

    /* 内容区：开放数据域的 sharedCanvas 直接贴过来；开发者工具里直接给提示 */
    if (shared && !IS_DEVTOOLS) {
      try {
        ctx.fillStyle = '#17110a';
        ctx.fillRect(inner.x, inner.y, inner.w, inner.h);
        ctx.drawImage(shared, inner.x, inner.y, inner.w, inner.h);
      } catch (e) { }
    } else {
      var cx0 = card.x + card.w / 2;
      var cy0 = card.y + card.h / 2;
      if (IS_DEVTOOLS) {
        label('好友榜需真机查看', cx0, cy0 - 24, '#cfc8ba', 14, true, 'center');
        label('开发者工具里拉不到好友数据', cx0, cy0 + 2, '#8f8a80', 11, false, 'center');
        label('手机扫码预览即可正常显示', cx0, cy0 + 22, '#8f8a80', 11, false, 'center');
      } else {
        label('好友榜不可用', cx0, cy0 - 22, '#cfc8ba', 14, true, 'center');
        label('开发者工具需正式 AppID', cx0, cy0 + 2, '#8f8a80', 11, false, 'center');
        label('真机预览即可正常拉取', cx0, cy0 + 20, '#8f8a80', 11, false, 'center');
      }
    }

    label('点击空白处关闭', W / 2, card.y + card.h + 18, '#6f6a60', 10, false, 'center');
  }

  /* ---------------- 对外 ---------------- */
  return {
    /* 每帧调用（放在所有层之后，保证在最上层） */
    render(dtMs, hideFab) {
      checkAcc += (dtMs || 16);
      if (checkAcc >= 2000) { checkAcc = 0; maybeReport(false); }
      if (open) drawPanel();
      else if (!hideFab) drawFab();
    },
    /* 触摸入口：返回 true 表示已消费，主循环别再往下传 */
    onTouch(x, y) {
      if (open) {
        if (inRect(x, y, closeBtn)) { closePanel(); return true; }
        if (!inRect(x, y, card)) { closePanel(); return true; }   /* 点遮罩关闭 */
        return true;                                             /* 面板内吃掉，防穿透 */
      }
      if (inRect(x, y, fab)) { openPanel(); return true; }
      return false;
    },
    isOpen() { return open; },
    open() { openPanel(); },
    close() { closePanel(); },
    /* 开局/切档时强制上报一次 */
    sync(force) { maybeReport(force !== false); },
    /* 测试/调试可读 */
    debug() { return { best: best, lastVal: lastVal, lastAt: lastAt, newBest: newBest, pushed: pushed, degraded: degraded, open: open, fab: fab, card: card }; }
  };
}

module.exports = { createRank: createRank };
