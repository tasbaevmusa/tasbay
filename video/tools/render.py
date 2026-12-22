import json, subprocess, sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SRC = sys.argv[1]; WORDS = sys.argv[2]; OUT = sys.argv[3]
PREVIEW = [float(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else None
FD = '/tmp/claude-0/s/700165452301/scratchpad/fonts/Montserrat-'
W, H, FPS = 720, 1280, 50
SRC_DUR = 93.96
HOLD = 2.0
DUR = SRC_DUR + HOLD

def font(w, s): return ImageFont.truetype(FD + w + '.ttf', s)

segs = json.load(open(WORDS))
FIX = {'прием,': 'приём,', 'приеме.': 'приёме.'}
def words(seg, a, b):
    out = []
    for w in segs[seg]['words'][a:b]:
        t = w['w'].strip(); t = FIX.get(t, t)
        if t.startswith('-') and out:
            out[-1] = (out[-1][0] + ('–' if out[-1][0].isdigit() else '-') + t[1:], out[-1][1], w['e'])
        else:
            out.append((t, w['s'], w['e']))
    return out

# ---------- script ----------
S = lambda seg, a, b: ('s', seg, a, b)
B = lambda seg, a, b, txt: ('b', seg, a, b, txt)
CHUNKS = [
    [S(0, 0, 6)], [S(0, 6, 8), B(0, 8, 9, 'РИСКИ')], [S(0, 9, 14)],
    [S(1, 0, 8)], [B(1, 8, 9, 'ПОДГОТОВИТЬСЯ'), S(1, 9, 11)],
    [S(2, 0, 5)], [S(2, 5, 8), B(2, 8, 9, '40+')],
    [S(3, 0, 5)],
    [S(6, 0, 2)],
    [S(8, 0, 3)], [S(8, 3, 6)], [S(8, 6, 12)],
    [S(9, 0, 2)], [S(9, 2, 3), B(9, 3, 6, '3 ЧАСА НОЧИ')], [S(9, 6, 10)], [S(9, 10, 14)],
    [S(10, 0, 4), B(10, 4, 6, 'КАЧЕЛИ НАСТРОЕНИЯ')],
    [S(11, 0, 4)],
    [S(14, 0, 3), B(14, 3, 5, 'КРАСОК ЖИЗНИ')], [S(14, 5, 9)], [S(14, 9, 12)], [S(14, 12, 13), B(14, 13, 14, 'ПОБЛЕКЛА')],
    [S(15, 0, 4)], [S(15, 4, 8), B(15, 8, 9, 'ИНТЕРЕС'), S(15, 9, 12)],
    [S(16, 0, 2), B(16, 2, 3, 'ПРОБЛЕМЫ'), S(16, 3, 8)], [B(16, 8, 10, 'НА ПРИЁМЕ')],
    [S(17, 0, 3)], [S(17, 3, 7), B(17, 7, 9, 'КАЧЕСТВО ЖИЗНИ'), S(17, 9, 12)],
    [S(18, 0, 2), B(18, 2, 3, 'ЧЕКАП')],
]
LISTS = [
    (16.00, 27.00, [('Нарушение цикла', 16.00), ('Задержки менструации', 20.02),
                    ('2–3 раза в месяц', 21.78), ('Скудные или обильные', 24.78)]),
    (28.76, 36.55, [('Чувство жара', 28.76), ('Приливы', 30.02),
                    ('Ночная потливость', 31.22), ('Ночные пробуждения', 35.38)]),
    (52.80, 65.70, [('Плаксивость', 52.80), ('Агрессивность', 58.42), ('Нервозность', 63.92)]),
]
PILL_T = 92.30

# ---------- styles ----------
F_SMALL = font('SemiBold', 36)
F_ITEM = font('SemiBold', 28)
F_PILL = font('SemiBold', 26); F_PILL_B = font('Black', 26)
PINK = (255, 64, 170)

def shadowed(txt, f, fill=(255, 255, 255)):
    bb = f.getbbox(txt); pad = 14
    w, h = bb[2] - bb[0] + pad * 2, f.size + pad * 2
    m = Image.new('L', (w, h)); ImageDraw.Draw(m).text((pad - bb[0], pad), txt, font=f, fill=255)
    sh = m.filter(ImageFilter.GaussianBlur(5)).point(lambda v: int(v * 0.75))
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    img.paste((20, 0, 12, 255), (0, 2), sh)
    img.alpha_composite(Image.new('RGBA', (w, h), fill + (255,)) if False else Image.composite(Image.new('RGBA', (w, h), fill + (255,)), Image.new('RGBA', (w, h), (0, 0, 0, 0)), m))
    return img, pad

def gradient(w, h, top, bot):
    t = np.linspace(0, 1, h)[:, None, None]
    a = np.array(top)[None, None]; b = np.array(bot)[None, None]
    g = (a * (1 - t) + b * t).repeat(w, 1).astype(np.uint8)
    return Image.fromarray(g, 'RGB')

def big_text(txt, maxw=560):
    size = 92
    while True:
        f = font('Black', size); bb = f.getbbox(txt)
        if bb[2] - bb[0] <= maxw or size <= 40: break
        size -= 2
    pad = 34
    w, h = bb[2] - bb[0] + pad * 2, (bb[3] - bb[1]) + pad * 2
    m = Image.new('L', (w, h)); ImageDraw.Draw(m).text((pad - bb[0], pad - bb[1]), txt, font=f, fill=255)
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    dark = m.filter(ImageFilter.GaussianBlur(8)).point(lambda v: int(v * 0.55))
    img.paste((40, 0, 25, 255), (0, 3), dark)
    glow = m.filter(ImageFilter.GaussianBlur(16)).point(lambda v: min(255, int(v * 1.6)))
    img.alpha_composite(Image.composite(Image.new('RGBA', (w, h), PINK + (255,)), Image.new('RGBA', (w, h), (0, 0, 0, 0)), glow))
    glow2 = m.filter(ImageFilter.GaussianBlur(5))
    img.alpha_composite(Image.composite(Image.new('RGBA', (w, h), (255, 90, 190, 255)), Image.new('RGBA', (w, h), (0, 0, 0, 0)), glow2))
    top = pad; bot = h - pad
    g = Image.new('RGB', (w, h), (255, 200, 235))
    g.paste(gradient(w, bot - top, (255, 214, 240), (238, 40, 150)), (0, top))
    img.alpha_composite(Image.composite(g.convert('RGBA'), Image.new('RGBA', (w, h), (0, 0, 0, 0)), m))
    return img, pad, bb[3] - bb[1]

# ---------- layout chunks ----------
SPACE = F_SMALL.getlength(' ')
# Instagram Reels safe zone (720x1280): keep text within x 40..640, y 150..980
TX = 340  # text centre x, nudged left of the right-hand button column
LINE_H = 46; MAXW = 560; CENTER_Y = 790
chunks = []
for parts in CHUNKS:
    lines = []  # each: ('s', [(img,pad,w,t)]) or ('b', img,pad,hh,t)
    for p in parts:
        ws = words(*p[1:4])
        if p[0] == 's':
            cur = []; curw = 0
            for txt, s, e in ws:
                img, pad = shadowed(txt, F_SMALL); ww = F_SMALL.getlength(txt)
                if cur and curw + SPACE + ww > MAXW:
                    lines.append(('s', cur)); cur = []; curw = 0
                curw += (SPACE if cur else 0) + ww
                cur.append((img, pad, ww, s))
            if cur: lines.append(('s', cur))
        else:
            img, pad, hh = big_text(p[4])
            lines.append(('b', img, pad, hh, ws[0][1]))
    allw = [w for p in parts for w in words(*p[1:4])]
    start = allw[0][1]; lastend = allw[-1][2]
    # heights
    hs = [LINE_H if l[0] == 's' else l[3] + 22 for l in lines]
    y = CENTER_Y - sum(hs) / 2
    items = []
    for l, hh in zip(lines, hs):
        if l[0] == 's':
            tw = sum(x[2] for x in l[1]) + SPACE * (len(l[1]) - 1)
            x = TX - tw / 2
            for img, pad, ww, t in l[1]:
                items.append(('s', img, int(x - pad), int(y + (LINE_H - 36) / 2 - pad - 4), t))
                x += ww + SPACE
        else:
            img, pad = l[1], l[2]
            items.append(('b', img, int(TX - img.width / 2), int(y + hh / 2 - img.height / 2), l[4]))
        y += hh
    chunks.append({'start': start, 'lastend': lastend, 'items': items})
starts = sorted([c['start'] for c in chunks] + [l[0] for l in LISTS] + [PILL_T])
for c in chunks:
    nxt = min([s for s in starts if s > c['start'] + 1e-3] + [DUR])
    c['end'] = min(nxt, c['lastend'] + 1.2)
chunks[-1]['end'] = DUR

# ---------- list items ----------
ICON = 36
def make_icon():
    s = 3; n = ICON * s
    m = Image.new('L', (n, n)); ImageDraw.Draw(m).rounded_rectangle((0, 0, n - 1, n - 1), 9 * s, fill=255)
    g = gradient(n, n, (255, 130, 205), (230, 30, 140)).convert('RGBA'); g.putalpha(m)
    d = ImageDraw.Draw(g); c = n / 2; L = 9 * s; T = 2 * s
    d.rectangle((c - L, c - T, c + L, c + T), fill='white'); d.rectangle((c - T, c - L, c + T, c + L), fill='white')
    return g.resize((ICON, ICON), Image.LANCZOS)
ICON_IMG = make_icon()
PH = 56; RAD = 16
def make_item(txt):
    tw = int(F_ITEM.getlength(txt)); w = max(330, 14 + ICON + 14 + tw + 26)
    s = 2
    mask = Image.new('L', (w * s, PH * s)); ImageDraw.Draw(mask).rounded_rectangle((0, 0, w * s - 1, PH * s - 1), RAD * s, fill=255)
    mask = mask.resize((w, PH), Image.LANCZOS)
    tint = gradient(w, PH, (150, 40, 105), (95, 20, 70)).rotate(0).convert('RGBA')
    fg = Image.new('RGBA', (w, PH), (0, 0, 0, 0))
    bd = Image.new('L', (w * s, PH * s)); ImageDraw.Draw(bd).rounded_rectangle((0, 0, w * s - 1, PH * s - 1), RAD * s, outline=255, width=3)
    bd = bd.resize((w, PH), Image.LANCZOS).point(lambda v: int(v * 0.55))
    fg.paste((255, 160, 215, 255), (0, 0), bd)
    fg.alpha_composite(ICON_IMG, (12, (PH - ICON) // 2))
    ImageDraw.Draw(fg).text((12 + ICON + 14, PH // 2), txt, font=F_ITEM, fill='white', anchor='lm')
    return {'w': w, 'mask': mask, 'tint': tint, 'fg': fg}
lists = []
for t0, t1, its in LISTS:
    lists.append((t0, t1, [(make_item(txt), t) for txt, t in its]))
LX = 46; LY = 680; LSTEP = 66

def pill():
    a = 'медицинский центр '; b = 'DAMED'
    wa = F_PILL.getlength(a); wb = F_PILL_B.getlength(b)
    w = int(wa + wb + 56); h = 58; s = 2
    mask = Image.new('L', (w * s, h * s)); ImageDraw.Draw(mask).rounded_rectangle((0, 0, w * s - 1, h * s - 1), h * s // 2, fill=255)
    mask = mask.resize((w, h), Image.LANCZOS)
    fg = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    bd = Image.new('L', (w * s, h * s)); ImageDraw.Draw(bd).rounded_rectangle((0, 0, w * s - 1, h * s - 1), h * s // 2, outline=255, width=3)
    fg.paste((255, 150, 210, 255), (0, 0), bd.resize((w, h), Image.LANCZOS).point(lambda v: int(v * 0.6)))
    d = ImageDraw.Draw(fg)
    d.text((28, h // 2), a, font=F_PILL, fill='white', anchor='lm')
    d.text((28 + wa, h // 2), b, font=F_PILL_B, fill=(255, 110, 195), anchor='lm')
    return {'w': w, 'h': h, 'mask': mask, 'tint': Image.new('RGBA', (w, h), (70, 12, 45, 255)), 'fg': fg}
PILL = pill(); PILL_Y = 895

# ---------- camera zoom ----------
# 0-10 s: slow push-in. Then every ~7 s the camera smoothly switches between
# a close and a wide framing (snapped to the nearest pause in speech when one
# is within 1 s), with a gentle drift during each hold so it never freezes.
# The source has a lot of headroom, so the frame is always cropped a little
# (wide = Z_START/Z_OUT, close = Z_IN), with the eyes kept on the upper third.
INTRO_END = 10.0; Z_START = 1.22; INTRO_Z = 1.36
Z_IN, Z_OUT, DRIFT, TRANS = 1.40, 1.22, 0.02, 1.1
EYES = (360, 510); EYE_LINE = 0.33
PAUSES = [s['start'] for s in segs]
SWITCHES = []
t = INTRO_END + 7
while t < SRC_DUR - 2:
    near = min(PAUSES, key=lambda p: abs(p - t))
    SWITCHES.append(near if abs(near - t) <= 1.0 else t); t += 7
def ease_io(x): x = max(0, min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10)
def zlevel(t):
    if t <= INTRO_END:
        return Z_START + (INTRO_Z - Z_START) * ease_io(t / INTRO_END)
    # hold levels: intro hold is close (continues from intro), then alternate
    bounds = [INTRO_END] + SWITCHES + [DUR]
    levels = [INTRO_Z] + [(Z_OUT if i % 2 == 0 else Z_IN) for i in range(len(SWITCHES))]
    def at(i, tt):  # level of hold i at time tt incl. slow drift
        a, b = bounds[i], bounds[i + 1]
        return levels[i] + DRIFT * ease_io((tt - a) / max(1e-6, b - a))
    for i in range(len(levels)):
        if bounds[i] <= t < bounds[i + 1] or i == len(levels) - 1:
            if i > 0 and t < bounds[i] + TRANS:
                p = ease_io((t - bounds[i]) / TRANS)
                return at(i - 1, bounds[i]) * (1 - p) + at(i, t) * p
            return at(i, t)
def zoom(frame, t):
    z = zlevel(t)
    w, h = W / z, H / z
    x0 = min(max(EYES[0] - w / 2, 0), W - w); y0 = min(max(EYES[1] - h * EYE_LINE, 0), H - h)
    im = frame.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + w, y0 + h))
    return im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=45, threshold=2))

# ---------- light retouch / grade (applied to the source frame, under the text) ----------
import cv2
_yy, _xx = np.mgrid[0:H, 0:W].astype(np.float32)
FACE_ELLIPSE = np.exp(-(((_xx - 360) / 210) ** 2 + ((_yy - 505) / 250) ** 2) ** 2)[..., None]
RX0, RX1, RY0, RY1 = 120, 600, 230, 800
def grade(frame):
    a = np.asarray(frame)
    # skin-tone mask inside the face area: follows the face, leaves hair/background alone
    ycc = cv2.cvtColor(a, cv2.COLOR_RGB2YCrCb)
    cr = ycc[..., 1].astype(np.float32); cb = ycc[..., 2].astype(np.float32)
    skin = np.clip((cr - 132) / 8, 0, 1) * np.clip((180 - cr) / 8, 0, 1) * np.clip((cb - 80) / 8, 0, 1) * np.clip((135 - cb) / 8, 0, 1)
    skin = cv2.GaussianBlur(skin, (0, 0), 9)[..., None] * FACE_ELLIPSE
    f = a.astype(np.float32) / 255
    # gentle skin smoothing (edge-preserving) in the face region only
    sub = a[RY0:RY1, RX0:RX1]
    sm = cv2.bilateralFilter(sub, 0, 22, 5).astype(np.float32) / 255
    m = skin[RY0:RY1, RX0:RX1] * 0.35
    f[RY0:RY1, RX0:RX1] = f[RY0:RY1, RX0:RX1] * (1 - m) + sm * m
    # brighten the face a little (lift toward white, keeps highlights from clipping)
    f = f + skin * 0.085 * (1 - f) * (0.6 + 0.4 * f)
    # global: slight lift, soft contrast, a touch of warmth
    f = f ** 0.975
    f = f * 0.88 + (0.5 - 0.5 * np.cos(np.pi * np.clip(f, 0, 1))) * 0.12
    f[..., 0] *= 1.015; f[..., 2] *= 0.985
    return Image.fromarray((np.clip(f, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGB')

# ---------- animation ----------
def ease_out(x): x = max(0, min(1, x)); return 1 - (1 - x) ** 3
def back(x):
    x = max(0, min(1, x)); c1 = 1.7; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2

def put_alpha(img, a):
    if a >= 0.999: return img
    im = img.copy(); al = im.getchannel('A').point(lambda v: int(v * a)); im.putalpha(al); return im

def glass(frame, x, y, el, a):
    w, h = el['fg'].size
    x, y = int(x), int(y)
    box = (max(0, x), max(0, y), min(W, x + w), min(H, y + h))
    if box[2] <= box[0]: return
    crop = frame.crop((x - 20, y - 20, x + w + 20, y + h + 20)).filter(ImageFilter.GaussianBlur(14)).crop((20, 20, 20 + w, 20 + h)).convert('RGBA')
    crop = Image.blend(crop, el['tint'], 0.72)
    crop.alpha_composite(el['fg'])
    m = el['mask'].point(lambda v: int(v * a))
    frame.paste(crop.convert('RGB'), (x, y), m)

def draw(frame, t):
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for c in chunks:
        if not (c['start'] - 0.1 <= t < c['end'] + 0.15): continue
        out = 1 - ease_out((t - c['end']) / 0.15) if t >= c['end'] else 1
        for kind, img, x, y, tw in c['items']:
            ts = tw - 0.05
            if t < ts: continue
            if kind == 's':
                p = ease_out((t - ts) / 0.18)
                im = put_alpha(img, p * out); ov.alpha_composite(im, (x, int(y + 10 * (1 - p))))
            else:
                p = (t - ts) / 0.3; sc = 1.35 - 0.35 * back(p); a = ease_out(p * 1.6) * out
                if abs(sc - 1) > 0.005:
                    im = img.resize((max(1, int(img.width * sc)), max(1, int(img.height * sc))), Image.BILINEAR)
                else: im = img
                im = put_alpha(im, a)
                ov.alpha_composite(im, (int(x + img.width / 2 - im.width / 2), int(y + img.height / 2 - im.height / 2)))
    frame = zoom(grade(frame), t)
    for t0, t1, its in lists:
        if not (t0 - 0.1 <= t < t1 + 0.3): continue
        out = 1 - ease_out((t - t1) / 0.3) if t >= t1 else 1
        for i, (el, ti) in enumerate(its):
            ts = ti - 0.08
            if t < ts: continue
            p = ease_out((t - ts) / 0.35)
            x = LX - 50 * (1 - p) - 30 * (1 - out)
            glass(frame, x, LY + i * LSTEP, el, p * out)
    if t >= PILL_T - 0.05:
        p = ease_out((t - PILL_T) / 0.4)
        glass(frame, TX - PILL['w'] / 2, PILL_Y + 20 * (1 - p), PILL, p)
    frame = frame.convert('RGBA'); frame.alpha_composite(ov)
    return frame.convert('RGB')

# ---------- pipeline ----------
if PREVIEW:
    for t in PREVIEW:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(min(t, SRC_DUR - 0.05)), '-i', SRC, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        fr = Image.frombytes('RGB', (W, H), raw[:W * H * 3])
        draw(fr, t).save(f'{OUT}_{t:05.2f}.jpg', quality=90)
    sys.exit()

dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', SRC, '-vf', f'fps={FPS},tpad=stop_mode=clone:stop_duration={HOLD}',
                        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-i', SRC, '-map', '0:v', '-map', '1:a', '-af', 'apad', '-t', f'{DUR:.2f}',
                        '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-tune', 'film', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
                        '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
n = 0; FS = W * H * 3
while True:
    raw = dec.stdout.read(FS)
    if len(raw) < FS: break
    fr = Image.frombytes('RGB', (W, H), raw)
    enc.stdin.write(draw(fr, n / FPS).tobytes()); n += 1
    if n % 500 == 0: print(n, flush=True)
enc.stdin.close(); enc.wait(); print('done', n)
