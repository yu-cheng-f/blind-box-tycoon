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
  /* 断行单位：中文按字，数字/英文/金额按整串。
     逐字断会把 "¥1,050" 拆成 "¥1," + "050"、"Lv.2" 拆成 "Lv." + "2"，非常难看。 */
  function tokensOf(s) {
    const out = [];
    let buf = '';
    for (const ch of String(s)) {
      if (/[A-Za-z0-9¥$€.,:%+\-×\/]/.test(ch)) buf += ch;
      else { if (buf) { out.push(buf); buf = ''; } out.push(ch); }
    }
    if (buf) out.push(buf);
    return out;
  }
  function wrapText(str, maxW, f) {
    ctx.font = f;
    const out = [];
    for (const seg of String(str).split('\n')) {
      let line = '';
      for (const tk of tokensOf(seg)) {
        /* 避头标点：，。、；：？！）】》这类不能出现在行首。
           放不下时宁可让它挤在上一行末尾（轻微超宽），
           也好过"……为大箱" / "，残货更狠" 这种逗号打头的行。 */
        const noHead = /^[，。、；：？！）】》」』…·]$/.test(tk);
        if (ctx.measureText(line + tk).width > maxW && line && !noHead) { out.push(line); line = tk; }
        else line += tk;
      }
      out.push(line);
    }
    /* 防孤字：末行只剩一个字（"…剩 25" + "天"）时，从上一行借一个字下来。
       中文折行最容易出这种"天"字独占一行的难看尾巴，顶栏小字尤其明显。 */
    if (out.length > 1) {
      const last = out[out.length - 1], prev = out[out.length - 2];
      if (last.length === 1 && prev.length >= 3) {
        out[out.length - 2] = prev.slice(0, -1);
        out[out.length - 1] = prev.slice(-1) + last;
      }
    }
    return out;
  }
  function linesOf(n, maxW) {
    const f = fontOf(n);
    ctx.font = f;
    if (n.s.lines) return n.s.lines;                    /* 已缓存的行 */
    /* nowrap：顶栏 .snd 这类短胶囊，宁可 clamp 也不折成两行（折行会把 26px 按钮撑成 74px） */
    const label = n.t === 'btn' ? n.s.label : n.s.text;
    n.s.lines = n.s.nowrap ? [String(label)] : wrapText(label, maxW, f);
    return n.s.lines;
  }

  /* V7.2 行内富文本的换行：段内逐字量宽，超宽就折行；一行里可以有多个不同色/字号的段。
     返回 [[段,段…], …]，每段的 t 是本行里该段剩下的文字。 */
  function wrapRich(segs, maxW) {
    const lines = [[]];
    let cur = 0;
    const push = function (buf, s) {
      if (!buf) return;
      lines[lines.length - 1].push({
        t: buf, fs: s.fs, color: s.color, bold: s.bold, font: s.font,
        onTap: s.onTap, chip: s.chip, underline: s.underline
      });
    };
    for (const s of segs) {
      const f = (s.bold ? 'bold ' : '') + s.fs + 'px ' + (s.font || 'sans-serif');
      ctx.font = f;
      /* 胶囊段整体不拆行：放不下就整块换到下一行，左右各留 7px 内边距
         （网页版 .map-chip{padding:2px 10px}，这里按小一号处理，避免吃掉半行宽） */
      if (s.chip) {
        const cw = ctx.measureText(s.t).width + 14;
        if (cur + cw > maxW && lines[lines.length - 1].length) { lines.push([]); cur = 0; }
        lines[lines.length - 1].push({
          t: s.t, fs: s.fs, color: s.color, bold: s.bold, font: s.font,
          onTap: s.onTap, chip: true
        });
        cur += cw;
        continue;
      }
      let buf = '';
      for (const tk of tokensOf(s.t)) {
        const w = ctx.measureText(tk).width;
        if (cur + w > maxW && (buf || lines[lines.length - 1].length)) {
          push(buf, s); buf = ''; cur = 0; lines.push([]);
        }
        buf += tk; cur += w;
      }
      push(buf, s);
    }
    return fixWidow(lines);
  }
  /* 防孤字：末行只剩一个字（"…剩 25" + "天"）就让上一行分一个字下来。
     中文折行最容易出这种"天"字独占一行的难看尾巴，168px 的顶栏小字尤其明显。
     放在 wrap 之后单独做，是因为 rlines 可能来自不同构造路径，统一在出口修一遍。 */
  function fixWidow(lines) {
    if (!lines || lines.length < 2) return lines;
    const lastLine = lines[lines.length - 1];
    const lastTxt = lastLine.map(function (x) { return x.t; }).join('').trim();
    if (lastTxt.length > 1 || lastLine.length !== 1 || lastLine[0].chip) return lines;
    const prev = lines[lines.length - 2];
    for (let i = prev.length - 1; i >= 0; i--) {
      const sg = prev[i];
      if (sg.chip || sg.t.length < 2) continue;
      /* 按"最后一个空格之后"整块搬：把「25 天」一起挪走，
         别把数字拆成「剩 2」+「5 天」这种更难看的东西。 */
      const sp = sg.t.lastIndexOf(' ');
      if (sp > 0 && sp < sg.t.length - 1) {
        lastLine[0].t = sg.t.slice(sp + 1) + lastLine[0].t;
        sg.t = sg.t.slice(0, sp + 1);
      } else {
        lastLine[0].t = sg.t.slice(-1) + lastLine[0].t;
        sg.t = sg.t.slice(0, -1);
      }
      break;
    }
    return lines;
  }
  function richFont(p) { return (p.bold ? 'bold ' : '') + p.fs + 'px ' + (p.font || 'sans-serif'); }

  /* 内边距：网页版常用 padding:纵向 横向 两个值（input 就是 11px 12px），
     单一 padding 表达不了，补 paddingX / paddingY */
  function padX(n) { return n.s.paddingX != null ? n.s.paddingX : (n.s.padding || 0); }
  function padY(n) { return n.s.paddingY != null ? n.s.paddingY : (n.s.padding || 0); }
  /* 上下内边距单独取：网页版 header 是 padding-bottom:10px 而不是对称 padding，
     只用 padY 会把这条 10px 整个吞掉，导致「佩戴称号」那行小字直接顶着分割线。
     缺省仍回落到 paddingY / padding，保证已有样式行为不变。 */
  function padTop(n) {
    if (n.s.paddingTop != null) return n.s.paddingTop;
    if (n.s.paddingY != null) return n.s.paddingY;
    return n.s.padding || 0;
  }
  function padBottom(n) {
    if (n.s.paddingBottom != null) return n.s.paddingBottom;
    if (n.s.paddingY != null) return n.s.paddingY;
    return n.s.padding || 0;
  }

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
    if (c.t === 'rich') {
      /* 行内混排段：自然宽 = 各段文字宽之和（不分段换行时的一行宽） */
      let w = 0;
      (c.s.segs || []).forEach(function (s) {
        ctx.font = (s.bold ? 'bold ' : '') + s.fs + 'px ' + (s.font || 'sans-serif');
        w += ctx.measureText(s.t).width;
      });
      return Math.min(max, w + padX(c) * 2);
    }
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
    const px = padX(n), pt = padTop(n), pb = padBottom(n);
    const innerW = Math.max(0, (n.s.width != null ? Math.min(n.s.width, maxW) : maxW) - px * 2);
    const gap = n.s.gap != null ? n.s.gap : 8;
    /* flex-wrap:wrap（网页版 .row{flex-wrap:wrap} 的图例/标签组）：
       先按自然宽分行，再逐行排版；不分行的话四个图例会被等比压缩到 80px 宽，
       每条两行字，比竖排还糟。 */
    let lines = [n.c];
    if (n.s.wrap) {
      lines = [[]];
      let cur = 0;
      n.c.forEach(function (c) {
        const cw = (c.s.flex || 0) > 0 ? 0 : rowItemWidth(c, innerW);
        if (lines[lines.length - 1].length && cur + cw > innerW + 0.5) { lines.push([]); cur = 0; }
        lines[lines.length - 1].push(c);
        cur += cw + gap;
      });
    }
    let top = pt, totalH = 0;
    lines.forEach(function (kids, li) {
      const flexKids = [];
      let used = 0;
      kids.forEach(function (c) {
        if ((c.s.flex || 0) > 0) flexKids.push(c);
        else { c._iw = rowItemWidth(c, innerW); used += c._iw; }
      });
      /* 自然宽超出可用宽（顶栏左右两栏就是这样）时按比例压缩，别把右边推出屏幕 */
      if (!n.s.wrap && flexKids.length === 0 && kids.length && used > innerW - gap * (kids.length - 1)) {
        const k = Math.max(0.05, (innerW - gap * (kids.length - 1)) / (used || 1));
        kids.forEach(function (c) { c._iw = Math.max(1, (c._iw || 0) * k); });
        used = innerW - gap * (kids.length - 1);
      }
      let gapEff = gap;
      if (!n.s.wrap && n.s.justify === 'between' && flexKids.length === 0 && kids.length > 1) {
        /* justify-content:space-between —— 左内容 + 右价格/箭头，剩余空间全给间隙 */
        gapEff = Math.max(gap, (innerW - used) / (kids.length - 1));
      }
      const gapAll = gapEff * Math.max(0, kids.length - 1);
      const rest = Math.max(0, innerW - used - gapAll);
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
        if (vAlign === 'top') c._y = top;
        else if (vAlign === 'bottom') c._y = top + maxH - c._h;
        else c._y = top + Math.max(0, (maxH - c._h) / 2);
      });
      top += maxH + (li < lines.length - 1 ? gap : 0);
      totalH += maxH;
    });
    n._w = maxW;
    n._h = lines.length > 1 ? top + pb : totalH + pt + pb;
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
      /* bleed：网页版 .park-wrap/.backbar 是 margin:0 -14px 的满宽出血块，
         流式布局里按屏幕宽排、左移一个内边距，左右顶到屏边（不再缩在 12px 里）。 */
      const bl = !!(c.s && c.s.bleed);
      layoutNode(c, bl ? W : innerW);
      c._x = bl ? -px : px + alignX(c, innerW);
      c._y = y + (c.s.margin || 0);
      /* 间距 = marginBottom 与 gap 取大，不叠加。
         网页版是纯块流，兄弟间距只由 margin-bottom 决定；旧代码 mb+gap 双重相加，
         .banner(12) 后面变成 20、.park-strip(10) 后面变成 18，整页比网页版松一圈。 */
      const mb = c.s.marginBottom != null ? c.s.marginBottom : g;
      y = c._y + c._h + Math.max(mb, g);
    }
    n._w = maxW; n._h = y + py - (n.c.length ? g : 0) + py;
    if (n.s.height != null) n._h = n.s.height;
    /* fillH：网页版园区图是 height:calc(100dvh - 300px)，本质是"吃掉剩下的高度"。
       头栏高度和屏幕比例一变，固定 300 就会多留一截黑边（或压到导航）。
       这里在排完之后让标记了 fillH 的子节点二次分配剩余高度，重排一次让兄弟跟上。 */
    if (n.s._availH) {
      const fi = n.c.findIndex(function (c) { return c.s && c.s.fillH; });
      if (fi >= 0) {
        const c = n.c[fi];
        const rest = n._h - py * 2 - c._h;                       /* 其它兄弟 + 间距 */
        const target = n.s._availH - py * 2 - rest;
        if (target > 240 && Math.abs(target - c._h) > 0.5) {
          c._h = target; c.s.height = target;
          layoutCol(n, maxW);
        }
      }
    }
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
    } else if (n.t === 'rich') {
      /* 行内混排文本：满宽排、按最宽一段的字号定行高 */
      const px = padX(n), py = padY(n);
      const wantW = maxW - px * 2;
      if (n._lw !== wantW) { n.s._rlines = null; n._lw = wantW; }
      if (!n.s._rlines) n.s._rlines = wrapRich(n.s.segs, wantW);
      else n.s._rlines = fixWidow(n.s._rlines);
      let fsMax = n.s.fontSize || 14;
      (n.s.segs || []).forEach(function (s) { if (s.fs > fsMax) fsMax = s.fs; });
      n.s._lh = Math.round(fsMax * 1.5);
      n._w = maxW;
      n._h = py * 2 + n.s._rlines.length * n.s._lh;
    } else if (n.t === 'slider') {
      /* V5.01：input[type=range] 的 Canvas 化，值实时从 read() 取（节点树会缓存复用） */
      n._w = Math.min(n.s.width || 120, maxW); n._h = n.s.height || 24;
    } else if (n.t === 'img') {
      /* V7.1：img 默认按"宽度满、高度随图片真实比例"（网页版 img 不设死高就是这样）。
         之前一律按方形算，竖图被压成 340×340 的大方块，占满一屏还变形。
         图片还没加载时先退化成方形占位，加载完成后下一帧按真实比例重排。 */
      n._w = Math.min(n.s.width || maxW, maxW);
      if (n.s.height != null) n._h = n.s.height;
      else if (n.s._img && (n.s._img.width || n.s._img.naturalWidth)) {
        const iw = n.s._img.width || n.s._img.naturalWidth, ih = n.s._img.height || n.s._img.naturalHeight;
        n._h = iw > 0 ? n._w * ih / iw : n._w;
      } else { n._h = n._w; }
    } else if (n.t === 'banner') {
      /* V7.1 横幅：满宽、固定 150 高（网页版 .banner{height:150px}） */
      n._w = maxW; n._h = n.s.height || 150;
    } else if (n.t === 'park') {
      /* V7.1 园区大图：网页版 height:calc(100dvh - 300px);min-height:460px。
         Canvas 里 H 即可视高，取 H-300 并夹在 [460, 0.66H]，留出顶栏/热区条/底部导航 */
      n._w = maxW;
      n._h = n.s.height || Math.min(Math.round(H * 0.66), Math.max(460, H - 300));
    } else if (n.t === 'home') {
      /* 小院画：满宽，高度按图片真实比例（网页版 img width:100% 撑开 .home-scene） */
      n._w = maxW;
      const im0 = n.s._img;
      if (n.s.height) n._h = n.s.height;
      else if (im0 && (im0.width || im0.naturalWidth)) {
        const iw0 = im0.width || im0.naturalWidth, ih0 = im0.height || im0.naturalHeight;
        n._h = iw0 > 0 ? n._w * ih0 / iw0 : n._w * 0.68;
      } else n._h = n._w * 0.68;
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
    /* V7.1 背景图卡片（.me-card 这类"底图铺满 + 内容叠上"的容器）：
       底图按 cover 铺满并裁圆角，渐变遮罩让上层白字读得清，再画正常背景/边框。
       只对显式带 _bgimg 的节点生效，不影响其它节点。 */
    if (n.s._bgimg) {
      const r = n.s.borderRadius || 0;
      ctx.save(); rr(n._x, n._y, n._w, n._h, r); ctx.clip();
      const im = n.s._bgimg;
      if (im && (im.width || im.naturalWidth)) {
        const iw = im.width || im.naturalWidth, ih = im.height || im.naturalHeight;
        const sc = Math.max(n._w / iw, n._h / ih), dw = iw * sc, dh = ih * sc;
        try {
          ctx.globalAlpha = n.s._bgopacity != null ? n.s._bgopacity : 0.5;
          ctx.drawImage(im, n._x + (n._w - dw) / 2, n._y + (n._h - dh) / 2, dw, dh);
          ctx.globalAlpha = 1;
        } catch (e) {}
      }
      const g = ctx.createLinearGradient ? ctx.createLinearGradient(n._x, 0, n._x + n._w, 0) : null;
      if (g && g.addColorStop) { g.addColorStop(0, 'rgba(10,8,5,.88)'); g.addColorStop(0.6, 'rgba(10,8,5,.6)'); g.addColorStop(1, 'rgba(10,8,5,.55)'); ctx.fillStyle = g; }
      else ctx.fillStyle = 'rgba(10,8,5,.72)';
      ctx.fillRect(n._x, n._y, n._w, n._h);
      ctx.restore();
    }
    if (n.s.bg && n.s.bg !== 'transparent') { ctx.fillStyle = n.s.bg; rr(n._x, n._y, n._w, n._h, n.s.borderRadius || 0); ctx.fill(); }
    if (n.s.borderColor && n.s.borderWidth) { ctx.strokeStyle = n.s.borderColor; ctx.lineWidth = n.s.borderWidth || 1; rr(n._x, n._y, n._w, n._h, n.s.borderRadius || 0); ctx.stroke(); }
    /* 网页版 .card 只有一条下边线（border-bottom:1px solid var(--line)），不是整圈描边 */
    if (n.s.borderBottom) {
      ctx.fillStyle = n.s.borderColor || '#4a3f2e';
      ctx.fillRect(n._x, n._y + n._h - 1, n._w, 1);
    }
    /* 顶边线：网页版 nav{border-top:1px solid rgba(58,50,38,.55)} */
    if (n.s.borderTop) {
      ctx.fillStyle = n.s.borderColor || '#4a3f2e';
      ctx.fillRect(n._x, n._y, n._w, 1);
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
    /* 网页版 .btn:disabled{opacity:.38}、.slot-empty{opacity:.75} 这类整体透明度：
       Canvas 没有继承的 opacity，只能把父级 alpha 乘下来再逐节点还原。 */
    const op = n.s.opacity != null ? n.s.opacity : 1;
    let _pa = 1;
    if (op < 1) { _pa = ctx.globalAlpha == null ? 1 : ctx.globalAlpha; ctx.globalAlpha = _pa * op; }
    /* 回填真实绝对坐标给逻辑层（dom 垫片的 getBoundingClientRect）
       —— 新手引导挖洞高亮、拍卖行滚动定位都靠它，缺了就只能拿到写死的假坐标 */
    if (n._el) {
      const r = n._el._rect || (n._el._rect = {});
      r.left = x; r.top = y; r.width = n._w; r.height = n._h;
    }
    if (n.t === 'col' || n.t === 'row' || n.t === 'grid') {
      box(n); for (const c of n.c) draw(c, x, y);
      if (op < 1) ctx.globalAlpha = _pa;
      return;
    }
    /* .btn:disabled{opacity:.38;filter:grayscale(.5)}：光降透明度还是亮红一片，
       看着像能点。再把饱和度压下去，才真的是"这个按钮现在不能按"。 */
    const _gray = n.t === 'btn' && n.s.disabled;
    if (_gray) { try { if (ctx.filter !== undefined) ctx.filter = 'grayscale(.55)'; } catch (e) {} }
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
      else if (n.t === 'btn' && !n.s.disabled) hits.push(n);
      if (_gray) { try { ctx.filter = 'none'; } catch (e) {} }
    } else if (n.t === 'rich') {
      const px = padX(n), py = padY(n);
      const lh = n.s._lh || 21;
      /* 画之前再修一次孤字：rlines 可能在别处被重建（不同构造路径），
         出口统一处理，保证上屏的最后一版一定是修过的。 */
      if (n.s._rlines) n.s._rlines = fixWidow(n.s._rlines);
      const lines = n.s._rlines || [];
      ctx.textBaseline = 'top';
      lines.forEach(function (parts, i) {
        let tw = 0;
        parts.forEach(function (p) { ctx.font = richFont(p); tw += ctx.measureText(p.t).width + (p.chip ? 14 : 0); });
        const innerW = n._w - px * 2;
        let tx = x + px + (n.s.align === 'center' ? (innerW - tw) / 2
          : n.s.align === 'right' ? (innerW - tw) : 0);
        const ty = y + py + i * lh;
        parts.forEach(function (p) {
          ctx.font = richFont(p);
          const w = ctx.measureText(p.t).width;
          /* 行内胶囊（网页版 .map-chip）：底 + 描边 + 内缩 7px 的文字。
             它和前后文字处在同一行文字流里，单独进命中表，点了照样能开地图。 */
          if (p.chip) {
            const cw = w + 14, chh = Math.min(lh - 1, p.fs + 10);
            const cy = ty + Math.max(0, (lh - chh) / 2);
            ctx.fillStyle = 'rgba(238,228,201,.07)';
            rr(tx, cy, cw, chh, 9); ctx.fill();
            ctx.strokeStyle = 'rgba(150,125,80,.5)'; ctx.lineWidth = 1;
            rr(tx, cy, cw, chh, 9); ctx.stroke();
            ctx.fillStyle = p.color;
            ctx.fillText(p.t, tx + 7, ty);
            if (p.onTap) hits.push({ _x: tx, _y: cy, _w: cw, _h: chh, s: { onTap: p.onTap, hitH: chh + 10 }, _role: 'chip' });
            tx += cw;
            return;
          }
          ctx.fillStyle = p.color;
          ctx.fillText(p.t, tx, ty);
          /* 行内链接（网页版 .map-link）：虚线下划线太密，用小实线近似 */
          if (p.underline) {
            /* 网页版 .map-link{border-bottom:1px dashed}：实线在小字号上会被当成删除线，
               这里按 3px 实 / 2px 空画虚线下划线 */
            const uy = ty + p.fs + 2;
            for (let dx = 0; dx < w; dx += 5) {
              ctx.fillRect(tx + dx, uy, Math.min(3, w - dx), 1);
            }
          }
          if (p.onTap) hits.push({ _x: tx, _y: ty, _w: w, _h: lh, s: { onTap: p.onTap, hitH: lh + 8 }, _role: 'link' });
          tx += w;
        });
      });
      if (n.s.onTap) hits.push(n);
    } else if (n.t === 'tag') {
      ctx.font = fontOf(n);
      ctx.fillStyle = n.s.color || '#c8bfae';
      ctx.textBaseline = 'top';
      ctx.fillText(n.s.text, x + 8, y + 6);
    } else if (n.t === 'slider') {
      drawSlider(n, x, y);
      sliders.push(n);
    } else if (n.t === 'img' && n.s._img) {
      const r0 = n.s.borderRadius || 0;
      if (r0 > 0) {
        /* 圆角/圆形图片（.mc-av 头像是 border-radius:50%）—— 直接 drawImage 会画成方图 */
        ctx.save(); rr(x, y, n._w, n._h, r0); ctx.clip();
        try { ctx.drawImage(n.s._img, x, y, n._w, n._h); } catch (e) {}
        ctx.restore();
        if (n.s.borderColor && n.s.borderWidth) {
          ctx.strokeStyle = n.s.borderColor; ctx.lineWidth = n.s.borderWidth;
          rr(x, y, n._w, n._h, r0); ctx.stroke();
        }
      } else {
        try { ctx.drawImage(n.s._img, x, y, n._w, n._h); } catch (e) {}
      }
      /* 头像角标（「换装」）：网页版是绝对定位的小胶囊，这里钉在头像底部居中 */
      if (n.s._badge) {
        ctx.font = '9px sans-serif';
        const bw2 = ctx.measureText(n.s._badge).width + 12;
        const bx2 = x + (n._w - bw2) / 2, by2 = y + n._h - 12;
        rr(bx2, by2, bw2, 15, 8);
        ctx.fillStyle = '#241d12'; ctx.fill();
        ctx.strokeStyle = '#4a3f2e'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#c9c2b2'; ctx.textBaseline = 'top';
        ctx.fillText(n.s._badge, bx2 + 6, by2 + 3);
      }
    } else if (n.t === 'img' && !n.s._img && n.s.bg) {
      /* 图还没加载完时先铺底色，避免头像位置空一块 */
      ctx.fillStyle = n.s.bg; rr(x, y, n._w, n._h, n.s.borderRadius || 0); ctx.fill();
    } else if (n.t === 'banner') {
      /* V7.1 横幅：圆角裁剪 → 图 cover 铺满（照网页版 object-fit:cover）→
         渐变压暗（左深右浅，保证左下标题可读）→ 标题+副标题 */
      const w = n._w, hh = n._h, r = n.s.borderRadius || 0;
      ctx.save();
      rr(x, y, w, hh, r); ctx.clip();
      ctx.fillStyle = '#241e16'; ctx.fillRect(x, y, w, hh);
      const img = n.s._img;
      if (img && (img.width || img.naturalWidth)) {
        const iw = img.width || img.naturalWidth, ih = img.height || img.naturalHeight;
        /* 网页版 .banner img{transform:scale(1.22)}：图先在框里放大 22% 再 cover，
           边缘裁得更狠，画面更"近"；不放大看起来像缩在框里的一块小图。 */
        const sc = Math.max(w / iw, hh / ih) * 1.22;
        const dw = iw * sc, dh = ih * sc;
        try { ctx.drawImage(img, x + (w - dw) / 2, y + (hh - dh) / 2, dw, dh); } catch (e) {}
      }
      /* 渐变缺失（老基础库 / 测试 mock）降级为半透明纯色，绝不让整屏渲染中断 */
      const g = ctx.createLinearGradient ? ctx.createLinearGradient(x, 0, x + w, 0) : null;
      if (g && g.addColorStop) {
        g.addColorStop(0, 'rgba(8,6,4,.88)'); g.addColorStop(0.55, 'rgba(8,6,4,.25)'); g.addColorStop(1, 'rgba(8,6,4,.5)');
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = 'rgba(8,6,4,.55)';
      }
      ctx.fillRect(x, y, w, hh);
      ctx.textBaseline = 'top';
      if (n.s.title) {
        ctx.font = '19px sans-serif'; ctx.fillStyle = '#e6e1d6';
        ctx.fillText(n.s.title, x + 14, y + hh / 2 - 20);
      }
      if (n.s.sub) {
        ctx.font = '11px sans-serif'; ctx.fillStyle = '#d8cdb8';
        ctx.fillText(n.s.sub, x + 14, y + hh / 2 + 6);
      }
      ctx.restore();
      if (n.s.borderColor && n.s.borderWidth) {
        ctx.strokeStyle = n.s.borderColor; ctx.lineWidth = n.s.borderWidth;
        rr(x + 0.5, y + 0.5, w - 1, hh - 1, r); ctx.stroke();
      }
    } else if (n.t === 'park') {
      drawPark(n, x, y);
    } else if (n.t === 'home') {
      drawHome(n, x, y);
    }
    if (op < 1) ctx.globalAlpha = _pa;
  }

  /* 园区页：大图 + 左上标题 + 建筑热区 + 广场小人。热区/小人都要进命中表才能点 */
  function drawPark(n, x, y) {
    const w = n._w, hh = n._h;
    ctx.save();
    rr(x, y, w, hh, 0); ctx.clip();
    ctx.fillStyle = '#1c150c'; ctx.fillRect(x, y, w, hh);
    const img = n.s._img;
    /* V7.5：热区/小人的百分比坐标必须钉在"cover 之后的图"上，不是容器上。
       网页版 layoutPark 就是这么算的（ox/oy/dw/dh），图比容器宽时按容器宽算会整体偏。 */
    let ox = x, oy = y, dw = w, dh = hh;
    if (img && (img.width || img.naturalWidth)) {
      const iw = img.width || img.naturalWidth, ih = img.height || img.naturalHeight;
      const sc = Math.max(w / iw, hh / ih);
      dw = iw * sc; dh = ih * sc;
      ox = x + (w - dw) / 2; oy = y + (hh - dh) / 2;
      try { ctx.drawImage(img, ox, oy, dw, dh); } catch (e) {}
    }
    /* 左上标题带一层向下的暗渐变，保证白字压在图上也读得清 */
    const tg = ctx.createLinearGradient ? ctx.createLinearGradient(x, y, x, y + 62) : null;
    if (tg && tg.addColorStop) { tg.addColorStop(0, 'rgba(8,6,4,.78)'); tg.addColorStop(1, 'rgba(8,6,4,0)'); }
    ctx.fillStyle = tg || 'rgba(8,6,4,.4)'; ctx.fillRect(x, y, w, 62);
    ctx.textBaseline = 'top';
    if (n.s.title) { ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = '#e6e1d6'; ctx.fillText(n.s.title, x + 12, y + 8); }
    if (n.s.sub) { ctx.font = '10px sans-serif'; ctx.fillStyle = '#bfb49c'; ctx.fillText(n.s.sub, x + 12, y + 28); }

    /* 建筑热区：网页版 .hot 是米色半透明小胶囊，translate(-50%,-50%) 钉在百分比坐标。
       先算每块宽高，再画，同时登记命中（onTap 来自逻辑层 parkTap）。 */
    const hots = n.s.hots || [];
    hots.forEach(function (h) {
      const cx = ox + dw * h.x / 100, cy = oy + dh * h.y / 100;
      ctx.font = 'bold 11px sans-serif';
      let tw = ctx.measureText(h.name).width;
      ctx.font = '8px sans-serif';
      const dw2 = ctx.measureText(h.desc).width;
      const bw = Math.max(78, Math.max(tw, dw2) + 18), bh = 34;
      const bx = Math.max(x + 2, Math.min(x + w - bw - 2, cx - bw / 2));
      const by = Math.max(y + 2, Math.min(y + hh - bh - 2, cy - bh / 2));
      ctx.save();
      rr(bx, by, bw, bh, 4);
      ctx.fillStyle = h.lock ? 'rgba(226,216,190,.62)' : 'rgba(238,228,201,.88)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(150,125,80,.42)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
      ctx.textBaseline = 'top';
      ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = h.lock ? '#7a6a4c' : '#4a3d28';
      ctx.fillText(h.name, bx + (bw - tw) / 2, by + 5);
      ctx.font = '8px sans-serif'; ctx.fillStyle = '#8a7a5c';
      ctx.fillText(h.desc, bx + (bw - dw2) / 2, by + 20);
      if (h.onTap) hits.push({ _x: bx, _y: by, _w: bw, _h: bh, s: { onTap: h.onTap, hitH: bh + 8 } });
    });

    /* 广场小人：网页版是 .park-me（列：名字牌 / 112px 立绘 / 椭圆影子）整体
       translateX(-50%) 定位，脚底锚在 (45%,54%)。名字和人是同一个盒子，
       所以这里也必须先算"整块"的顶边，再在块内排名字和立绘，绝不各算各的。 */
    if (n.s.me) {
      const me = n.s.me;
      const img = n.s._meImg;
      const ih = 112;                              /* .park-me img{height:112px} */
      let iw = 51;
      if (img && (img.width || img.naturalWidth) && (img.height || img.naturalHeight)) {
        iw = ih * (img.width || img.naturalWidth) / (img.height || img.naturalHeight);
      }
      iw = Math.max(28, Math.min(110, iw));
      ctx.font = '9px sans-serif';
      const nameTxt = String(me.name || '');
      const nameW = Math.max(iw * 0.5, ctx.measureText(nameTxt).width + 14);   /* padding:1px 7px */
      const nameH = 15, gapN = 4;                                             /* 名字牌/名字与图间隔 */
      const meH = nameH + gapN + ih;                                          /* 整块高度 */
      /* 水平中心：网页版 clamp 在 [60, w-60] 之间，用的是容器宽（.park-wrap） */
      const cx0 = Math.max(60, Math.min(w - 60, (ox + dw * me.x / 100) - x)) + x;
      const anchorY = oy + dh * me.y / 100;
      const top = Math.max(y + 2, Math.min(y + hh - meH - 8, anchorY - meH));
      const imgTop = top + nameH + gapN;

      /* 脚下椭圆影子（.me-shadow 40×9，压住图脚 -4px） */
      ctx.fillStyle = 'rgba(0,0,0,.36)';
      ctx.beginPath();
      if (ctx.ellipse) ctx.ellipse(cx0, imgTop + ih - 4, 20, 4.5, 0, 0, Math.PI * 2);
      else ctx.arc(cx0, imgTop + ih - 4, 8, 0, Math.PI * 2);
      ctx.fill();

      if (img && (img.width || img.naturalWidth)) {
        try { ctx.drawImage(img, cx0 - iw / 2, imgTop, iw, ih); } catch (e) {}
      } else {
        /* 立绘还没加载完：先给个同尺寸的暖色圆，别让位置空着（加载完下一帧就换上） */
        ctx.fillStyle = 'rgba(216,180,92,.9)';
        ctx.beginPath(); ctx.arc(cx0, imgTop + ih - 34, 18, 0, Math.PI * 2); ctx.fill();
      }
      /* 名字牌（.park-me i：9px、padding 1px 7px、radius 7、边框 #6a5a48） */
      ctx.save();
      rr(cx0 - nameW / 2, top, nameW, nameH, 7);
      ctx.fillStyle = 'rgba(12,9,6,.85)'; ctx.fill();
      ctx.strokeStyle = '#6a5a48'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
      ctx.textBaseline = 'middle';
      ctx.font = '9px sans-serif'; ctx.fillStyle = '#e6e1d6'; ctx.textAlign = 'center';
      ctx.fillText(nameTxt, cx0, top + nameH / 2 + 0.5);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      /* 命中区覆盖整块（名字也能点），不用再分两处 */
      if (me.onTap) hits.push({
        _x: cx0 - nameW / 2, _y: top, _w: nameW, _h: meH,
        s: { onTap: me.onTap, hitH: meH + 10 }
      });
    }
    ctx.restore();
  }

  /* 我的页小院：整张画铺满，顶部房名/季节条、底部四扇门都叠在图上
     （网页版 .hs-cap/.hs-doors 都是 position:absolute） */
  function drawHome(n, x, y) {
    const w = n._w, hh = n._h;
    ctx.save();
    rr(x, y, w, hh, 0); ctx.clip();
    ctx.fillStyle = '#1c150c'; ctx.fillRect(x, y, w, hh);
    const img = n.s._img;
    if (img && (img.width || img.naturalWidth)) {
      try { ctx.drawImage(img, x, y, w, hh); } catch (e) {}
    }
    const g1 = ctx.createLinearGradient ? ctx.createLinearGradient(x, y, x, y + 64) : null;
    if (g1 && g1.addColorStop) { g1.addColorStop(0, 'rgba(14,10,6,.88)'); g1.addColorStop(1, 'rgba(14,10,6,0)'); }
    ctx.fillStyle = g1 || 'rgba(14,10,6,.5)'; ctx.fillRect(x, y, w, 64);
    ctx.textBaseline = 'top';
    if (n.s.capTitle) {
      ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#f0e8d6';
      ctx.fillText(n.s.capTitle, x + 12, y + 9);
    }
    if (n.s.capSub) {
      ctx.font = '10.5px sans-serif'; ctx.fillStyle = '#cdbf9f';
      const sw = ctx.measureText(n.s.capSub).width;
      ctx.fillText(n.s.capSub, x + w - 12 - sw, y + 10);
    }
    const doors = n.s.doors || [];
    if (doors.length) {
      const bh = 34, padB = 10, gapD = 6, padD = 10;
      const gy = y + hh - bh - padB;
      const g2 = ctx.createLinearGradient ? ctx.createLinearGradient(x, gy - 26, x, y + hh) : null;
      if (g2 && g2.addColorStop) { g2.addColorStop(0, 'rgba(20,15,9,0)'); g2.addColorStop(1, 'rgba(20,15,9,.82)'); }
      ctx.fillStyle = g2 || 'rgba(20,15,9,.55)'; ctx.fillRect(x, gy - 26, w, bh + padB + 26);
      const dw = (w - padD * 2 - gapD * (doors.length - 1)) / doors.length;
      doors.forEach(function (d, i) {
        const bx = x + padD + i * (dw + gapD), by = gy;
        rr(bx, by, dw, bh, 4);
        ctx.fillStyle = 'rgba(20,15,9,.55)'; ctx.fill();
        ctx.strokeStyle = 'rgba(210,180,120,.5)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.font = '11.5px sans-serif'; ctx.fillStyle = '#ead9b5';
        const tw = ctx.measureText(d.label).width;
        ctx.fillText(d.label, bx + (dw - tw) / 2, by + (bh - 12) / 2);
        if (d.onTap) hits.push({ _x: bx, _y: by, _w: dw, _h: bh, s: { onTap: d.onTap, hitH: bh + 8 } });
      });
    }
    ctx.restore();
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
    /* 弹层：暗色遮罩 + 居中卡片，对应原版 .mask/.mask-box。
       V7.8：网页版 .mask .box{max-height:calc(100dvh - 56px);overflow-y:auto}
       内容超一屏能滚；Canvas 没有 overflow，这里手动做「裁剪 + 滚动偏移」：
         - 卡片高度 ≤ 可用高 → 居中，和以前一样，maxScroll=0；
         - 卡片超高 → 顶部对齐留边，内容按 oy 上移绘制，只允许在可视窗口内命中；
       返回 maxScroll 交给主循环 clamp 滚动位置。oy 为负数（内容上移的量）。 */
    mask(cardNode, oy) {
      ctx.fillStyle = 'rgba(8,7,6,.86)'; ctx.fillRect(0, 0, W, H);
      const cw = Math.min(W - 36, 380);
      layoutNode(cardNode, cw);
      /* 网页版上下各留 28px（max-height = 视口 - 56px） */
      const availH = Math.max(80, H - 56);
      const over = cardNode._h - availH;
      const maxScroll = over > 0 ? over : 0;
      /* 内部再 clamp 一次：主循环偶尔会先于本帧算出上限传入过大值，
         不夹住会滚过头、底部露黑。 */
      const scroll = maxScroll > 0 ? Math.max(0, Math.min(maxScroll, oy || 0)) : 0;
      cardNode._x = (W - cw) / 2;
      /* 没超高时垂直居中；超高时顶到 28px 后由滚动决定露出哪一段 */
      cardNode._y = over > 0 ? 28 : Math.max(28, (H - cardNode._h) / 2);
      if (maxScroll > 0) {
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 24, W, availH + 8); ctx.clip();
        draw(cardNode, 0, -scroll);
        ctx.restore();
        /* 命中表按真实绘制位置登记，这里把滚出可视窗口的命中项裁掉，
           防止点到被卷上去、肉眼看不见的按钮（穿透误触）。 */
        const hi = hits, keep = [];
        const top = 24, bottom = 24 + availH + 8;
        for (let i = 0; i < hi.length; i++) {
          const q = hi[i];
          const hh = (q.s && q.s.hitH) || q._h || 0;
          const y0 = q._y - (hh > q._h ? (hh - q._h) / 2 : 0);
          const y1 = q._y + Math.max(q._h, hh);
          if (y1 >= top && y0 <= bottom) keep.push(q);
        }
        hits.length = 0;
        for (let i = 0; i < keep.length; i++) hits.push(keep[i]);
      } else {
        draw(cardNode, 0, 0);
      }
      return maxScroll;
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
