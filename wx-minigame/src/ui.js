/* ============================================================
 * Canvas UI 引擎 V8
 *
 * 旧版（V1~V7）是「把网页版 HTML/CSS 逐条翻译成绘制指令」，但只实现了
 * 一小撮 CSS，且 flex 宽度分配是错的：横向一行内容超出时把所有子项按比例
 * 压扁，短文案被压到 20~40px，「穿着中」竖成一列、价格断成两行、顶栏两栏
 * 互相重叠。补一个错一个，越补越乱。V8 按真正的盒模型重写：
 *
 *   1) 两遍布局：先量「自然宽（单行）/ 最小宽（不可再窄）」，再分配空间；
 *   2) 横向行溢出时，可换行的文本让出空间，刚性的胶囊/按钮保住最小宽；
 *      绝不再把任何一项压到「一个字宽」以下；
 *   3) 支持 position:absolute（left/top/right/bottom，px 或 %），
 *      弹层关闭按钮、新手引导挖洞、地图热区据此还原；
 *   4) 裁剪（clip）参与命中判定，滚出可视区的按钮点不到。
 *
 * 对外接口与旧版保持一致（game.js / rank.js / cloudui.js 不需要改）。
 * ============================================================ */
'use strict';

function h(type, style, children) {
  return { t: type, s: style || {}, c: children || [], _x: 0, _y: 0, _w: 0, _h: 0 };
}

