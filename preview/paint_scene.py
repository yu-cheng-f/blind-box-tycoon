# -*- coding: utf-8 -*-
"""按 dump_scene.js 导出的真实坐标绘制主场景预览图（验证货币前缀改 ¥ 后的排版）。"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'layout.json'), encoding='utf-8'))
W, H = int(D['W']), int(D['H'])
S = 2
FONT = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
_fc = {}


def font(size, bold=False):
    key = (int(size), bool(bold))
    if key not in _fc:
        _fc[key] = ImageFont.truetype(FONT, max(8, int(size * S)))
    return _fc[key]


def parse_color(c, default=(232, 220, 192, 255)):
    if not c:
        return default
    c = c.strip()
    if c.startswith('rgba'):
        p = [float(x) for x in c[c.index('(') + 1:c.index(')')].split(',')]
        a = int(p[3] * 255) if len(p) > 3 else 255
        return (int(p[0]), int(p[1]), int(p[2]), a)
    if c.startswith('#'):
        v = c[1:]
        if len(v) == 3:
            v = ''.join(ch * 2 for ch in v)
        return (int(v[0:2], 16), int(v[2:4], 16), int(v[4:6], 16), 255)
    return default


def rr(d, box, r, fill=None, outline=None, width=1):
    x0, y0, x1, y1 = [v * S for v in box]
    if x1 <= x0 or y1 <= y0:
        return
    d.rounded_rectangle([x0, y0, x1, y1], radius=max(0, r * S),
                        fill=fill, outline=outline, width=max(1, int(width * S)))


IMG_DIR = '/workspace/wx-minigame/pkg-img'


def draw_banner(img, d, n):
    """按网页版 .banner 绘制：cover 裁剪 + 圆角 + 左深右浅渐变 + 标题叠上。"""
    x, y, w, h = n['x'], n['y'], n['w'], n['h']
    R = int(n['radius'] * S)
    Wp, Hp = int(w * S), int(h * S)
    card = Image.new('RGB', (Wp, Hp), (36, 30, 22))
    src = (n.get('src') or '').split('/')[-1].rsplit('.', 1)[0]
    fp = os.path.join(IMG_DIR, src + '.jpg')
    if not os.path.exists(fp):
        fp = os.path.join(IMG_DIR, src + '.png')
    if os.path.exists(fp):
        im = Image.open(fp).convert('RGB')
        # 网页版 .banner img{transform:scale(1.22)}：先放大 22% 再 cover
        sc = max(Wp / im.width, Hp / im.height) * 1.22
        im = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))))
        left = (im.width - Wp) // 2
        top = (im.height - Hp) // 2
        card.paste(im.crop((left, top, left + Wp, top + Hp)), (0, 0))
    # 左深右浅渐变蒙层
    ov = Image.new('RGBA', (Wp, Hp), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    for i in range(Wp):
        k = i / max(1, Wp - 1)
        a = int(255 * (0.88 if k < 0.55 else 0.88 - (0.88 - 0.5) * (k - 0.55) / 0.45))
        od.line([(i, 0), (i, Hp)], fill=(8, 6, 4, max(0, min(255, a))))
    card = Image.alpha_composite(card.convert('RGBA'), ov).convert('RGB')
    # 圆角裁剪
    mask = Image.new('L', (Wp, Hp), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, Wp - 1, Hp - 1], radius=R, fill=255)
    img.paste(card, (int(x * S), int(y * S)), mask)
    # 边框
    d.rounded_rectangle([int(x * S), int(y * S), int((x + w) * S), int((y + h) * S)],
                        radius=R, outline=(52, 48, 42, 255), width=max(1, S))
    # 标题 / 副标题
    if n.get('title'):
        f = font(19, True)
        d.text((int((x + 14) * S), int((y + h / 2 - 20) * S)), n['title'], font=f, fill=(230, 225, 214, 255))
    if n.get('sub'):
        f = font(11, False)
        d.text((int((x + 14) * S), int((y + h / 2 + 6) * S)), n['sub'], font=f, fill=(216, 205, 184, 255))


def _cover_paste(img, fp, x, y, w, h):
    Wp, Hp = max(1, int(w * S)), max(1, int(h * S))
    if not os.path.exists(fp) or Wp <= 2 or Hp <= 2:
        return
    im = Image.open(fp).convert('RGB')
    sc = max(Wp / im.width, Hp / im.height)
    im = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))))
    l = (im.width - Wp) // 2
    t = (im.height - Hp) // 2
    img.paste(im.crop((l, t, l + Wp, t + Hp)), (int(x * S), int(y * S)))


def _paste_rgba(img, fp, x, y, w, h):
    """全身立绘：保持透明底，等比缩放到指定框内（不裁剪、不拉伸），alpha 合成到园景上。"""
    if not os.path.exists(fp):
        return
    im = Image.open(fp).convert('RGBA')
    sc = min(w * S / im.width, h * S / im.height)
    im = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.LANCZOS)
    px = int((x + (w * S - im.width) / 2) / S * S)
    py = int(y * S)
    img.paste(im, (px, py), im)


def draw_home(img, d, n):
    """我的页小院：整张画 + 顶部房名 + 底部四扇门。"""
    x, y, w, h = n['x'], n['y'], n['w'], n['h']
    src = (n.get('src') or '').split('/')[-1].rsplit('.', 1)[0]
    fp = os.path.join(IMG_DIR, src + '.jpg')
    if not os.path.exists(fp):
        fp = os.path.join(IMG_DIR, src + '.png')
    _cover_paste(img, fp, x, y, w, h)
    d.text((int((x + 12) * S), int((y + 9) * S)), n.get('title') or '', font=font(13, True), fill=(240, 232, 214, 255))
    if n.get('sub'):
        f = font(10.5, False)
        tw = d.textlength(n['sub'], font=f)
        d.text((int((x + w - 12) * S) - tw, int((y + 10) * S)), n['sub'], font=f, fill=(205, 191, 159, 255))
    doors = n.get('hots') or []
    if doors:
        bh, padB, gapD, padD = 34, 10, 6, 10
        gy = y + h - bh - padB
        dw = (w - padD * 2 - gapD * (len(doors) - 1)) / len(doors)
        for i, dtxt in enumerate(doors):
            bx = x + padD + i * (dw + gapD)
            d.rounded_rectangle([int(bx * S), int(gy * S), int((bx + dw) * S), int((gy + bh) * S)],
                                radius=4 * S, fill=(20, 15, 9, 140), outline=(210, 180, 120, 128), width=S)
            f = font(11.5, False)
            tw = d.textlength(dtxt, font=f)
            d.text((int((bx + dw / 2) * S) - tw / 2, int((gy + 11) * S)), dtxt, font=f, fill=(234, 217, 181, 255))


def draw_park(img, d, n):
    """园区页：满宽出血大图 cover + 左上标题 + 建筑热区 + 广场小人（名字牌与人同块）。"""
    x, y, w, h = n['x'], n['y'], n['w'], n['h']
    src = (n.get('src') or '').split('/')[-1].rsplit('.', 1)[0]
    fp = os.path.join(IMG_DIR, src + '.jpg')
    if not os.path.exists(fp):
        fp = os.path.join(IMG_DIR, src + '.png')
    # ---- cover：自己算 ox/oy/dw/dh，热区必须钉在图上而不是容器上 ----
    Wp, Hp = max(1, int(round(w * S))), max(1, int(round(h * S)))
    ox, oy, dw, dh = x, y, w, h
    if os.path.exists(fp) and Wp > 2 and Hp > 2:
        im = Image.open(fp).convert('RGB')
        sc = max(Wp / im.width, Hp / im.height)
        im2 = im.resize((max(1, int(round(im.width * sc))), max(1, int(round(im.height * sc)))), Image.LANCZOS)
        dw = im2.width / S; dh = im2.height / S
        ox = x + (w - dw) / 2.0; oy = y + (h - dh) / 2.0
        left = int(round((im2.width - Wp) / 2)); top = int(round((im2.height - Hp) / 2))
        img.paste(im2.crop((left, top, left + Wp, top + Hp)), (int(round(x * S)), int(round(y * S))))
    # 左上标题渐变
    grad_h = int(62 * S)
    for i in range(grad_h):
        a = int(255 * 0.78 * (1 - i / max(1, grad_h - 1)))
        d.line([(int(x * S), int(y * S) + i), (int((x + w) * S), int(y * S) + i)], fill=(8, 6, 4, a))
    if n.get('title'):
        d.text((int((x + 12) * S), int((y + 8) * S)), n['title'], font=font(15, True), fill=(230, 225, 214, 255))
    if n.get('sub'):
        d.text((int((x + 12) * S), int((y + 28) * S)), n.get('sub') or '', font=font(10, False), fill=(191, 180, 156, 255))
    # 建筑热区胶囊（钉在 cover 后的图上）
    for hx in (n.get('hots') or []):
        cx = ox + dw * hx['x'] / 100.0
        cy = oy + dh * hx['y'] / 100.0
        f1 = font(11, True); f2 = font(8, False)
        tw = max(d.textlength(hx['name'], font=f1), d.textlength(hx.get('desc', ''), font=f2)) / S
        bw = max(78, tw + 18); bh = 34
        bx = max(x + 2, min(x + w - bw - 2, cx - bw / 2))
        by = max(y + 2, min(y + h - bh - 2, cy - bh / 2))
        bgc = (226, 216, 190, 158) if hx.get('lock') else (238, 228, 201, 224)
        d.rounded_rectangle([int(bx * S), int(by * S), int((bx + bw) * S), int((by + bh) * S)],
                            radius=4 * S, fill=bgc, outline=(150, 125, 80, 107), width=max(1, S))
        d.text((int((bx + bw / 2) * S - d.textlength(hx['name'], font=f1) / 2), int((by + 5) * S)),
               hx['name'], font=f1, fill=(74, 61, 40, 255))
        d.text((int((bx + bw / 2) * S - d.textlength(hx.get('desc', ''), font=f2) / 2), int((by + 20) * S)),
               hx.get('desc', ''), font=f2, fill=(138, 122, 92, 255))
    # ---- 广场小人：名字牌 + 112px 立绘 + 椭圆影子，整块定位，名字绝不可能和人分家 ----
    me = n.get('me')
    if me:
        av = (me.get('avatar') or '').split('/')[-1].rsplit('.', 1)[0]
        avfp = os.path.join(IMG_DIR, av + '.png')
        ih = 112.0
        iw = 51.0
        if os.path.exists(avfp):
            _im = Image.open(avfp)
            iw = max(28.0, min(110.0, ih * _im.width / _im.height))
        name = me.get('name') or ''
        f = font(9, False)
        nameW = max(iw * 0.5, d.textlength(name, font=f) / S + 14)
        nameH, gapN = 15.0, 4.0
        meH = nameH + gapN + ih
        cx = max(60, min(w - 60, (ox + dw * me['x'] / 100.0) - x)) + x
        anchor = oy + dh * me['y'] / 100.0
        top = max(y + 2, min(y + h - meH - 8, anchor - meH))
        imgTop = top + nameH + gapN
        # 椭圆影子
        d.ellipse([int((cx - 20) * S), int((imgTop + ih - 8.5) * S),
                   int((cx + 20) * S), int((imgTop + ih + 0.5) * S)], fill=(0, 0, 0, 92))
        # 立绘
        if os.path.exists(avfp):
            sc2 = min(iw * S / _im.width, ih * S / _im.height)
            im3 = _im.convert('RGBA').resize(
                (max(1, int(round(_im.width * sc2))), max(1, int(round(_im.height * sc2)))), Image.LANCZOS)
            img.paste(im3, (int(round((cx - im3.width / S / 2) * S)), int(round(imgTop * S))), im3)
        else:
            d.ellipse([int((cx - 18) * S), int((imgTop + ih - 70) * S),
                       int((cx + 18) * S), int((imgTop + ih - 34) * S)], fill=(216, 180, 92, 230))
        # 名字牌
        d.rounded_rectangle([int((cx - nameW / 2) * S), int(top * S),
                             int((cx + nameW / 2) * S), int((top + nameH) * S)],
                            radius=7 * S, fill=(12, 9, 6, 217), outline=(106, 90, 72, 255), width=max(1, S))
        d.text((int(cx * S - d.textlength(name, font=f) / 2), int((top + nameH / 2 - 5.5) * S)),
               name, font=f, fill=(230, 225, 214, 255))


def main():
    img = Image.new('RGB', (W * S, H * S), (26, 21, 16))
    d = ImageDraw.Draw(img, 'RGBA')
    over = []
    nav_done = False
    for n in D['boot']:
        x, y, w, h = n['x'], n['y'], n['w'], n['h']
        # 底部导航前先把它上方的场景内容裁掉：真机 game.js 是用 clipTop/clipH 裁的，
        # 预览里不裁就会出现"滚动内容从导航底下透出来"的假象。
        if (not nav_done) and n['t'] == 'row' and w > 300 and h < 80 and (H - 60) <= y <= (H - 2):
            d.rectangle([0, int(y * S), W * S, H * S], fill=(28, 21, 12, 255))
            nav_done = True
        if n['t'] == 'banner':
            draw_banner(img, d, n)
            continue
        if n['t'] == 'park':
            draw_park(img, d, n)
            continue
        if n['t'] == 'home':
            draw_home(img, d, n)
            continue
        if n['t'] == 'img':
            Wp, Hp = max(1, int(w * S)), max(1, int(h * S))
            src = (n.get('src') or '').split('/')[-1].rsplit('.', 1)[0]
            fp = os.path.join(IMG_DIR, src + '.jpg')
            if not os.path.exists(fp):
                fp = os.path.join(IMG_DIR, src + '.png')
            if os.path.exists(fp) and Wp > 2 and Hp > 2:
                im = Image.open(fp).convert('RGB')
                sc = max(Wp / im.width, Hp / im.height)
                im = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))))
                l = (im.width - Wp) // 2; t = (im.height - Hp) // 2
                tile = im.crop((l, t, l + Wp, t + Hp))
                # 圆形头像：src 以 ava 开头（ava1-3/avaf1-3）且节点圆角≈半径时画成圆
                rad = n.get('radius') or 0
                if src.startswith('ava') and rad >= w * 0.4:
                    mask = Image.new('L', (Wp, Hp), 0)
                    ImageDraw.Draw(mask).ellipse((0, 0, Wp - 1, Hp - 1), fill=255)
                    img.paste(tile, (int(x * S), int(y * S)), mask)
                else:
                    img.paste(tile, (int(x * S), int(y * S)))
            continue
        op = n.get('opacity', 1)
        op = 1 if op is None else op
        fill = parse_color(n['bg'], (0, 0, 0, 0)) if n['bg'] else None
        outl = parse_color(n['borderColor'], (200, 69, 44, 255)) if n['borderColor'] else None
        if op < 1:
            if fill: fill = (fill[0], fill[1], fill[2], int(fill[3] * op))
            if outl: outl = (outl[0], outl[1], outl[2], int(outl[3] * op))
        if fill or outl:
            rr(d, (x, y, x + w, y + h), n['radius'] or 0, fill=fill, outline=outl, width=n['borderWidth'] or 1)
        txt = n['text']
        if n['t'] == 'rich' and n.get('rlines'):
            px = n['padX'] or 0
            py = n['padY'] or 0
            lh = n.get('lh') or 21
            for i, parts in enumerate(n['rlines']):
                # 胶囊段左右各留 7px：与 ui.js wrapRich/draw 的 14px 预留保持一致
                widths = [d.textlength(p['t'], font=font(p['fs'], p.get('bold'))) +
                          (14 * S if p.get('chip') else 0) for p in parts]
                tw = sum(widths)
                if n['align'] == 'center':
                    tx = (x + px) * S + ((w - 2 * px) * S - tw) / 2
                elif n['align'] == 'right':
                    tx = (x + w - px) * S - tw
                else:
                    tx = (x + px) * S
                ty = (y + py + i * lh) * S
                for p, wd in zip(parts, widths):
                    col = parse_color(p.get('color'), (232, 220, 192, 255))
                    if p.get('chip'):
                        cw = wd / S
                        chh = min(lh - 1, p['fs'] + 10)
                        cy = ty / S + (lh - chh) / 2.0
                        rr(d, (tx / S, cy, tx / S + cw, cy + chh), 9,
                           fill=(238, 228, 201, 18), outline=(150, 125, 80, 128), width=1)
                        d.text((tx + 7 * S, ty), p['t'], font=font(p['fs'], p.get('bold')), fill=col)
                    else:
                        d.text((tx, ty), p['t'], font=font(p['fs'], p.get('bold')), fill=col)
                        if p.get('underline'):
                            # 虚线下划线（网页版 .map-link 是 border-bottom:1px dashed）
                            ly = ty + p['fs'] * S + 2 * S
                            step = 5 * S
                            dx = 0
                            while dx < wd:
                                d.line([(tx + dx, ly), (tx + min(dx + 3 * S, wd), ly)],
                                       fill=col, width=max(1, int(S)))
                                dx += step
                    tx += wd
            continue
        if n['t'] in ('text', 'btn', 'tag') and txt:
            fs = n['fontSize'] or 14
            f = font(fs, n['bold'])
            col = parse_color(n['color'], (232, 220, 192, 255))
            if op < 1:
                col = (col[0], col[1], col[2], int(col[3] * op))
            lines = n['lines'] or [txt]
            px = n['padX'] if n['padX'] is not None else 0
            py = n['padY'] if n['padY'] is not None else 0
            for i, ln in enumerate(lines):
                tw = d.textlength(ln, font=f)
                if n['align'] == 'center':
                    tx = (x + px) * S + ((w - 2 * px) * S - tw) / 2
                elif n['align'] == 'right':
                    tx = (x + w - px) * S - tw
                else:
                    tx = (x + px) * S
                ty = (y + py + i * fs * 1.42) * S
                if n['t'] == 'btn' and len(lines) == 1:
                    ty = y * S + (h * S - fs * S * 1.2) / 2
                    if n['align'] != 'center':
                        tx = x * S + (w * S - tw) / 2
                d.text((tx, ty), ln, font=f, fill=col)
        # 溢出检查：文字宽于容器
        if n['t'] in ('text', 'btn', 'tag') and txt:
            fs = n['fontSize'] or 14
            f = font(fs, n['bold'])
            px = n['padX'] if n['padX'] is not None else 0
            for ln in (n['lines'] or [txt]):
                tw = d.textlength(ln, font=f) / S
                if tw > w - 2 * px + 1:
                    over.append((round(tw - (w - 2 * px), 1), ln[:26], n['t']))

    out = os.path.join(HERE, 'shot_scene.png')
    img.save(out)
    print(out, 'nodes', len(D['boot']))
    if over:
        print('溢出文本', len(over))
        for o in over[:12]:
            print('  +%.1fpx  %s  (%s)' % o)
    else:
        print('无文本溢出')


main()
