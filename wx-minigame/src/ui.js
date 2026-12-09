/* ============================================================
 * V1.0 Canvas 版 UI 引擎：只实现游戏 UI 用到的那一小撮 CSS
 *   col（纵向堆叠）/ row（横向）、text（自动换行）、btn、tag、img、spacer
 *   样式：bg / color / fontSize / padding / margin / borderRadius /
 *         borderColor+borderWidth / align / width
 * 弹层 = 全屏暗色遮罩 + 居中卡片（对应原版 .mask）
 * 触摸：render 时登记可点节点，onTouchEnd 命中即回调
 * ============================================================ */
'use strict';

function h(type, style, children) {
  return { t: type, s: style || {}, c: children || [], _x: 0, _y: 0, _w: 0, _h: 0 };
}

function createEngine(canvas) {
  const ctx = canvas.getContext('2d');
  const W = __SCREEN.w, H = __SCREEN.h, DPR = __SCREEN.dpr;
  canvas.width = W * DPR; canvas.height = H * DPR;
  ctx.scale(DPR, DPR);

  const hits = [];   /* 本帧可点节点 */

  /* ---------- 文本测量与换行（中文按字断行） ---------- */
  /* 字体族可指定：国风标题用 serif（iOS 落到宋体，安卓多为思源宋体/黑体），正文仍 sans */
  function fontOf(n) { return (n.s.fontWeight === 'bold' ? 'bold ' : '') + n.s.fontSize + 'px ' + (n.s.font || 'sans-serif'); }
  function wrapText(str, maxW, f) {
    ctx.font = f;
    const out = [];
    for (const seg of String(str).split('\n')) {
      let line = '';
      for (const ch of seg) {
        if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; }
        else line += ch;
      }
      out.push(line);
    }
    return out;
  }
  function linesOf(n, maxW) {
    const f = fontOf(n);
    ctx.font = f;
    if (n.s.lines) return n.s.lines;                    /* 已缓存的行 */
    n.s.lines = wrapText(n.t === 'btn' ? n.s.label : n.s.text, maxW, f);
    return n.s.lines;
  }

  /* ---------- 布局：自上而下量尺寸 ---------- */
  function layoutCol(n, maxW) {
    const p = n.s.padding || 0;
    const innerW = (n.s.width != null ? Math.min(n.s.width, maxW) : maxW) - p * 2;
    let y = p;
    for (const c of n.c) {
      layoutNode(c, innerW);
      c._x = p + alignX(c, innerW);
      c._y = y + (c.s.margin || 0);
      y = c._y + c._h + (c.s.gap != null ? c.s.gap : 8);
    }
    n._w = maxW; n._h = y + p - (n.c.length ? n.s.gap || 8 : 0) + p;
    if (n.s.height != null) n._h = n.s.height;
  }
  function layoutNode(n, maxW) {
    n._w = maxW;
    if (n.t === 'col') { layoutCol(n, maxW); return; }
    const p = n.s.padding || 0;
    if (n.t === 'text' || n.t === 'btn') {
      /* 换行缓存只在宽度变化时重算——场景树每帧重排不至于每次都全文测量 */
      const wantW = maxW - p * 2 - (n.t === 'btn' ? 24 : 0);
      if (n._lw !== wantW) { n.s.lines = null; n._lw = wantW; }
      const lines = linesOf(n, wantW);
      n._h = p * 2 + lines.length * (n.s.fontSize * 1.45) + (n.t === 'btn' ? 12 : 0);
    } else if (n.t === 'tag') {
      ctx.font = fontOf(n);
      n._w = Math.min(maxW, ctx.measureText(n.s.text).width + 16);
      n._h = (n.s.fontSize || 11) + 12;
    } else if (n.t === 'slider') {
      /* V5.01：input[type=range] 的 Canvas 化，值实时从 read() 取（节点树会缓存复用） */
      n._w = Math.min(n.s.width || 120, maxW); n._h = n.s.height || 24;
    } else if (n.t === 'img') {
      n._w = Math.min(n.s.width || maxW, maxW); n._h = n.s.height || n._w;
    } else if (n.t === 'spacer') {
      n._h = n.s.height || 8;
    }
    if (n.s.height != null) n._h = n.s.height;
  }
  function alignX(c, innerW) {
    const a = c.s.align || 'left';
    if (a === 'center') return Math.max(0, (innerW - c._w) / 2);
    if (a === 'right') return Math.max(0, innerW - c._w);
    return 0;
  }

  /* ---------- 绘制 ---------- */
  function box(n) {
    if (n.s.bg) { ctx.fillStyle = n.s.bg; rr(n._x, n._y, n._w, n._h, n.s.borderRadius || 0); ctx.fill(); }
    if (n.s.borderColor) { ctx.strokeStyle = n.s.borderColor; ctx.lineWidth = n.s.borderWidth || 1; rr(n._x, n._y, n._w, n._h, n.s.borderRadius || 0); ctx.stroke(); }
  }
  function rr(x, y, w, hh, r) {
    if (!r) { ctx.rect(x, y, w, hh); return; }
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r);
    ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function draw(n, ox, oy) {
    const x = n._x + ox, y = n._y + oy;
    n._x = x; n._y = y;
    /* 回填真实绝对坐标给逻辑层（dom 垫片的 getBoundingClientRect）
       —— 新手引导挖洞高亮、拍卖行滚动定位都靠它，缺了就只能拿到写死的假坐标 */
    if (n._el) {
      const r = n._el._rect || (n._el._rect = {});
      r.left = x; r.top = y; r.width = n._w; r.height = n._h;
    }
    if (n.t === 'col') { box(n); for (const c of n.c) draw(c, x, y); return; }
    box(n);
    if (n.t === 'text' || n.t === 'btn') {
      ctx.font = fontOf(n);
      ctx.fillStyle = n.s.color || (n.t === 'btn' ? '#f3ede0' : '#c8bfae');
      ctx.textBaseline = 'top';
      const lines = n.s.lines || linesOf(n, n._w);
      const p = n.s.padding || 0;
      lines.forEach((ln, i) => {
        const lw = ctx.measureText(ln).width;
        const tx = x + p + (n.s.align === 'center' ? (n._w - p * 2 - lw) / 2 : 0);
        ctx.fillText(ln, tx, y + p + i * n.s.fontSize * 1.45 + (n.t === 'btn' ? 6 : 0));
      });
      /* V6.4：可点的纯文本节点（游客入口、backbar、me-chip…）也要进命中表。
         旧实现只收 btn，这类文字节点 onTap 永远收不到点击——"点了没反应"。 */
      if (n.s.onTap) hits.push(n);
      else if (n.t === 'btn') hits.push(n);
    } else if (n.t === 'tag') {
      ctx.font = fontOf(n);
      ctx.fillStyle = n.s.color || '#c8bfae';
      ctx.textBaseline = 'top';
      ctx.fillText(n.s.text, x + 8, y + 6);
    } else if (n.t === 'slider') {
      drawSlider(n, x, y);
      sliders.push(n);
    } else if (n.t === 'img' && n.s._img) {
      try { ctx.drawImage(n.s._img, x, y, n._w, n._h); } catch (e) {}
    }
  }

  /* ---------- 对外接口 ---------- */
  const sliders = [];     /* 本帧出现的滑条（拖动手势用） */

  /* V5.01 滑条绘制：轨道 + 已拖段 + 圆形滑块；值从 read() 实时读 */
  function drawSlider(n, x, y) {
    const pad = 10, cy = y + n._h / 2;
    const min = n.s.min != null ? n.s.min : 0, max = n.s.max != null ? n.s.max : 100;
    const v = n.s.read ? n.s.read() : (n.s.value || 0);
    const k = Math.max(0, Math.min(1, (v - min) / Math.max(1e-6, max - min)));
    ctx.fillStyle = 'rgba(230,225,214,.18)';
    rr(x + pad, cy - 3, n._w - pad * 2, 6, 3); ctx.fill();
    if (k > 0) { ctx.fillStyle = n.s.color || '#c8452c'; rr(x + pad, cy - 3, (n._w - pad * 2) * k, 6, 3); ctx.fill(); }
    ctx.beginPath(); ctx.arc(x + pad + (n._w - pad * 2) * k, cy, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#e8dcc0'; ctx.fill();
    ctx.strokeStyle = '#241a0e'; ctx.lineWidth = 1; ctx.stroke();
  }

  const engine = {
    W, H, ctx,
    /* 新主循环 API：beginFrame 清命中表 → drawRoot 画各层 → 弹层用 mask */
    beginFrame(bg) {
      hits.length = 0;
      sliders.length = 0;
      ctx.fillStyle = bg || '#1c150c';
      ctx.fillRect(0, 0, W, H);
    },
    /* 画一棵树，可带纵向滚动偏移与裁剪区（场景层滚动用） */
    drawRoot(root, oy, clipTop, clipH) {
      layoutNode(root, W);
      root._x = 0; root._y = 0;
      if (clipH != null) {
        ctx.save(); ctx.beginPath(); ctx.rect(0, clipTop, W, clipH); ctx.clip();
        draw(root, 0, oy);
        ctx.restore();
      } else {
        draw(root, 0, oy);
      }
    },
    /* 旧演示场景接口保留：一帧一个 frame */
    render(frame) {
      this.beginFrame(frame.bg);
      this.drawRoot(frame.root, 0);
    },
    getHits() { return hits; },
    /* V5.01：滑条拖动命中（命中区外扩 8px 好按） */
    sliderAt(x, y) {
      for (let i = sliders.length - 1; i >= 0; i--) {
        const n = sliders[i];
        if (x >= n._x - 8 && x <= n._x + n._w + 8 && y >= n._y - 8 && y <= n._y + n._h + 8) return n;
      }
      return null;
    },
    /* 弹层：暗色遮罩 + 居中卡片，对应原版 .mask/.mask-box */
    mask(cardNode) {
      ctx.fillStyle = 'rgba(8,7,6,.86)'; ctx.fillRect(0, 0, W, H);
      layoutNode(cardNode, Math.min(W - 36, 380));
      cardNode._x = (W - cardNode._w) / 2;
      cardNode._y = Math.max(60, (H - cardNode._h) / 2);
      draw(cardNode, 0, 0);
    },
    /* V6.4：左右留白的整屏内容树（登录屏上半部）。
       topY 可传函数 —— 先排完版拿到真实高度，再决定垂直位置，避免小屏把按钮压到图上。 */
    drawInset(root, padX, topY) {
      const cw = W - padX * 2;
      layoutNode(root, cw);
      root._x = 0; root._y = 0;
      const y = (typeof topY === 'function') ? topY(root._h) : (topY || 0);
      draw(root, padX, y);
      return root._h;
    },
    onTouch(x, y) {
      for (let i = hits.length - 1; i >= 0; i--) {
        const n = hits[i];
        if (x >= n._x && x <= n._x + n._w && y >= n._y && y <= n._y + n._h) {
          if (n.s.onTap) { n.s.onTap(); return true; }
        }
      }
      return false;
    },
    /* 远程/包内图片：V5.02 起走 adapter.resolveImgSrc 重写
       （CDN 占位符 → pkg-img 分包路径），data: 内联与其它地址原样加载 */
    loadInto(node, url) {
      const full = (typeof resolveImgSrc === 'function') ? resolveImgSrc(url) : url;
      loadImage(full, function (err, img) {
        if (!err) { node.s._img = img; node.s._loaded = true; }
      });
    },
    h
  };
  return engine;
}

module.exports = { createEngine, h };
