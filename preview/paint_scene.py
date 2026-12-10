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
        sc = max(Wp / im.width, Hp / im.height)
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


def draw_park(img, d, n):
    """园区页：大图 cover + 左上标题 + 建筑热区胶囊 + 广场小人。"""
    x, y, w, h = n['x'], n['y'], n['w'], n['h']
    src = (n.get('src') or '').split('/')[-1].rsplit('.', 1)[0]
    fp = os.path.join(IMG_DIR, src + '.jpg')
    if not os.path.exists(fp):
        fp = os.path.join(IMG_DIR, src + '.png')
    _cover_paste(img, fp, x, y, w, h)
    # 左上标题
    if n.get('title'):
        f = font(15, True)
        d.text((int((x + 12) * S), int((y + 9) * S)), n['title'], font=f, fill=(230, 225, 214, 255))
    if n.get('sub'):
        f = font(10, False)
        d.text((int((x + 12) * S), int((y + 30) * S)), n['sub'], font=f, fill=(191, 180, 156, 255))
    # 热区胶囊（坐标来自 dump 的 hots）
    for hx in (n.get('hots') or []):
        cx = x + w * hx['x'] / 100.0
        cy = y + h * hx['y'] / 100.0
        f1 = font(11, True); f2 = font(8, False)
        tw = max(d.textlength(hx['name'], font=f1), d.textlength(hx.get('desc', ''), font=f2)) / S
        bw = max(74, tw + 18); bh = 34
        bx = max(x + 2, min(x + w - bw - 2, cx - bw / 2))
        by = max(y + 2, min(y + h - bh - 2, cy - bh / 2))
        bgc = (226, 216, 190, 158) if hx.get('lock') else (238, 228, 201, 224)
        d.rounded_rectangle([int(bx * S), int(by * S), int((bx + bw) * S), int((by + bh) * S)],
                            radius=4 * S, fill=bgc, outline=(150, 125, 80, 107), width=S)
        d.text((int((bx + bw / 2) * S - d.textlength(hx['name'], font=f1) / 2), int((by + 5) * S)),
               hx['name'], font=f1, fill=(74, 61, 40, 255))
        d.text((int((bx + bw / 2) * S - d.textlength(hx.get('desc', ''), font=f2) / 2), int((by + 20) * S)),
               hx.get('desc', ''), font=f2, fill=(138, 122, 92, 255))
    # 小人
    me = n.get('me')
    if me:
        mx = x + w * me['x'] / 100.0; my = y + h * me['y'] / 100.0
        mw, mh = 40, 66
        bx = max(x + 2, min(x + w - mw - 2, mx - mw / 2))
        by = max(y + 2, min(y + h - mh - 2, my - mh))
        av = (me.get('avatar') or '').split('/')[-1].rsplit('.', 1)[0]
        avfp = os.path.join(IMG_DIR, av + '.png')
        if os.path.exists(avfp) and av:
            _cover_paste(img, avfp, bx + 4, by + 16, mw - 8, mh - 18)
        else:
            d.ellipse([int((bx + mw / 2 - 15) * S), int((by + 19) * S), int((bx + mw / 2 + 15) * S), int((by + 49) * S)],
                      fill=(216, 180, 92, 230))
        f = font(9, False)
        tw = d.textlength(me.get('name', ''), font=f)
        d.text((int((bx + mw / 2) * S - tw / 2), int(by * S)), me.get('name', ''), font=f, fill=(240, 230, 207, 255))


def main():
    img = Image.new('RGB', (W * S, H * S), (26, 21, 16))
    d = ImageDraw.Draw(img, 'RGBA')
    over = []
    for n in D['boot']:
        x, y, w, h = n['x'], n['y'], n['w'], n['h']
        if n['t'] == 'banner':
            draw_banner(img, d, n)
            continue
        if n['t'] == 'park':
            draw_park(img, d, n)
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
                img.paste(im.crop((l, t, l + Wp, t + Hp)), (int(x * S), int(y * S)))
            continue
        fill = parse_color(n['bg'], (0, 0, 0, 0)) if n['bg'] else None
        outl = parse_color(n['borderColor'], (200, 69, 44, 255)) if n['borderColor'] else None
        if fill or outl:
            rr(d, (x, y, x + w, y + h), n['radius'] or 0, fill=fill, outline=outl, width=n['borderWidth'] or 1)
        txt = n['text']
        if n['t'] in ('text', 'btn', 'tag') and txt:
            fs = n['fontSize'] or 14
            f = font(fs, n['bold'])
            col = parse_color(n['color'], (232, 220, 192, 255))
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