function createEngine(canvas) {
  const ctx = canvas.getContext('2d');
  const W = __SCREEN.w, H = __SCREEN.h, DPR = __SCREEN.dpr || 2;
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  try { if (ctx.setTransform) ctx.setTransform(1, 0, 0, 1, 0, 0); } catch (e) {}
  ctx.scale(DPR, DPR);

  const hits = [];
  const sliders = [];
  let clipStack = [];

  /* ---------------- 基础量取 ---------------- */
  function fontOf(n) {
    return (n.s.fontWeight === 'bold' ? 'bold ' : '') + (n.s.fontSize || 14) + 'px ' + (n.s.font || 'sans-serif');
  }
  function richFont(s) {
    return (s.bold ? 'bold ' : '') + (s.fs || 14) + 'px ' + (s.font || 'sans-serif');
  }
  /* 断行单位：中文按字；数字/英文/金额整串（"¥8,700" 不许拆成 "¥8," + "700"） */
  function tokensOf(str) {
    const out = [];
    let buf = '';
    for (const ch of String(str == null ? '' : str)) {
      if (/[A-Za-z0-9¥$€.,:%+\-×\/~]/.test(ch)) buf += ch;
      else { if (buf) { out.push(buf); buf = ''; } out.push(ch); }
    }
    if (buf) out.push(buf);
    return out;
  }
  function textW(str, font) {
    ctx.font = font;
    const r = ctx.measureText(str);
    return (r && r.width) || 0;
  }
  /* 最大不可断片段宽：一行里最窄也得放得下它，否则只能溢出 */
  function tokenMaxW(str, font) {
    let w = 0;
    tokensOf(str).forEach(function (tk) {
      const x = textW(tk, font);
      if (x > w) w = x;
    });
    return w;
  }
  const NO_HEAD = /^[，。、；：？！）】》」』…·％%]$/;
  const NO_TAIL = /^[（【《「『]$/;

  function wrapText(str, maxW, font) {
    const out = [];
    if (maxW <= 2) return [String(str || '')];
    String(str == null ? '' : str).split('\n').forEach(function (para) {
      let line = '';
      tokensOf(para).forEach(function (tk) {
        const test = line + tk;
        if (textW(test, font) > maxW && line) {
          /* 避标点：句读不放行首、左括号不放行尾 —— 宁可行尾略挤 */
          if (NO_HEAD.test(tk)) { line = test; return; }
          let carry = '';
          if (NO_TAIL.test(line.slice(-1))) { carry = line.slice(-1); line = line.slice(0, -1); }
          out.push(line);
          line = carry + tk;
        } else {
          line = test;
        }
      });
      out.push(line);
    });
    /* 防孤字：末行只有一个字时，从上一行借一个下来 */
    if (out.length > 1) {
      const last = out[out.length - 1], prev = out[out.length - 2];
      if (last.length === 1 && prev.length >= 3) {
        out[out.length - 1] = prev.slice(-1) + last;
        out[out.length - 2] = prev.slice(0, -1);
      }
    }
    return out;
  }

  /* 行内富文本：逐段量宽，超宽折行；胶囊不拆 */
  function wrapRich(segs, maxW) {
    const lines = [[]];
    let cur = 0;
    const push = function (buf, s) {
      if (!buf) return;
      lines[lines.length - 1].push({
        t: buf, fs: s.fs, color: s.color, bold: s.bold, font: s.font,
        onTap: s.onTap, chip: s.chip, underline: s.underline, bg: s.bg, bd: s.bd
      });
    };
    segs.forEach(function (s) {
      const f = richFont(s);
      /* <br> → 段内换行：强制收行，后续内容从新行开始 */
      if (s.t === '\n') { lines.push([]); cur = 0; return; }
      if (s.chip) {
        const cw = textW(s.t, f) + 16;
        if (cur + cw > maxW && lines[lines.length - 1].length) { lines.push([]); cur = 0; }
        lines[lines.length - 1].push({ t: s.t, fs: s.fs, color: s.color, bold: s.bold, font: s.font,
          onTap: s.onTap, chip: true, bg: s.bg, bd: s.bd });
        cur += cw;
        return;
      }
      let buf = '';
      tokensOf(s.t).forEach(function (tk) {
        const w = textW(tk, f);
        if (cur + w > maxW && (buf || lines[lines.length - 1].length)) {
          /* 句读不许落在行首：宁可让它挤在上一行末尾 */
          if (NO_HEAD.test(tk)) { buf += tk; cur += w; return; }
          push(buf, s); buf = ''; cur = 0; lines.push([]);
        }
        buf += tk; cur += w;
      });
      push(buf, s);
    });
    return lines;
  }

  /* ---------------- 内边距 / 边距 ---------------- */
  function padL(n) { const s = n.s; return s.paddingLeft != null ? s.paddingLeft : (s.paddingX != null ? s.paddingX : (s.padding || 0)); }
  function padR(n) { const s = n.s; return s.paddingRight != null ? s.paddingRight : (s.paddingX != null ? s.paddingX : (s.padding || 0)); }
  function padT(n) { const s = n.s; return s.paddingTop != null ? s.paddingTop : (s.paddingY != null ? s.paddingY : (s.padding || 0)); }
  function padB(n) { const s = n.s; return s.paddingBottom != null ? s.paddingBottom : (s.paddingY != null ? s.paddingY : (s.padding || 0)); }
  function innerPad(n) { return n.s.innerPad != null ? n.s.innerPad : 22; }   /* btn 文字左右留白 */
  /* 文本取值：有 read() 的（输入框）每帧现读，否则读静态文本 */
  function lab(n) {
    if (n.s && typeof n.s.read === 'function') {
      const v = n.s.read();
      return v == null ? '' : String(v);
    }
    return n.t === 'btn' ? (n.s.label || '') : (n.s.text == null ? '' : String(n.s.text));
  }
  /* CSS 里 line-height 不带单位时是「倍数」（line-height:1.7），带 px 才是绝对值。
     V8.0.3 之前一律当像素用，style="line-height:1.7" 的段落行高被算成 1.7px，
     整段高度塌成 2px，下一段直接叠上来（藏品弹层的来历描述就是这样糊成一团的）。 */
  function lineH(n) {
    const lh = n.s.lineHeight, fs = n.s.fontSize || 14;
    if (lh == null) return Math.round(fs * 1.5);
    return lh < 3 ? Math.round(lh * fs) : lh;
  }

  function resolveLen(v, base) {
    if (v == null) return null;
    if (typeof v === 'number') return v;
    const s = String(v).trim();
    if (s.slice(-1) === '%') return base * parseFloat(s) / 100;
    const f = parseFloat(s);
    return isNaN(f) ? null : f;
  }
  function resolveW(v, base) { const r = resolveLen(v, base); return r == null ? null : Math.max(0, r); }

  /* ---------------- 自然宽 / 最小宽 ---------------- */
  /* 自然宽 = 内容不折行时的宽度（会被可用宽截断） */
  function natW(n, cap) {
    const s = n.s;
    if (s.width != null) { const w0 = resolveW(s.width, cap); if (w0 != null) return Math.min(cap, w0); }
    if (s.abs && s.width == null && s.autoW) return Math.min(cap, minW(n, cap));
    switch (n.t) {
      case 'text':
      case 'btn': {
        const w = textW(lab(n), fontOf(n)) + padL(n) + padR(n) + (n.t === 'btn' ? innerPad(n) : 0) + 2;
        return Math.min(cap, w);
      }
      case 'tag': return Math.min(cap, textW(n.s.text || '', fontOf(n)) + 16 + padL(n) + padR(n));
      case 'rich': {
        let w = 0;
        (s.segs || []).forEach(function (g) { w += textW(g.t, richFont(g)) + (g.chip ? 16 : 0); });
        return Math.min(cap, w + padL(n) + padR(n));
      }
      case 'img': {
        if (s.height != null) {
          const im0 = s._img;
          let ratio = 0.62;
          if (im0 && (im0.width || im0.naturalWidth)) {
            const iw = im0.width || im0.naturalWidth, ih = im0.height || im0.naturalHeight;
            if (iw && ih) ratio = iw / ih;
          }
          return Math.min(cap, s.height * ratio);
        }
        return Math.min(cap, s.width || Math.min(cap, 60));
      }
      case 'spacer': return s.width || 0;
      case 'row': {
        let w = padL(n) + padR(n), cnt = 0;
        (n.c || []).forEach(function (k) {
          if (k.s && k.s.abs) return;
          /* flex:1 子项也要计入自然宽：CSS 里 flex-basis:0 只在有可用宽时分配，
             行自身的固有内容宽仍是子项内容相加。房产卡右侧那排「买」按钮整组 flex:0，
             旧写法跳过 flex 子项 → 整组自然宽 0，被左侧 flex:1 文字吃光后按钮塌成 0 宽看不见 */
          w += natW(k, cap); cnt++;
        });
        if (cnt > 1) w += (s.gap != null ? s.gap : 0) * (cnt - 1);
        return Math.min(cap, w);
      }
      case 'col': {
        let w = 0;
        (n.c || []).forEach(function (k) {
          if (k.s && k.s.abs) return;
          const kw = natW(k, cap);
          if (kw > w) w = kw;
        });
        return Math.min(cap, w + padL(n) + padR(n));
      }
      default: return cap;
    }
  }

  /* 最小宽 = 再窄就必然溢出/断字的宽度 */
  function minW(n, cap) {
    const s = n.s;
    if (s.minWidth != null) { const w0 = resolveW(s.minWidth, cap); if (w0 != null) return w0; }
    /* nowrap 的最小宽就是自然宽；但绝对定位 + 自动宽时 natW 会回头问 minW，
       来回递归直接爆栈（引导的「跳过指引」就是 abs+autoW+nowrap） */
    if (s.nowrap && !(s.abs && s.autoW)) return natW(n, cap);
    switch (n.t) {
      case 'text':
      case 'btn': {
        const fs = s.fontSize || 14;
        const base = Math.max(tokenMaxW(lab(n), fontOf(n)), fs * 3);   /* 至少放得下 3 个字 */
        return Math.min(cap, base + padL(n) + padR(n) + (n.t === 'btn' ? innerPad(n) : 0));
      }
      case 'rich': {
        let w = 0;
        (s.segs || []).forEach(function (g) {
          const gw = Math.max(tokenMaxW(g.t, richFont(g)), (g.fs || 14) * 2.4) + (g.chip ? 16 : 0);
          if (gw > w) w = gw;
        });
        return Math.min(cap, w + padL(n) + padR(n));
      }
      case 'tag': return Math.min(cap, natW(n, cap));
      case 'img': return Math.min(cap, Math.min(natW(n, cap), s.minWidth || 40));
      case 'row': {
        let w = padL(n) + padR(n), cnt = 0;
        (n.c || []).forEach(function (k) {
          if (k.s && k.s.abs) return;
          w += minW(k, cap); cnt++;
        });
        if (cnt > 1) w += (s.gap != null ? s.gap : 0) * (cnt - 1);
        return Math.min(cap, w);
      }
      case 'col': {
        let w = 0;
        (n.c || []).forEach(function (k) {
          if (k.s && k.s.abs) return;
          const kw = minW(k, cap);
          if (kw > w) w = kw;
        });
        return Math.min(cap, w + padL(n) + padR(n));
      }
      default: return 0;
    }
  }

  /* ---------------- 布局 ---------------- */
  function layoutNode(n, availW) {
    if (!n) return;
    const s = n.s;
    let w = resolveW(s.width, availW);
    if (w == null) w = availW;
    /* 图片只给了 height（网页版 <img style="height:78px">）：宽度必须按真实比例反推，
       否则会被拉成整行宽的横条——立绘被压扁、文字被挤到图外。 */
    if (n.t === 'img' && s.width == null && s.height != null) {
      const im = s._img;
      let ratio = 0.62;                       /* 未加载时的保守竖向比例 */
      if (im && (im.width || im.naturalWidth)) {
        const iw = im.width || im.naturalWidth, ih = im.height || im.naturalHeight;
        if (iw && ih) ratio = iw / ih;
      }
      w = resolveLen(s.height, 0) * ratio;
    }
    if (s.maxWidth != null) { const mw = resolveW(s.maxWidth, availW); if (mw != null) w = Math.min(w, mw); }
    n._w = Math.max(0, Math.min(w, availW));

    switch (n.t) {
      case 'col': layoutCol(n); break;
      case 'row': layoutRow(n); break;
      case 'grid': layoutGrid(n); break;
      default: layoutLeaf(n); break;
    }
    if (s.height != null) {
      const hh = resolveLen(s.height, n._h);
      if (hh != null) n._h = hh;
    }
    if (s.minHeight != null) n._h = Math.max(n._h, s.minHeight);
    layoutAbs(n);
  }

  function layoutCol(n) {
    const s = n.s, pl = padL(n), pt = padT(n), pr = padR(n), pb = padB(n);
    const innerW = Math.max(0, n._w - pl - pr);
    const gap = s.gap != null ? s.gap : 0;
    let y = pt, prevMB = 0, first = true;
    (n.c || []).forEach(function (c) {
      if (!c || (c.s && c.s.abs)) return;
      const mt = c.s.marginTop || 0;
      y += first ? mt : Math.max(gap, prevMB, mt);
      const cw = resolveW(c.s.width, innerW);
      /* 满宽出血（.park-wrap{margin:0 -14px}）：按「内容宽 + 两侧内边距」排，
         再左移一个内边距，左右正好顶到屏边。 */
      if (c.s && c.s.bleed) {
        /* 内容盒从 pl 开始，所以出血块要从 0 起、宽 = 内容宽 + 两侧内边距，
           才正好 0 → 屏宽。写成 -pl 会整体左移一个内边距，右边反而空 14px。 */
        layoutNode(c, innerW + pl + pr);
        c._x = 0;
        c._y = y;
        y = c._y + c._h;
        prevMB = c.s.marginBottom || 0;
        first = false;
        return;
      }
      layoutNode(c, cw == null ? innerW : cw);
      c._x = pl + alignX(c, innerW, s.align);
      c._y = y;
      y = c._y + c._h;
      prevMB = c.s.marginBottom || 0;
      first = false;
    });
    n._h = (first ? pt : y + prevMB) + pb;
    /* fillH（园区大图）：吃掉场景区剩下的高度，让图一直铺到底部导航上沿。
       不铺满的话，图下面会空出一大条黑底，"底图像是没了"。
       只在场景根（带 _availH）里生效，避免到处乱撑。 */
    const availH = s._availH != null ? s._availH : null;
    if (availH != null && n._h < availH) {
      const fh = (n.c || []).filter(function (c) { return c && c.s && c.s.fillH && !c.s.abs; })[0];
      if (fh) {
        const extra = availH - n._h;
        fh._h += extra;
        let after = false;
        (n.c || []).forEach(function (c) {
          if (c === fh) { after = true; return; }
          if (after && c && !(c.s && c.s.abs)) c._y += extra;
        });
        /* 撑过头（caption 这类尾巴还在后面）就收回来，保证最后一行不被裁 */
        if (n._h > availH) {
          const over = n._h - availH;
          fh._h = Math.max(120, fh._h - over);
          let after2 = false;
          (n.c || []).forEach(function (c) {
            if (c === fh) { after2 = true; return; }
            if (after2 && c && !(c.s && c.s.abs)) c._y -= over;
          });
          n._h = availH;
        }
      }
    }
  }

  /* flex-wrap:wrap —— 先按自然宽断行，再逐行做和普通横排一样的分配 */
  function layoutRowWrap(n, kids, innerW, gap, pl, pt, pb) {
    const lines = [];
    let line = [], lw = 0;
    kids.forEach(function (c) {
      const w = Math.min(innerW, natW(c, innerW));
      if (line.length && lw + gap + w > innerW + 0.5) { lines.push(line); line = []; lw = 0; }
      lw += (line.length ? gap : 0) + w;
      line.push(c);
    });
    if (line.length) lines.push(line);
    const rowGap = n.s.gapY != null ? n.s.gapY : gap;
    let y = pt;
    lines.forEach(function (ln, li) {
      const avail = Math.max(0, innerW - gap * (ln.length - 1));
      const widths = ln.map(function (c) { return Math.min(avail, natW(c, avail)); });
      const sum = widths.reduce(function (a, b) { return a + b; }, 0);
      if (sum > avail + 0.5) {
        shrink(widths, ln.map(function (c) { return minW(c, avail); }),
          ln.map(function (_, i) { return i; }), avail);
      }
      let x = pl, maxH = 0;
      ln.forEach(function (c, i) {
        layoutNode(c, Math.max(0, widths[i]));
        c._x = x; c._y = y;
        x += c._w + gap;
        if (c._h > maxH) maxH = c._h;
      });
      y += maxH;
      if (li < lines.length - 1) y += rowGap;
    });
    n._h = y + pb;
  }

  function layoutRow(n) {    const s = n.s, pl = padL(n), pt = padT(n), pr = padR(n), pb = padB(n);
    const innerW = Math.max(0, n._w - pl - pr);
    const gap = s.gap != null ? s.gap : 0;
    const kids = [];
    (n.c || []).forEach(function (c) { if (c && !(c.s && c.s.abs)) kids.push(c); });
    if (!kids.length) { n._h = pt + pb; return; }

    /* flex-wrap:wrap（资产结构的四条图例）：按自然宽一行行排，放不下就换行。
       旧实现没有换行，四段文字被等比压成 60px 宽，挤成一坨互相顶字。 */
    if (s.wrap) { layoutRowWrap(n, kids, innerW, gap, pl, pt, pb); return; }

    const gaps = gap * (kids.length - 1);
    const avail = Math.max(0, innerW - gaps);
    const nats = [], mins = [];
    let flexSum = 0;
    kids.forEach(function (c) {
      nats.push(natW(c, innerW));
      mins.push(minW(c, innerW));
      flexSum += (c.s.flex || 0);
    });
    const widths = nats.slice();

    if (flexSum > 0) {
      const rigid = [];
      kids.forEach(function (c, i) { if (!(c.s.flex > 0)) rigid.push(i); });
      let sumR = 0;
      rigid.forEach(function (i) { sumR += widths[i]; });
      if (sumR > avail) { shrink(widths, mins, rigid, avail); sumR = avail; }
      const rest = Math.max(0, avail - sumR);
      kids.forEach(function (c, i) { if (c.s.flex > 0) widths[i] = rest * (c.s.flex) / flexSum; });
    } else {
      let sum = widths.reduce(function (a, b) { return a + b; }, 0);
      if (sum > avail + 0.5) {
        if (s.justify === 'between' && kids.length > 1) {
          /* 两端对齐的列表行（.item：左边标题+说明、右边价格/按钮）：
             右侧那坨是刚性信息（"差 ¥8,700"、"穿着中"），一压就断行成
             "差 ¥9.9 / 万"。这里先按它的自然宽扣掉，剩下的才给左边换行。 */
          const last = kids.length - 1;
          const rightW = widths[last];
          const idx = kids.map(function (_, i) { return i; }).filter(function (i) { return i !== last; });
          shrink(widths, mins, idx, Math.max(0, avail - rightW));
          widths[last] = rightW;
        } else {
          shrink(widths, mins, kids.map(function (_, i) { return i; }), avail);
        }
        sum = avail;
      }
    }

    let used = widths.reduce(function (a, b) { return a + b; }, 0);
    let extra = Math.max(0, avail - used);
    let gapEff = gap, x0 = pl;
    if (!flexSum && kids.length > 1) {
      if (s.justify === 'between') gapEff = gap + extra / (kids.length - 1);
      else if (s.justify === 'center') x0 = pl + extra / 2;
      else if (s.justify === 'right') x0 = pl + extra;
    } else if (s.justify === 'center') x0 = pl + extra / 2;
    else if (s.justify === 'right') x0 = pl + extra;

    let x = x0, maxH = 0;
    kids.forEach(function (c, i) {
      layoutNode(c, Math.max(0, widths[i]));
      c._x = x;
      /* 用排版后的真实宽度推进：图片按比例反推宽度时与预估不一致，
         仍用 widths[i] 会让后续子项位置错位、压到图上去。 */
      x += c._w + (i < kids.length - 1 ? gapEff : 0);
      if (c._h > maxH) maxH = c._h;
    });
    /* 容器被拉成固定高度（.tut-center 铺满整屏）时，交叉轴要按"容器高"居中，
       而不是按内容行高居中 —— 否则卡片永远贴在顶部。 */
    const fixedH = s.height != null ? resolveLen(s.height, maxH + pt + pb) : null;
    const areaH = fixedH != null ? Math.max(0, fixedH - pt - pb) : maxH;
    /* CSS flex 默认 align-items:stretch。资产结构那条 12px 高的比例条就是靠它撑满的：
       <i style="width:80%;background:.."></i> 自己没高度，不给 stretch 就是 0 高，
       整条彩色比例条凭空消失，只剩下面四行图例。 */
    const vAlign = s.alignItems || (fixedH != null ? 'stretch' : 'center');
    kids.forEach(function (c) {
      if (vAlign === 'top') c._y = pt;
      else if (vAlign === 'bottom') c._y = pt + areaH - c._h;
      else if (vAlign === 'stretch') { c._y = pt; if (c._h < areaH) c._h += areaH - c._h; }
      else c._y = pt + Math.max(0, (areaH - c._h) / 2);
    });
    n._h = pt + Math.max(maxH, areaH) + pb;
  }

  /* 溢出时按「可让出的余量」比例压缩：短文案/胶囊几乎没有余量，几乎不动；
     长段落余量大，让得多。最后仍放不下就都到最小宽，整行溢出由父级裁掉。 */
  function shrink(widths, mins, idx, avail) {
    let nat = 0, mn = 0;
    idx.forEach(function (i) { nat += widths[i]; mn += mins[i]; });
    if (nat <= avail) return;
    const slack = nat - mn;
    if (slack <= 0) { idx.forEach(function (i) { widths[i] = mins[i]; }); return; }
    const k = Math.min(1, (nat - avail) / slack);
    idx.forEach(function (i) { widths[i] = widths[i] - (widths[i] - mins[i]) * k; });
  }

  function layoutGrid(n) {
    const s = n.s, pl = padL(n), pt = padT(n), pr = padR(n), pb = padB(n);
    const innerW = Math.max(0, n._w - pl - pr);
    const cols = Math.max(1, s.grid || s.cols || 2);
    const gap = s.gap != null ? s.gap : 8;
    const cw = Math.max(0, (innerW - gap * (cols - 1)) / cols);
    const kids = (n.c || []).filter(function (c) { return c && !(c.s && c.s.abs); });
    let y = pt, maxRowH = 0;
    kids.forEach(function (c, i) {
      const r = Math.floor(i / cols), col = i % cols;
      if (col === 0 && i > 0) { y += maxRowH + gap; maxRowH = 0; }
      layoutNode(c, cw);
      c._x = pl + col * (cw + gap);
      c._y = y;
      if (c._h > maxRowH) maxRowH = c._h;
    });
    n._h = (kids.length ? y + maxRowH : pt) + pb;
  }

  function layoutLeaf(n) {
    const s = n.s, pl = padL(n), pr = padR(n), pt = padT(n), pb = padB(n);
    if (n.t === 'text' || n.t === 'btn') {
      const f = fontOf(n);
      const extra = n.t === 'btn' ? innerPad(n) : 0;
      const maxTextW = Math.max(8, n._w - pl - pr - extra);
      const t0 = lab(n);
      /* 宽度没变但文字变了（打字、改名回显）也要重排，否则永远显示旧字 */
      if (n._lw !== maxTextW || n._lt !== t0) { n._lines = null; n._lw = maxTextW; n._lt = t0; }
      if (!n._lines) n._lines = s.nowrap ? [t0] : wrapText(t0, maxTextW, f);
      s.lines = n._lines;
      const lh = lineH(n);
      n._h = pt + pb + n._lines.length * lh;
      if (s.shrink) {
        let tw = 0;
        n._lines.forEach(function (l) { const x = textW(l, f); if (x > tw) tw = x; });
        n._w = Math.min(n._w, tw + pl + pr + extra);
      }
    } else if (n.t === 'tag') {
      /* 标签是"贴字"的小胶囊：宽度必须收到文字宽，不能跟着列宽拉满，
         否则会变成一条横贯卡片的空白药丸（看着像没填的输入框）。 */
      const tw = textW(s.text || '', fontOf(n)) + 16 + pl + pr;
      n._w = Math.min(n._w, Math.max(30, tw));
      n._h = pt + pb + (s.fontSize || 11) + 8;
    } else if (n.t === 'rich') {
      const maxTextW = Math.max(8, n._w - pl - pr);
      if (n._lw !== maxTextW) { n._rlines = null; n._lw = maxTextW; }
      if (!n._rlines) n._rlines = wrapRich(s.segs || [], maxTextW);
      s._rlines = n._rlines;
      let fsMax = s.fontSize || 14;
      (s.segs || []).forEach(function (g) { if ((g.fs || 0) > fsMax) fsMax = g.fs; });
      n._lh = Math.round(fsMax * 1.62);
      n._h = pt + pb + n._rlines.length * n._lh;
    } else if (n.t === 'slider') {
      n._h = s.height || 26;
    } else if (n.t === 'img') {
      if (s.height != null) n._h = resolveLen(s.height, 0) || 0;
      else if (s._img && (s._img.width || s._img.naturalWidth)) {
        const iw = s._img.width || s._img.naturalWidth, ih = s._img.height || s._img.naturalHeight;
        n._h = iw > 0 ? n._w * ih / iw : n._w;
      } else n._h = n._w;
    } else if (n.t === 'banner') {
      n._h = s.height || 150;
    } else if (n.t === 'park') {
      n._h = s.height || Math.min(Math.round(H * 0.62), Math.max(380, H - 330));
    } else if (n.t === 'home') {
      const im = s._img;
      if (s.height) n._h = s.height;
      else if (im && (im.width || im.naturalWidth)) n._h = n._w * (im.height || im.naturalHeight) / (im.width || im.naturalWidth);
      else n._h = n._w * 0.68;
    } else if (n.t === 'spacer') {
      n._h = s.height || 8;
    } else {
      n._h = 0;
    }
  }

  /* 绝对定位子节点：在父级尺寸确定后定位 */
  function layoutAbs(parent) {
    const pw = parent._w, ph = parent._h;
    (parent.c || []).forEach(function (c) {
      if (!c || !c.s || !c.s.abs) return;
      const s = c.s;
      const l = s.left != null ? resolveLen(s.left, pw) : null;
      const r = s.right != null ? resolveLen(s.right, pw) : null;
      const tp = s.top != null ? resolveLen(s.top, ph) : null;
      const bt = s.bottom != null ? resolveLen(s.bottom, ph) : null;
      /* left+right 同时给 = CSS 的 inset:0 拉伸语义。
         新手引导的 .tut-center 就是这么铺满整屏的；只算自然宽会缩成一小条。 */
      let cw = resolveW(s.width, pw);
      if (cw == null && l != null && r != null) cw = Math.max(0, pw - l - r);
      if (cw == null) cw = s.autoW ? natW(c, pw) : pw;
      layoutNode(c, cw);
      if (s.height == null && tp != null && bt != null) {
        const hh = Math.max(0, ph - tp - bt);
        s.height = hh;
        c._h = hh;
        if (c.t === 'col') layoutCol(c);
        else if (c.t === 'row') layoutRow(c);
        else if (c.t === 'grid') layoutGrid(c);
        c._h = hh;
        /* 拉伸到整屏后，内容块要垂直居中（.tut-center 的 align-items:center） */
        let bottom = 0;
        (c.c || []).forEach(function (k) { if (!k.s.abs) bottom = Math.max(bottom, k._y + k._h); });
        const shift = (hh - bottom) / 2;
        if (shift > 1) (c.c || []).forEach(function (k) { if (!k.s.abs) k._y += shift; });
      }
      const w2 = c._w, h2 = c._h;
      let x = l != null ? l : (r != null ? pw - r - w2 : 0);
      let y = tp != null ? tp : (bt != null ? ph - bt - h2 : 0);
      /* 引导气泡贴着洞放：洞下方放得下就放下方，否则放上方，再不行贴底。
         网页版是用 offsetHeight 现算的，Canvas 里量不到，改成用洞的矩形推。 */
      if (s._below) {
        const a = s._below;
        /* tutTrack 会把坐标回写成 '339.9px' 这种字符串，直接相加会变成字符串拼接，
           below<=ph-12 恒为 false、aTop-14-h2 算成 NaN，气泡掉到屏幕最顶上。
           这里先统一转成数值。 */
        const aTop = parseFloat(a.top) || 0, aH = parseFloat(a.h) || 0;
        const below = aTop + aH + 14;
        y = (below + h2 <= ph - 12) ? below : Math.max(12, aTop - 14 - h2);
        x = 14;
      }
      c._x = x || 0;
      c._y = y || 0;
      layoutAbs(c);
    });
  }

  function alignX(c, innerW, parentAlign) {
    /* 父级 .center（text-align:center）要能作用到 inline-block 子元素（.tag / 小图），
       否则「蓝色」这种稀有度标签会贴在卡片左边，和图挤在一起。 */
    const a = c.s.align || parentAlign || 'left';
    if (a === 'center') return Math.max(0, (innerW - c._w) / 2);
    if (a === 'right') return Math.max(0, innerW - c._w);
    return 0;
  }

  /* ---------------- 绘制 ---------------- */
  function rr(x, y, w, hh, r) {
    ctx.beginPath();
    const rad = Math.max(0, Math.min(r || 0, Math.min(w, hh) / 2));
    if (!rad) { ctx.rect(x, y, w, hh); return; }
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + hh, rad);
    ctx.arcTo(x + w, y + hh, x, y + hh, rad);
    ctx.arcTo(x, y + hh, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function inClip(x, y, w, hh) {
    for (let i = 0; i < clipStack.length; i++) {
      const c = clipStack[i];
      if (x + w < c.x || x > c.x + c.w || y + hh < c.y || y > c.y + c.h) return false;
    }
    return true;
  }

  function addHit(n, x, y, w, hh) {
    if (!inClip(x, y, w, hh)) return;
    hits.push({ _x: x, _y: y, _w: w, _h: hh, s: n.s, n: n });
  }

  function box(n, x, y) {
    const s = n.s, w = n._w, hh = n._h;
    if (s._bgimg) {
      const r0 = s.borderRadius || 0;
      ctx.save(); rr(x, y, w, hh, r0); ctx.clip();
      const im = s._bgimg;
      if (im && (im.width || im.naturalWidth)) {
        const iw = im.width || im.naturalWidth, ih = im.height || im.naturalHeight;
        const sc = Math.max(w / iw, hh / ih), dw = iw * sc, dh = ih * sc;
        try {
          ctx.globalAlpha = s._bgopacity != null ? s._bgopacity : 0.5;
          ctx.drawImage(im, x + (w - dw) / 2, y + (hh - dh) / 2, dw, dh);
          ctx.globalAlpha = 1;
        } catch (e) {}
      }
      const g = ctx.createLinearGradient ? ctx.createLinearGradient(x, 0, x + w, 0) : null;
      if (g && g.addColorStop) { g.addColorStop(0, 'rgba(10,8,5,.9)'); g.addColorStop(0.62, 'rgba(10,8,5,.66)'); g.addColorStop(1, 'rgba(10,8,5,.6)'); ctx.fillStyle = g; }
      else ctx.fillStyle = 'rgba(10,8,5,.74)';
      ctx.fillRect(x, y, w, hh);
      ctx.restore();
    }
    if (s.bg && s.bg !== 'transparent') {
      ctx.fillStyle = s.bg;
      rr(x, y, w, hh, s.borderRadius || 0);
      ctx.fill();
    }
    if (s.borderWidth && s.borderColor) {
      ctx.strokeStyle = s.borderColor;
      ctx.lineWidth = s.borderWidth;
      rr(x + s.borderWidth / 2, y + s.borderWidth / 2, Math.max(0, w - s.borderWidth), Math.max(0, hh - s.borderWidth), s.borderRadius || 0);
      ctx.stroke();
    }
    if (s.borderBottom) {
      ctx.fillStyle = s.borderColor || '#4a3f2e';
      if (s.dashed) {
        for (let dx = 0; dx < w; dx += 5) ctx.fillRect(x + dx, y + hh - 1, Math.min(3, w - dx), 1);
      } else ctx.fillRect(x, y + hh - 1, w, 1);
    }
    if (s.borderTop) {
      ctx.fillStyle = s.borderColor || '#4a3f2e';
      ctx.fillRect(x, y, w, 1);
    }
  }

  /* 新手引导的挖洞：除了自己的矩形，其余地方压暗 */
  function drawHole(n, x, y) {
    const w = n._w, hh = n._h;
    const dark = n.s._holeColor || 'rgba(8,7,6,.84)';
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, W, Math.max(0, y));
    ctx.fillRect(0, y + hh, W, Math.max(0, H - y - hh));
    ctx.fillRect(0, y, Math.max(0, x), hh);
    ctx.fillRect(x + w, y, Math.max(0, W - x - w), hh);
    ctx.strokeStyle = n.s.borderColor || 'rgba(216,180,92,.9)';
    ctx.lineWidth = 2;
    rr(x - 2, y - 2, w + 4, hh + 4, (n.s.borderRadius || 10) + 2);
    ctx.stroke();
  }

  function draw(n, ox, oy) {
    if (!n) return;
    const s = n.s;
    const x = ox + n._x, y = oy + n._y;
    n._ax = x; n._ay = y;
    if (s._skip) return;

    const op = s.opacity != null ? s.opacity : 1;
    let prevA = 1;
    if (op < 1) { prevA = ctx.globalAlpha == null ? 1 : ctx.globalAlpha; ctx.globalAlpha = prevA * op; }

    if (s._hole) { drawHole(n, x, y); if (op < 1) ctx.globalAlpha = prevA; return; }

    const clipped = !!s.clip;
    if (clipped) {
      ctx.save(); rr(x, y, n._w, n._h, s.borderRadius || 0); ctx.clip();
      clipStack.push({ x: x, y: y, w: n._w, h: n._h });
    }

    if (n._el) {
      const r = n._el._rect || (n._el._rect = {});
      r.left = x; r.top = y; r.width = n._w; r.height = n._h;
    }

    if (n.t === 'col' || n.t === 'row' || n.t === 'grid') {
      box(n, x, y);
      /* 整块可点的容器（弹层里的 .card、地图切换条、名片行）必须先登记命中：
         旧实现只给文字/按钮登记，带 onclick 的 div 整块是死的——
         表现就是「卡片看着能点，戳上去毫无反应」。先登记父级、再画子级，
         命中回溯是后进先出，子按钮仍然优先。 */
      if (s.onTap) addHit(n, x, y, n._w, n._h);
      (n.c || []).forEach(function (c) { draw(c, x, y); });
    } else if (n.t === 'text' || n.t === 'btn') {
      const gray = n.t === 'btn' && s.disabled;
      if (gray) { try { if (ctx.filter !== undefined) ctx.filter = 'grayscale(.55)'; } catch (e) {} }
      box(n, x, y);
      ctx.font = fontOf(n);
      ctx.fillStyle = s.color || (n.t === 'btn' ? '#f3ede6' : '#c8bfae');
      ctx.textBaseline = 'top';
      const pl = padL(n), pr = padR(n), pt = padT(n);
      const extra = n.t === 'btn' ? innerPad(n) : 0;
      const innerW = n._w - pl - pr - extra;
      const lh = lineH(n);
      (n._lines || []).forEach(function (ln, i) {
        const lw = textW(ln, fontOf(n));
        const tx = x + pl + extra / 2 + (s.align === 'center' ? (innerW - lw) / 2
          : s.align === 'right' ? (innerW - lw) : 0);
        ctx.fillText(ln, tx, y + pt + i * lh + (lh - (s.fontSize || 14)) / 2 - 1);
      });
      if (gray) { try { ctx.filter = 'none'; } catch (e) {} }
      if (s.onTap || (n.t === 'btn' && !s.disabled)) addHit(n, x, y, n._w, n._h);
    } else if (n.t === 'rich') {
      box(n, x, y);
      const pl = padL(n), pr = padR(n), pt = padT(n);
      const lh = n._lh || 20;
      ctx.textBaseline = 'top';
      let ty = y + pt;
      (n._rlines || []).forEach(function (parts) {
        let tw = 0;
        parts.forEach(function (p) { tw += textW(p.t, richFont(p)) + (p.chip ? 16 : 0); });
        const innerW = n._w - pl - pr;
        let tx = x + pl + (s.align === 'center' ? (innerW - tw) / 2 : s.align === 'right' ? (innerW - tw) : 0);
        parts.forEach(function (p) {
          const f = richFont(p);
          ctx.font = f;
          const w = textW(p.t, f);
          if (p.chip) {
            const cw = w + 16, chh = Math.min(lh - 2, (p.fs || 11) + 11);
            const cy = ty + (lh - chh) / 2;
            ctx.fillStyle = p.bg || 'rgba(238,228,201,.08)';
            rr(tx, cy, cw, chh, 9); ctx.fill();
            ctx.strokeStyle = p.bd || 'rgba(150,125,80,.55)'; ctx.lineWidth = 1;
            rr(tx, cy, cw, chh, 9); ctx.stroke();
            ctx.fillStyle = p.color;
            ctx.fillText(p.t, tx + 8, cy + (chh - p.fs) / 2 - 1);
            if (p.onTap) {
              if (inClip(tx, cy, cw, chh)) hits.push({ _x: tx, _y: cy, _w: cw, _h: chh, _role: 'chip', s: { onTap: p.onTap, hitH: chh + 18 } });
            }
            tx += cw;
            return;
          }
          ctx.fillStyle = p.color;
          ctx.fillText(p.t, tx, ty + (lh - (p.fs || 14)) / 2 - 1);
          if (p.underline) {
            ctx.fillStyle = p.color;
            const uy = ty + lh - 4;
            for (let dx = 0; dx < w; dx += 5) ctx.fillRect(tx + dx, uy, Math.min(3, w - dx), 1);
          }
          if (p.onTap) {
            if (inClip(tx, ty, w, lh)) hits.push({ _x: tx, _y: ty, _w: w, _h: lh, _role: p.underline ? 'link' : 'seg', s: { onTap: p.onTap, hitH: lh + 10 } });
          }
          tx += w;
        });
        ty += lh;
      });
      if (s.onTap) addHit(n, x, y, n._w, n._h);
    } else if (n.t === 'tag') {
      box(n, x, y);
      ctx.font = fontOf(n);
      ctx.fillStyle = s.color || '#c8bfae';
      ctx.textBaseline = 'top';
      ctx.fillText(s.text || '', x + padL(n), y + padT(n));
      if (s.onTap) addHit(n, x, y, n._w, n._h);
    } else if (n.t === 'slider') {
      drawSlider(n, x, y);
      sliders.push(n);
    } else if (n.t === 'img') {
      const r0 = s.borderRadius || 0;
      if (s._img) {
        /* 图标底块（底部导航选中态/未选中态的米色圆角衬底）：有图时也要先铺底色，
           否则深棕图标直接落在深色栏上，等于看不见。 */
        if (s.bg && s.bg !== 'transparent') { ctx.fillStyle = s.bg; rr(x, y, n._w, n._h, r0); ctx.fill(); }
        ctx.save(); rr(x, y, n._w, n._h, r0); ctx.clip();
        /* fit:'cover'（地图站点卡/详情主图）：按目标框比例居中裁切，图不会被拉扁 */
        const iw0 = s._img.width || s._img.naturalWidth || 0;
        const ih0 = s._img.height || s._img.naturalHeight || 0;
        if (s.fit === 'cover' && iw0 && ih0 && n._w && n._h) {
          const sc = Math.max(n._w / iw0, n._h / ih0);
          const sw = n._w / sc, sh = n._h / sc;
          try { ctx.drawImage(s._img, (iw0 - sw) / 2, (ih0 - sh) / 2, sw, sh, x, y, n._w, n._h); }
          catch (e) { try { ctx.drawImage(s._img, x, y, n._w, n._h); } catch (e2) {} }
        } else if (s.fit === 'contain' && iw0 && ih0 && n._w && n._h) {
          /* object-fit:contain（房产图标 .hs-ico）：整图按比例缩进 46×46，不裁不拉扁 */
          const sc = Math.min(n._w / iw0, n._h / ih0);
          const dw = iw0 * sc, dh = ih0 * sc;
          try { ctx.drawImage(s._img, x + (n._w - dw) / 2, y + (n._h - dh) / 2, dw, dh); }
          catch (e) { try { ctx.drawImage(s._img, x, y, n._w, n._h); } catch (e2) {} }
        } else {
          try { ctx.drawImage(s._img, x, y, n._w, n._h); } catch (e) {}
        }
        ctx.restore();
        if (s.borderWidth && s.borderColor) {
          ctx.strokeStyle = s.borderColor; ctx.lineWidth = s.borderWidth;
          rr(x, y, n._w, n._h, r0); ctx.stroke();
        }
        if (s._badge) {
          ctx.font = '9px sans-serif';
          const bw = textW(s._badge, '9px sans-serif') + 12;
          const bx = x + (n._w - bw) / 2, by = y + n._h - 13;
          rr(bx, by, bw, 15, 7);
          ctx.fillStyle = '#241d12'; ctx.fill();
          ctx.strokeStyle = '#4a3f2e'; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = '#cfc7b5'; ctx.textBaseline = 'top';
          ctx.fillText(s._badge, bx + 6, by + 3);
        }
      } else if (s.bg) {
        ctx.fillStyle = s.bg; rr(x, y, n._w, n._h, r0); ctx.fill();
      }
      if (s.onTap) addHit(n, x, y, n._w, n._h);
    } else if (n.t === 'banner') {
      drawBanner(n, x, y);
    } else if (n.t === 'park') {
      drawPark(n, x, y);
    } else if (n.t === 'home') {
      drawHome(n, x, y);
    }

    if (clipped) { clipStack.pop(); ctx.restore(); }
    if (op < 1) ctx.globalAlpha = prevA;
  }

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

  function drawBanner(n, x, y) {
    const s = n.s, w = n._w, hh = n._h, r = s.borderRadius || 0;
    ctx.save();
    rr(x, y, w, hh, r); ctx.clip();
    ctx.fillStyle = '#241e16'; ctx.fillRect(x, y, w, hh);
    const im = s._img;
    if (im && (im.width || im.naturalWidth)) {
      const iw = im.width || im.naturalWidth, ih = im.height || im.naturalHeight;
      const sc = Math.max(w / iw, hh / ih) * 1.15;
      const dw = iw * sc, dh = ih * sc;
      try { ctx.drawImage(im, x + (w - dw) / 2, y + (hh - dh) / 2, dw, dh); } catch (e) {}
    }
    const g = ctx.createLinearGradient ? ctx.createLinearGradient(x, 0, x + w, 0) : null;
    if (g && g.addColorStop) {
      g.addColorStop(0, 'rgba(8,6,4,.9)'); g.addColorStop(0.58, 'rgba(8,6,4,.3)'); g.addColorStop(1, 'rgba(8,6,4,.55)');
      ctx.fillStyle = g;
    } else ctx.fillStyle = 'rgba(8,6,4,.6)';
    ctx.fillRect(x, y, w, hh);
    ctx.textBaseline = 'top';
    if (s.title) {
      ctx.font = 'bold 18px sans-serif'; ctx.fillStyle = '#ece7dc';
      ctx.fillText(s.title, x + 14, y + hh / 2 - 22);
    }
    if (s.sub) {
      ctx.font = '11px sans-serif'; ctx.fillStyle = '#d5cab6';
      ctx.fillText(s.sub, x + 14, y + hh / 2 + 4);
    }
    ctx.restore();
    if (s.borderWidth && s.borderColor) {
      ctx.strokeStyle = s.borderColor; ctx.lineWidth = s.borderWidth;
      rr(x + 0.5, y + 0.5, w - 1, hh - 1, r); ctx.stroke();
    }
  }

  function drawPark(n, x, y) {
    const s = n.s, w = n._w, hh = n._h;
    ctx.save(); rr(x, y, w, hh, 0); ctx.clip();
    ctx.fillStyle = '#241e16'; ctx.fillRect(x, y, w, hh);
    const img = s._img;
    let ox = x, oy = y, dw = w, dh = hh;
    if (img && (img.width || img.naturalWidth)) {
      const iw = img.width || img.naturalWidth, ih = img.height || img.naturalHeight;
      const sc = Math.max(w / iw, hh / ih);
      dw = iw * sc; dh = ih * sc;
      ox = x + (w - dw) / 2; oy = y + (hh - dh) / 2;
      try { ctx.drawImage(img, ox, oy, dw, dh); } catch (e) {}
    }
    const tg = ctx.createLinearGradient ? ctx.createLinearGradient(x, y, x, y + 64) : null;
    if (tg && tg.addColorStop) { tg.addColorStop(0, 'rgba(8,6,4,.82)'); tg.addColorStop(1, 'rgba(8,6,4,0)'); }
    ctx.fillStyle = tg || 'rgba(8,6,4,.4)';
    ctx.fillRect(x, y, w, 64);
    ctx.textBaseline = 'top';
    if (s.title) { ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = '#eae5da'; ctx.fillText(s.title, x + 14, y + 10); }
    if (s.sub) { ctx.font = '10px sans-serif'; ctx.fillStyle = '#bfb49c'; ctx.fillText(s.sub, x + 14, y + 31); }

    (s.hots || []).forEach(function (hot) {
      const cx = ox + dw * hot.x / 100, cy = oy + dh * hot.y / 100;
      ctx.font = 'bold 11px sans-serif';
      const tw = textW(hot.name, 'bold 11px sans-serif');
      const dw2 = textW(hot.desc, '9px sans-serif');
      const bw = Math.max(76, Math.max(tw, dw2) + 18), bh = 34;
      const bx = Math.max(x + 4, Math.min(x + w - bw - 4, cx - bw / 2));
      const by = Math.max(y + 4, Math.min(y + hh - bh - 4, cy - bh / 2));
      rr(bx, by, bw, bh, 5);
      ctx.fillStyle = hot.lock ? 'rgba(226,216,190,.66)' : 'rgba(240,231,207,.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,98,60,.5)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.textBaseline = 'top';
      ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = hot.lock ? '#6d5c40' : '#3d3220';
      ctx.fillText(hot.name, bx + (bw - tw) / 2, by + 5);
      ctx.font = '9px sans-serif'; ctx.fillStyle = '#7b6b4e';
      ctx.fillText(hot.desc, bx + (bw - dw2) / 2, by + 21);
      /* 回填真实矩形：新手引导的挖洞按 getBoundingClientRect 定位 */
      const hr = { left: bx, top: by, width: bw, height: bh };
      if (hot.el) {
        hot.el._rect = hr;
        /* 同一份矩形按 id 再存一份：场景重建后 getBoundingClientRect 还能查到 */
        if (hot.el.attrs && hot.el.attrs.id) {
          (globalThis.__RECTS || (globalThis.__RECTS = {}))[hot.el.attrs.id] = hr;
        }
      }
      if (hot.onTap) hits.push({ _x: bx, _y: by, _w: bw, _h: bh, s: { onTap: hot.onTap, hitH: bh + 10 } });
    });

    if (s.me) {
      const me = s.me, im = s._meImg;
      const ih = 112;
      let iw = 51;
      if (im && (im.width || im.naturalWidth) && (im.height || im.naturalHeight)) {
        iw = ih * (im.width || im.naturalWidth) / (im.height || im.naturalHeight);
      }
      iw = Math.max(28, Math.min(110, iw));
      const nameTxt = String(me.name || '');
      ctx.font = '10px sans-serif';
      const nameW = Math.max(iw * 0.6, textW(nameTxt, '10px sans-serif') + 16);
      const nameH = 16, gapN = 4;
      const meH = nameH + gapN + ih;
      const cx0 = Math.max(x + 60, Math.min(x + w - 60, ox + dw * me.x / 100));
      const anchorY = oy + dh * me.y / 100;
      const top = Math.max(y + 4, Math.min(y + hh - meH - 10, anchorY - meH));
      const imgTop = top + nameH + gapN;

      ctx.fillStyle = 'rgba(0,0,0,.38)';
      ctx.beginPath();
      if (ctx.ellipse) ctx.ellipse(cx0, imgTop + ih - 4, 21, 5, 0, 0, Math.PI * 2);
      else ctx.arc(cx0, imgTop + ih - 4, 9, 0, Math.PI * 2);
      ctx.fill();

      if (im && (im.width || im.naturalWidth)) {
        try { ctx.drawImage(im, cx0 - iw / 2, imgTop, iw, ih); } catch (e) {}
      } else {
        ctx.fillStyle = 'rgba(216,180,92,.9)';
        ctx.beginPath(); ctx.arc(cx0, imgTop + ih - 34, 18, 0, Math.PI * 2); ctx.fill();
      }

      rr(cx0 - nameW / 2, top, nameW, nameH, 8);
      ctx.fillStyle = 'rgba(12,9,6,.88)'; ctx.fill();
      ctx.strokeStyle = '#6a5a48'; ctx.lineWidth = 1; ctx.stroke();
      ctx.textBaseline = 'middle';
      ctx.font = '10px sans-serif'; ctx.fillStyle = '#ece7dc'; ctx.textAlign = 'center';
      ctx.fillText(nameTxt, cx0, top + nameH / 2 + 0.5);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      if (me.el) me.el._rect = { left: cx0 - nameW / 2, top: top, width: nameW, height: meH };
      if (me.onTap) hits.push({ _x: cx0 - nameW / 2, _y: top, _w: nameW, _h: meH, s: { onTap: me.onTap, hitH: meH + 12 } });
    }
    ctx.restore();
  }

  function drawHome(n, x, y) {
    const s = n.s, w = n._w, hh = n._h;
    ctx.save(); rr(x, y, w, hh, 0); ctx.clip();
    ctx.fillStyle = '#241e16'; ctx.fillRect(x, y, w, hh);
    const im = s._img;
    if (im && (im.width || im.naturalWidth)) {
      try { ctx.drawImage(im, x, y, w, hh); } catch (e) {}
    }
    const g1 = ctx.createLinearGradient ? ctx.createLinearGradient(x, y, x, y + 66) : null;
    if (g1 && g1.addColorStop) { g1.addColorStop(0, 'rgba(14,10,6,.9)'); g1.addColorStop(1, 'rgba(14,10,6,0)'); }
    ctx.fillStyle = g1 || 'rgba(14,10,6,.5)'; ctx.fillRect(x, y, w, 66);
    ctx.textBaseline = 'top';
    if (s.capTitle) { ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#f0e8d6'; ctx.fillText(s.capTitle, x + 14, y + 10); }
    if (s.capSub) {
      ctx.font = '10.5px sans-serif'; ctx.fillStyle = '#cdbf9f';
      ctx.fillText(s.capSub, x + w - 14 - textW(s.capSub, '10.5px sans-serif'), y + 11);
    }
    const doors = s.doors || [];
    if (doors.length) {
      const bh = 36, padB = 12, gapD = 6, padD = 12;
      const gy = y + hh - bh - padB;
      const g2 = ctx.createLinearGradient ? ctx.createLinearGradient(x, gy - 30, x, y + hh) : null;
      if (g2 && g2.addColorStop) { g2.addColorStop(0, 'rgba(20,15,9,0)'); g2.addColorStop(1, 'rgba(20,15,9,.85)'); }
      ctx.fillStyle = g2 || 'rgba(20,15,9,.55)';
      ctx.fillRect(x, gy - 30, w, bh + padB + 30);
      const dw = (w - padD * 2 - gapD * (doors.length - 1)) / doors.length;
      doors.forEach(function (d, i) {
        const bx = x + padD + i * (dw + gapD), by = gy;
        rr(bx, by, dw, bh, 5);
        ctx.fillStyle = 'rgba(20,15,9,.62)'; ctx.fill();
        ctx.strokeStyle = 'rgba(210,180,120,.55)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.font = '11.5px sans-serif'; ctx.fillStyle = '#ead9b5'; ctx.textBaseline = 'top';
        const tw = textW(d.label, '11.5px sans-serif');
        ctx.fillText(d.label, bx + (dw - tw) / 2, by + (bh - 12) / 2);
        if (d.onTap) hits.push({ _x: bx, _y: by, _w: dw, _h: bh, s: { onTap: d.onTap, hitH: bh + 10 } });
      });
    }
    ctx.restore();
  }

  /* ---------------- 对外 ---------------- */
  const engine = {
    W: W, H: H, ctx: ctx,
    beginFrame(bg) {
      hits.length = 0;
      sliders.length = 0;
      clipStack = [];
      ctx.fillStyle = bg || '#241e16';
      ctx.fillRect(0, 0, W, H);
    },
    drawRoot(root, oy, clipTop, clipH) {
      if (!root) return;
      layoutNode(root, W);
      root._x = 0; root._y = 0;
      /* 场景区从 header 下面开始：clipTop 不只是裁剪上界，也是绘制原点。
         旧实现只把 clipTop 用于裁剪、绘制仍从 y=0 起，
         于是每页内容都整体上移一个顶栏高——标题被顶栏切掉一半、
         底部空出一大片，看着就是"排版全乱"。 */
      const base = (clipH != null ? clipTop : 0) + (oy || 0);
      if (clipH != null) {
        ctx.save(); ctx.beginPath(); ctx.rect(0, clipTop, W, clipH); ctx.clip();
        clipStack.push({ x: 0, y: clipTop, w: W, h: clipH });
        draw(root, 0, base);
        clipStack.pop();
        ctx.restore();
      } else {
        draw(root, 0, base);
      }
    },
    /* 全屏覆盖层（新手引导 / 包裹雨）：根节点高度锁成屏幕高，内部用绝对定位或 fillH 铺满 */
    overlay(root) {
      if (!root) return;
      root.s.height = H;
      /* 供 layoutCol 的 fillH 机制使用：雨幕 #rainStage 吃掉 hud/note/foot 之外的剩余高度 */
      root.s._availH = H;
      layoutNode(root, W);
      root._x = 0; root._y = 0;
      draw(root, 0, 0);
    },
    render(frame) { this.beginFrame(frame.bg); this.drawRoot(frame.root, 0); },
    getHits() { return hits; },
    sliderAt(x, y) {
      for (let i = sliders.length - 1; i >= 0; i--) {
        const n = sliders[i];
        /* 触摸坐标是屏幕绝对坐标，节点 _x/_y 只是相对父容器；
           顶栏音量条嵌在右列里，用相对坐标判命中会整条落在屏幕外，拖不动 */
        const sx = n._ax != null ? n._ax : n._x;
        const sy = n._ay != null ? n._ay : n._y;
        if (x >= sx - 8 && x <= sx + n._w + 8 && y >= sy - 8 && y <= sy + n._h + 8) return n;
      }
      return null;
    },
    /* 弹层：暗遮罩 + 居中卡片，超高可滚（对齐 .mask .box 的 max-height + overflow-y） */
    mask(cardNode, oy) {
      ctx.fillStyle = 'rgba(8,7,6,.86)';
      ctx.fillRect(0, 0, W, H);
      if (!cardNode) return 0;
      const cw = Math.min(W - 36, 400);
      layoutNode(cardNode, cw);
      /* 网页版 .mask .box{max-height:calc(100dvh - 56px);overflow-y:auto}：
         上下各留 28px，超出部分靠滚动看。 */
      const TOP = 28, availH = Math.max(120, H - 56);
      const over = cardNode._h - availH;
      const maxScroll = over > 0 ? over : 0;
      const scroll = maxScroll > 0 ? Math.max(0, Math.min(maxScroll, oy || 0)) : 0;
      cardNode._x = (W - cw) / 2;
      /* 滚动直接作用在卡片坐标上（而不是绘制时偏移）：
         卡片里的按钮/输入框的 _y 跟着一起上移，命中表坐标才不会和画面对不上。 */
      cardNode._y = maxScroll > 0 ? (TOP - scroll) : Math.max(TOP, (H - cardNode._h) / 2);
      if (maxScroll > 0) {
        ctx.save();
        ctx.beginPath(); ctx.rect(0, TOP, W, availH); ctx.clip();
        clipStack.push({ x: 0, y: TOP, w: W, h: availH });
        draw(cardNode, 0, 0);
        clipStack.pop();
        ctx.restore();
      } else {
        draw(cardNode, 0, 0);
      }
      /* 绘制完把子树坐标折算成屏幕绝对坐标（下次 mask 会重新排版，不会累积）。
         逻辑层读到的 _y 就是"屏幕第几像素"，滚动后与命中表一致。 */
      (function flat(m, ox, oy) {
        m._x += ox; m._y += oy;
        (m.c || []).forEach(function (c) { if (c) flat(c, m._x, m._y); });
      })(cardNode, 0, 0);
      return maxScroll;
    },
    layout(root, cw) { layoutNode(root, cw == null ? W : cw); root._x = 0; root._y = 0; return root._h; },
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
        const hh = (n.s && n.s.hitH) || n._h;
        const hy = n._y - (hh - n._h) / 2;
        if (x >= n._x && x <= n._x + n._w && y >= hy && y <= hy + hh) {
          if (n.s && n.s.onTap) { n.s.onTap(); return true; }
        }
      }
      return false;
    },
    loadInto(node, url) {
      const full = (typeof resolveImgSrc === 'function') ? resolveImgSrc(url) : url;
      loadImage(full, function (err, img) { if (!err) { node.s._img = img; node.s._loaded = true; } });
    },
    h: h
  };
  return engine;
}

module.exports = { createEngine, h };
