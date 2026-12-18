/* ============================================================
 * 云同步面板（F12）：右下浮标「云」+ 面板（服务状态/账号/同步按钮）
 * 参照 rank.js 的覆盖式接入，不改 data.js（该文件与 H5 共享）。
 * 所有网络失败都只更新面板文字，绝不抛异常打断主循环。
 * ============================================================ */
'use strict';

function rect(x, y, w, h) { return { x: x, y: y, w: w, h: h }; }
function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

function createCloudUI(engine, Cloud, opts) {
  opts = opts || {};
  var ctx = engine.ctx, W = engine.W, H = engine.H;
  var navH = opts.navH || 58;
  var getSnapshot = opts.getSnapshot || function () { return {}; };
  var getSlot = opts.getSlot || function () { return 1; };
  var getRev = opts.getRev || function () { return 1; };

  var open = false;
  var status = '未连接';
  var info = '点「探测」检查后端服务';
  var fab = rect(0, 0, 40, 40);
  var card = { x: 0, y: 0, w: 0, h: 0 };
  var closeBtn = rect(0, 0, 0, 0);
  var btns = [];       /* [{id, rect, label}] */
  var probeAcc = 0;

  function rr(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function txt(s, x, y, color, px, bold, align) {
    ctx.font = (bold ? 'bold ' : '') + px + 'px sans-serif';
    ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'top';
    ctx.fillText(s, x, y);
  }
  function button(id, label, x, y, w, h, primary) {
    rr(x, y, w, h, 7);
    ctx.fillStyle = primary ? '#c9a227' : '#3a3226'; ctx.fill();
    txt(label, x + w / 2, y + h / 2 - 7, primary ? '#1c150c' : '#d8cfba', 13, true, 'center');
    btns.push({ id: id, r: rect(x, y, w, h) });
  }

  function drawFab() {
    var dk = opts.dock && opts.dock();
    if (dk) { fab.x = W - 92; fab.y = dk.y; }
    else { fab.x = W - 48; fab.y = H - navH - 98; }
    ctx.save(); ctx.globalAlpha = 0.94;
    ctx.beginPath(); ctx.arc(fab.x + 20, fab.y + 20, 20, 0, Math.PI * 2);
    ctx.fillStyle = Cloud.state.online ? '#3f7d4f' : '#6b6252'; ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.5; ctx.stroke();
    txt('云', fab.x + 20, fab.y + 12, '#fff4d6', 16, true, 'center');
    ctx.restore();
  }

  function drawPanel() {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
    card.w = Math.min(360, W - 32); card.h = 330;
    card.x = (W - card.w) / 2; card.y = (H - card.h) / 2;
    rr(card.x, card.y, card.w, card.h, 14);
    ctx.fillStyle = '#241b10'; ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.5; ctx.stroke();

    var px = card.x + 20;
    txt('云同步', px, card.y + 18, '#e8d9b5', 18, true);
    closeBtn = rect(card.x + card.w - 42, card.y + 10, 32, 28);
    txt('✕', closeBtn.x + 16, closeBtn.y + 5, '#a49c8c', 16, false, 'center');

    ctx.strokeStyle = '#4a3f2e'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px, card.y + 50); ctx.lineTo(card.x + card.w - 20, card.y + 50); ctx.stroke();

    txt('服务器：' + (Cloud.state.host || '未配置（本地存档）'), px, card.y + 62, '#b9ae96', 12);
    txt('状态：' + status, px, card.y + 84, Cloud.state.online ? '#8fd39a' : '#d9a15e', 13, true);
    txt('账号：' + (Cloud.state.user ? Cloud.state.user.name : '未登录（本地档照玩）'), px, card.y + 106, '#b9ae96', 12);
    txt(info, px, card.y + 130, '#cfc8ba', 12);

    var by = card.y + 158, bw = (card.w - 52) / 2, bh = 38;
    btns = [];
    button('probe', '探测服务', px, by, bw, bh, false);
    button('sync', '上传本档', px + bw + 12, by, bw, bh, true);
    button('pull', '拉取云端', px, by + 48, bw, bh, false);
    button('logout', '退出登录', px + bw + 12, by + 48, bw, bh, false);

    txt('离线优先：服务器不可用时游戏照常运行，', px, card.y + 258, '#8f8a80', 11);
    txt('存档始终以本机 localStorage 为主。真机需 HTTPS。', px, card.y + 276, '#8f8a80', 11);
  }

  function doProbe() {
    status = '探测中…'; info = '正在连接后端';
    Cloud.health(function (err) {
      status = err ? '离线（本地模式）' : '已连接';
      info = err ? (err.msg || '网络不可用') : '后端正常，可登录同步';
    });
  }
  function doSync() {
    if (!Cloud.state.token) { info = '请先登录（用开发接口注册）'; return; }
    status = '上传中…';
    info = '正在推送存档 revision=' + (getRev() + 1);
    Cloud.push(getSlot(), getSnapshot(), getRev() + 1, function (err, d) {
      if (err) { status = '同步失败'; info = err.msg || '同步失败'; }
      else { status = '已连接'; info = '上传成功，云端 revision=' + d.revision; }
    });
  }
  function doPull() {
    if (!Cloud.state.token) { info = '请先登录（用开发接口注册）'; return; }
    status = '拉取中…';
    Cloud.pull(getSlot(), function (err, snap) {
      if (err) { status = '拉取失败'; info = err.msg || '拉取失败'; }
      else if (!snap) { status = '已连接'; info = '云端暂无该槽位存档'; }
      else { status = '已连接'; info = '云端有存档（第 ' + (snap.day || 0) + ' 天），请手动覆盖'; }
    });
  }

  return {
    render(dtMs, hideFab) {
      btns = [];
      probeAcc += (dtMs || 16);
      if (probeAcc >= 15000 && !open) { probeAcc = 0; doProbe(); }   /* 后台低频探测 */
      if (open) drawPanel(); else if (!hideFab) drawFab();
    },
    onTouch(x, y) {
      if (open) {
        if (inRect(x, y, closeBtn) || !inRect(x, y, card)) { open = false; return true; }
        for (var i = 0; i < btns.length; i++) {
          if (inRect(x, y, btns[i].r)) {
            if (btns[i].id === 'probe') doProbe();
            else if (btns[i].id === 'sync') doSync();
            else if (btns[i].id === 'pull') doPull();
            else if (btns[i].id === 'logout') { Cloud.logout(); status = '未登录'; info = '已退出'; }
            return true;
          }
        }
        return true;
      }
      if (inRect(x, y, fab)) { open = true; return true; }
      return false;
    },
    isOpen() { return open; },
    close() { open = false; },
    debug() { return { open: open, status: status, info: info, fab: fab, card: card, btns: btns }; }
  };
}

module.exports = { createCloudUI: createCloudUI };
