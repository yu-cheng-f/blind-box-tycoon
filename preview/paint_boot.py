# -*- coding: utf-8 -*-
"""按 layout.json 的引擎坐标出图（近似 Canvas 输出），用来和网页版截图逐屏比对。"""
import json, re, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'layout.json'), encoding='utf-8'))
W, H = int(D['W']), int(D['H'])
S = 2

REG = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
BOLD = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
_fc = {}


def font(size, bold=False):
    k = (int(size * S), bold)
    if k not in _fc:
        _fc[k] = ImageFont.truetype(BOLD if bold else REG, k[0], index=0)
    return _fc[k]


def col(c, default=(226, 221, 210, 255)):
    if not c:
        return default
    if c.strip() == 'transparent':
        return (0, 0, 0, 0)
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


def rrect(d, box, r, fill=None, outline=None, width=1):
    if r:
        d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)
    else:
        d.rectangle(box, fill=fill, outline=outline, width=width)


img = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 255))
# 背景：网页版 .boot 是 radial-gradient(130% 90% at 50% 0%, #2a2218, #1d1811)
for yy in range(H * S):
    t = yy / (H * S)
    r = int(42 - 11 * t); g = int(34 - 10 * t); b = int(24 - 7 * t)
    ImageDraw.Draw(img).line([(0, yy), (W * S, yy)], fill=(r, g, b, 255))

d = ImageDraw.Draw(img, 'RGBA')
over = Image.new('RGBA', img.size, (0, 0, 0, 0))
od = ImageDraw.Draw(over, 'RGBA')

skip = set(['col'])  # 容器自身不画
for n in D.get('boot', []):
    x, y, w, h = n['x'] * S, n['y'] * S, n['w'] * S, n['h'] * S
    if n['bg'] and n['bg'] != 'transparent':
        rrect(od, (x, y, x + w, y + h), n['radius'] * S, fill=col(n['bg']))
    if n['borderColor'] and n['borderWidth']:
        rrect(d, (x, y, x + w, y + h), n['radius'] * S, outline=col(n['borderColor']), width=max(1, int(n['borderWidth'] * S)))
    txt = n['text']
    if not txt:
        continue
    f = font(n['fontSize'] or 14, n['bold'])
    px, py = n['padX'] * S, n['padY'] * S
    lines = n['lines'] or str(txt).split('\n')
    lh = (n['fontSize'] or 14) * 1.45 * S
    for i, ln in enumerate(lines):
        tw = od.textlength(ln, font=f)
        if n['align'] == 'center':
            tx = x + px + (w - px * 2 - tw) / 2
        elif n['align'] == 'right':
            tx = x + px + (w - px * 2 - tw)
        else:
            tx = x + px
        ty = y + py + i * lh
        if n['t'] == 'btn':
            ty = y + (h - len(lines) * lh) / 2 + i * lh
        od.text((tx, ty), ln, font=f, fill=col(n['color']))

img = Image.alpha_composite(img, over).convert('RGB')
out = os.path.join(HERE, (sys.argv[1] if len(sys.argv) > 1 else 'shot_boot.png'))
img.save(out)
print('saved', out, img.size)
