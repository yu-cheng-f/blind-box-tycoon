# -*- coding: utf-8 -*-
"""按 layout_launch.json 出图：整屏虚化底图 + 压暗 + 表单，近似 Canvas 实际输出。"""
import json, re, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'layout_launch.json'), encoding='utf-8'))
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
    return default


def rrect(d, box, r, fill=None, outline=None, width=1):
    if r:
        d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)
    else:
        d.rectangle(box, fill=fill, outline=outline, width=width)


img = Image.new('RGBA', (W * S, H * S), (23, 16, 9, 255))

# 底图：cover 铺满（和 game.js drawLaunchBg 同口径）
bg = Image.open('/workspace/wx-minigame/pkg-img/parkbg.jpg').convert('RGB')
sc = max(img.width / bg.width, img.height / bg.height)
bg = bg.resize((int(bg.width * sc), int(bg.height * sc)), Image.LANCZOS)
img.paste(bg, ((img.width - bg.width) // 2, (img.height - bg.height) // 2))

# 两层压暗：全局一档 + 上/中/下渐变
scrim = Image.new('RGBA', img.size, (18, 12, 7, 148))
img = Image.alpha_composite(img, scrim)
grad = Image.new('RGBA', (1, img.height))
gd = ImageDraw.Draw(grad)
stops = [(0.0, 158), (0.42, 31), (1.0, 189)]
for y in range(img.height):
    t = y / max(1, img.height - 1)
    a = stops[0][1]
    for i in range(len(stops) - 1):
        t0, a0 = stops[i]
        t1, a1 = stops[i + 1]
        if t0 <= t <= t1:
            k = (t - t0) / (t1 - t0) if t1 > t0 else 0
            a = a0 + (a1 - a0) * k
            break
    gd.line([(0, y), (0, y)], fill=(12, 9, 6, int(a)))
img = Image.alpha_composite(img, grad.resize(img.size))

d = ImageDraw.Draw(img, 'RGBA')
over = Image.new('RGBA', img.size, (0, 0, 0, 0))
od = ImageDraw.Draw(over, 'RGBA')

for n in D['nodes']:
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
out = os.path.join(HERE, (sys.argv[1] if len(sys.argv) > 1 else 'shot_login.png'))
img.save(out)
print('saved', out, img.size)
