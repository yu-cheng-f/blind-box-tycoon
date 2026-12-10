# -*- coding: utf-8 -*-
"""按 layout.json（ui.js 引擎算出的真实坐标）用 PIL 出预览图。"""
import json, re, os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'layout.json'), encoding='utf-8'))
W, H, PIC_TOP = int(D['W']), int(D['H']), D['picTop']
S = 2  # 2x 出图更清楚

FONT = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
_fc = {}


def font(size, bold=False):
    key = (size, bold)
    if key not in _fc:
        _fc[key] = ImageFont.truetype(FONT, int(size * S))
    return _fc[key]


def parse_color(c, default=(232, 220, 192, 255)):
    if not c:
        return default
    c = c.strip()
    m = re.match(r'rgba?\(([^)]+)\)', c)
    if m:
        p = [float(x) for x in m.group(1).split(',')]
        a = int(p[3] * 255) if len(p) > 3 else 255
        return (int(p[0]), int(p[1]), int(p[2]), a)
    m = re.match(r'#([0-9a-fA-F]{6})', c)
    if m:
        v = int(m.group(1), 16)
        return ((v >> 16) & 255, (v >> 8) & 255, v & 255, 255)
    m = re.match(r'#([0-9a-fA-F]{3})$', c)
    if m:
        v = m.group(1)
        return (int(v[0] * 2, 16), int(v[1] * 2, 16), int(v[2] * 2, 16), 255)
    return default


def rr(d, box, r, fill=None, outline=None, width=1):
    x0, y0, x1, y1 = [v * S for v in box]
    r = r * S
    if fill:
        d.rounded_rectangle([x0, y0, x1, y1], radius=r, fill=fill)
    if outline:
        d.rounded_rectangle([x0, y0, x1, y1], radius=r, outline=outline, width=max(1, int(width * S)))


def base_canvas():
    img = Image.new('RGB', (W * S, H * S), (18, 13, 8))
    d = ImageDraw.Draw(img, 'RGBA')
    # 垂直渐变 #241c12 → #1b140d → #120d08
    top = (0x24, 0x1c, 0x12)
    mid = (0x1b, 0x14, 0x0d)
    bot = (0x12, 0x0d, 0x08)
    for y in range(H * S):
        t = y / (H * S - 1)
        if t < 0.55:
            k = t / 0.55
            c = tuple(int(top[i] + (mid[i] - top[i]) * k) for i in range(3))
        else:
            k = (t - 0.55) / 0.45
            c = tuple(int(mid[i] + (bot[i] - mid[i]) * k) for i in range(3))
        d.line([(0, y), (W * S, y)], fill=c)
    return img, d


def paste_park(img):
    p = '/workspace/wx-minigame/pkg-img/park.jpg'
    if not os.path.exists(p):
        return
    art = Image.open(p).convert('RGB')
    ph = H - PIC_TOP
    box = (W * S, int(ph * S))
    s = max(box[0] / art.width, box[1] / art.height)
    dw, dh = int(art.width * s), int(art.height * s)
    art = art.resize((dw, dh), Image.LANCZOS)
    layer = Image.new('RGB', box, (26, 20, 13))
    layer.paste(art, ((box[0] - dw) // 2, (box[1] - dh) // 2))
    # 顶部渐隐，跟上方暗底接上
    ov = Image.new('RGBA', box, (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    fade = 92 * S
    for i in range(fade):
        a = int(255 * (1 - i / fade))
        od.line([(0, i), (box[0], i)], fill=(26, 19, 12, a))
    od.line([(0, 0), (box[0], 0)], fill=(216, 180, 92, 56))
    layer = Image.alpha_composite(layer.convert('RGBA'), ov).convert('RGB')
    img.paste(layer, (0, int(PIC_TOP * S)))


def draw_nodes(d, nodes):
    for n in nodes:
        x, y, w, h = n['x'], n['y'], n['w'], n['h']
        if n['bg'] or n['borderColor']:
            rr(d, (x, y, x + w, y + h), n['radius'],
               fill=parse_color(n['bg'], None) if n['bg'] else None,
               outline=parse_color(n['borderColor'], None) if n['borderColor'] else None,
               width=n['borderWidth'] or 1)
        txt = n['text']
        if n['t'] in ('text', 'btn') and txt:
            fs = n['fontSize'] or 14
            f = font(fs, n['bold'])
            col = parse_color(n['color'])
            lines = n['lines'] or [txt]
            pad = n['padding'] or 0
            for i, ln in enumerate(lines):
                tw = d.textlength(ln, font=f)
                if n['align'] == 'center':
                    tx = (x + pad) * S + ((w - 2 * pad) * S - tw) / 2
                else:
                    tx = (x + pad) * S
                ty = (y + pad + i * fs * 1.45 + (6 if n['t'] == 'btn' else 0)) * S
                d.text((tx, ty), ln, font=f, fill=col)


def render_law():
    img, d = base_canvas()
    d.rectangle([0, 0, W * S, H * S], fill=(8, 7, 6, 219))
    draw_nodes(d, D['law'])
    out = os.path.join(HERE, 'shot_law.png')
    img.save(out)
    return out


def render_launch():
    img, d = base_canvas()
    paste_park(img)
    d = ImageDraw.Draw(img, 'RGBA')
    draw_nodes(d, D['launch'])
    out = os.path.join(HERE, 'shot_launch.png')
    img.save(out)
    return out


print(render_law())
print(render_launch())
