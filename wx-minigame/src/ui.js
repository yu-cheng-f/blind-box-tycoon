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

  /* 内边距：网页版常用 padding:纵向 横向 两个值（input 就是 11px 12px），
     单一 padding 表达不了，补 paddingX / paddingY */
  function padX(n) { return n.s.paddingX != null ? n.s.paddingX : (n.s.padding || 0); }
  function padY(n) { return n.s.paddingY != null ? n.s.paddingY : (n.s.padding || 0); }

  /* ---------- 布局：自上而下量尺寸 ---------- */
  /* 横向一行（对应网页版的 display:flex）。网页版首屏的「男/女」「槽1/2/3」
     都是 flex 均分子项，Canvas 版此前只有 col，把这些两列三列全拍成竖排堆叠，
     这正是小游戏首屏和网页版长得完全不像的首要原因。
     规则：flex>0 的子项按权重分剩余宽；其余按自身宽度（width / 单行文字宽）。 */
  /* 横向行里子项的自然宽度。容器（col/row）必须递归算 —— 顶栏左块、右块
     都是 col，旧实现直接返回 0，导致 header 两栏宽度全 0、文字按 0 宽换行成一列竖字。 */
  function rowItemWidth(c, max) {
    if (c.s.width != null) return Math.min(c.s.width, max);
    if (c.t === 'text' || c.t === 'btn') {
      ctx.font = fontOf(c);
      const t = c.t === 'btn' ? (c.s.label || '') : (c.s.text || '');
      return Math.min(max, ctx.measureText(t).width + padX(c) * 2 + (c.t === 'btn' ? (c.s.innerPad != null ? c.s.innerPad : 24) : 0) + 2);
    }
    if (c.t === 'tag') { ctx.font = fontOf(c); return Math.min(max, ctx.measureText(c.s.text || '').width + 16); }
    if (c.t === 'img') return Math.min(c.s.width || 60, max);
    if (c.t === 'spacer') return c.s.width || 0;
    if (c.t === 'row') {
      /* 横向容器：宽度是子项之和 + 间距（头像 + 名字这类不能再取 max，会把名字算窄） */
      let w = 0, cnt = 0;
      (c.c || []).forEach(function (k) {
        if ((k.s.flex || 0) > 0) return;
        w += rowItemWidth(k, max); cnt++;
      });
      w += (c.s.gap != null ? c.s.gap : 8) * Math.max(0, cnt - 1);
      return Math.min(max, w + padX(c) * 2);
    }
    if (c.t === 'col') {
      let w = 0;
      (c.c || []).forEach(function (k) {
        const kw = (k.s.flex || 0) > 0 ? 0 : rowItemWidth(k, max);
        if (kw > w) w = kw;
      });
      return Math.min(max, w + padX(c) * 2);
    }
    if (c.t === 'grid') return max;
    return 0;
  }
  function layoutRow(n, maxW) {
    const px = padX(n), py = padY(n);
    const innerW = Math.max(0, (n.s.width != null ? Math.min(n.s.width, maxW) : maxW) - px * 2);
    const gap = n.s.gap != null ? n.s.gap : 8;
    const kids = n.c;
    const flexKids = [];
    let used = 0;
    kids.forEach(function (c) {
      if ((c.s.flex || 0) > 0) flexKids.push(c);
      else { c._iw = rowItemWidth(c, innerW); used += c._iw; }
    });
    /* 自然宽超出可用宽（顶栏左右两栏就是这样）时按比例压缩，别把右边推出屏幕 */
    if (flexKids.length === 0 && kids.length && used > innerW - gap * (kids.length - 1)) {
      const k = Math.max(0.05, (innerW - gap * (kids.length - 1)) / (used || 1));
      kids.forEach(function (c) { c._iw = Math.max(1, (c._iw || 0) * k); });
      used = innerW - gap * (kids.length - 1);
    }
    let gapEff = gap;
    if (n.s.justify === 'between' && flexKids.length === 0 && kids.length > 1) {
      /* justify-content:space-between —— 左内容 + 右价格/箭头，剩余空间全给间隙 */
      gapEff = Math.max(gap, (innerW - used) / (kids.length - 1));
    }
    const gapAll = gapEff * Math.max(0, kids.length - 1);
    let rest = Math.max(0, innerW - used - gapAll);
    const wSum = flexKids.reduce(function (a, c) { return a + (c.s.flex || 1); }, 0) || 1;
    flexKids.forEach(function (c) {
      c._iw = Math.max(0, rest * (c.s.flex || 1) / wSum);
    });
    let x = px, maxH = 0;
    kids.forEach(function (c, i) {
      const w = c._iw != null ? c._iw : Math.max(0, (innerW - gapAll) / (kids.length || 1));
      layoutNode(c, w);
      c._x = x;
      x += w + (i < kids.length - 1 ? gapEff : 0);
      if (c._h > maxH) maxH = c._h;
    });
    /* 交叉轴居中（网页版 .slot / .gender 都是 align-items:center） */
    const vAlign = n.s.alignItems || 'center';
    kids.forEach(function (c) {
      if (vAlign === 'top') c._y = py;
      else if (vAlign === 'bottom') c._y = py + maxH - c._h;
      else c._y = py + Math.max(0, (maxH - c._h) / 2);
    });
    n._w = maxW; n._h = maxH + py * 2;
    if (n.s.height != null) n._h = n.s.height;
  }
  /* 网格：网页版 .boxgrid 三列、.lotgrid 两列、.dex-grid 四列……
     之前没有 grid，这些格子墙全被拍成一列竖排，是"后面界面也不像"的主因之一。 */
  function layoutGrid(n, maxW) {
    const px = padX(n), py = padY(n);
    const innerW = Math.max(0, (n.s.width != null ? Math.min(n.s.width, maxW) : maxW) - px * 2);
    const cols = Math.max(1, n.s.grid || n.s.cols || 2);
    const gap = n.s.gap != null ? n.s.gap : 8;
    const cw = Math.max(0, (innerW - gap * (cols - 1)) / cols);
    const rows = [];
    n.c.forEach(function (c, i) { if (i % cols === 0) rows.push([]); rows[rows.length - 1].push(c); });
    let y = py;
    rows.forEach(function (row) {
      let maxH = 0;
      row.forEach(function (c) { layoutNode(c, cw); if (c._h > maxH) maxH = c._h; });
      row.forEach(function (c, j) {
        c._x = px + j * (cw + gap);
        c._y = y + (n.s.alignItems === 'top' ? 0 : (maxH - c._h) / 2);
      });
      y += maxH + gap;
    });
    n._w = maxW; n._h = y - (rows.length ? gap : 0) + py;
    if (n.s.height != null) n._h = n.s.height;
  }
  function layoutCol(n, maxW) {
    const px = padX(n), py = padY(n);
    const innerW = (n.s.width != null ? Math.min(n.s.width, maxW) : maxW) - px * 2;
    let y = py;
    const g = n.s.gap != null ? n.s.gap : 8;   /* 兄弟间距取父的 gap，不能取子自己的 */
    for (const c of n.c) {
      layoutNode(c, innerW);
      c._x = px + alignX(c, innerW);
      c._y = y + (c.s.margin || 0);
      /* marginBottom 之前被整段忽略，网页版的 .field/.boot-sub 间距全靠它 */
      y = c._y + c._h + (c.s.marginBottom || 0) + g;
    }
    n._w = maxW; n._h = y + py - (n.c.length ? g : 0) + py;
    if (n.s.height != null) n._h = n.s.height;
  }
  function layoutNode(n, maxW) {
    n._w = maxW;
    if (n.t === 'col') { layoutCol(n, maxW); return; }
    if (n.t === 'row') { layoutRow(n, maxW); return; }
    if (n.t === 'grid') { layoutGrid(n, maxW); return; }
    const p = n.s.padding || 0;
    if (n.t === 'text' || n.t === 'btn') {
      /* 换行缓存只在宽度变化时重算——场景树每帧重排不至于每次都全文测量 */
      const px = padX(n), py = padY(n);
      const wantW = maxW - px * 2 - (n.t === 'btn' ? (n.s.innerPad != null ? n.s.innerPad : 24) : 0);
      if (n._lw !== wantW) { n.s.lines = null; n._lw = wantW; }
      const lines = linesOf(n, wantW);
      const extra = n.t === 'btn' ? (n.s.extraH != null ? n.s.extraH : 12) : 0;
      n._h = py * 2 + lines.length * (n.s.fontSize * 1.45) + extra;
      /* shrink：按文字宽收缩（顶栏 .snd 胶囊、行内小链接），否则拉满一行 */
      if (n.s.shrink) {
        ctx.font = fontOf(n);
        let tw = 0;
        lines.forEach(function (l) { const w0 = ctx.measureText(l).width; if (w0 > tw) tw = w0; });
        n._w = Math.min(maxW, tw + px * 2 + (n.t === 'btn' ? (n.s.innerPad != null ? n.s.innerPad : 24) : 0));
      }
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
    if (n.s.bg && n.s.bg !== 'transparent') { ctx.fillStyle = n.s.bg; rr(n._x, n._y, n._w, n._h, n.s.borderRadius || 0); ctx.fill(); }
    if (n.s.borderColor && n.s.borderWidth) { ctx.strokeStyle = n.s.borderColor; ctx.lineWidth = n.s.borderWidth || 1; rr(n._x, n._y, n._w, n._h, n.s.borderRadius || 0); ctx.stroke(); }
    /* 网页版 .card 只有一条下边线（border-bottom:1px solid var(--line)），不是整圈描边 */
    if (n.s.borderBottom) {
      ctx.fillStyle = n.s.borderColor || '#4a3f2e';
      ctx.fillRect(n._x, n._y + n._h - 1, n._w, 1);
    }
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
    if (n.t === 'col' || n.t === 'row' || n.t === 'grid') { box(n); for (const c of n.c) draw(c, x, y); return; }
    box(n);
    if (n.t === 'text' || n.t === 'btn') {
      ctx.font = fontOf(n);
      ctx.fillStyle = n.s.color || (n.t === 'btn' ? '#f3ede0' : '#c8bfae');
      ctx.textBaseline = 'top';
      const lines = n.s.lines || linesOf(n, n._w);
      const px = padX(n), py = padY(n);
      const extraTop = n.t === 'btn' ? ((n.s.extraH != null ? n.s.extraH : 12) / 2) : 0;
      lines.forEach((ln, i) => {
        const lw = ctx.measureText(ln).width;
        const innerW = n._w - px * 2;
        const tx = x + px + (n.s.align === 'center' ? (innerW - lw) / 2
          : n.s.align === 'right' ? (innerW - lw) : 0);
        ctx.fillText(ln, tx, y + py + extraTop + i * n.s.fontSize * 1.45);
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
    /* 先排版、再定位、再绘制（开屏这类要按实际高度决定顶部位置的场景用） */
    layout(root, cw) { layoutNode(root, cw); root._x = 0; root._y = 0; return root._h; },
    paint(root, x, y) { root._x = 0; root._y = 0; draw(root, x || 0, y || 0); },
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
        /* V7.0 hitH：纯文本小链接（如「懒得想？摇一个」字号 11）视觉只有十几 px 高，
           真机手指点不准。命中判定时用 hitH 上下各扩一半，不改布局/绘制。 */
        const hh = n.s.hitH || n._h;
        const hy = n._y - (hh - n._h) / 2;
        if (x >= n._x && x <= n._x + n._w && y >= hy && y <= hy + hh) {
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
