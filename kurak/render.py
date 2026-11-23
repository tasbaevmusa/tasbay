# Құрақ көрпе — 30s Reels (1080x1920, 30fps), procedural paper-cut motion graphics.
import math, random, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from multiprocessing import Pool

W, H, FPS, DUR = 1080, 1920, 30, 30.0
S = 2  # supersampling
NF = int(FPS * DUR)

CREAM = (243, 233, 215); CREAM2 = (232, 216, 188); BROWN = (107, 66, 38)
DARK = (58, 36, 22); GOLD = (201, 162, 39); TERRA = (196, 98, 58); SKY = (95, 168, 200)
SKY_D = (52, 112, 142); SKIN = (214, 160, 120); WHITE = (250, 245, 236)
PAL_OLD = [BROWN, TERRA, GOLD, (150, 52, 40), CREAM2, SKY_D, (122, 88, 52)]
PAL_NEW = [CREAM, SKY, GOLD, TERRA, WHITE, (233, 200, 150)]

SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
SERIF_B = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SANS_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
_fc = {}
def font(p, s):
    k = (p, s)
    if k not in _fc: _fc[k] = ImageFont.truetype(p, s)
    return _fc[k]

# ---------- voiceover timing (estimated from text length over ~29.3 s) ----------
LINES = [
    "Құрақ көрпенің тарихын білесіз бе?",
    "Құрақ көрпе — қазақ халқының ғасырлар бойы жалғасып келе жатқан қолөнерінің бірі.",
    "Ертеде аналарымыз түрлі матаның қиықтарын біріктіріп, ерекше өрнекті көрпелер тіккен.",
    "Әрбір құрақтың өз үйлесімі, әр өрнектің өзіндік мәні бар.",
    "Құрақ құрау — тек тігін өнері емес, ол ұқыптылықтың, шеберліктің және берекенің белгісі.",
    "Бүгінде осы асыл дәстүр заманауи үлгіде қайта жаңғырып келеді.",
    "Құрақ көрпе — өткеннен жеткен мұра, болашаққа жалғасар өнер!",
]
def _timings(start=0.3, end=29.5, gap=0.35):
    lens = [len(l) + 12 for l in LINES]
    tot = end - start - gap * (len(LINES) - 1)
    t, out = start, []
    for L in lens:
        d = tot * L / sum(lens); out.append((t, t + d)); t += d + gap
    return out
TIMES = _timings()

# ---------- helpers ----------
def clamp(x, a=0, b=1): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def eout(x): x = clamp(x); return 1 - (1 - x) ** 3
def eback(x):
    x = clamp(x); c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def lerp(a, b, t): return a + (b - a) * t
def mix(c1, c2, t): return tuple(int(lerp(a, b, t)) for a, b in zip(c1, c2))
def prog(t, a, b): return clamp((t - a) / (b - a))

class Cam:
    def __init__(s, z=1.0, ox=0.0, oy=0.0, rot=0.0, cx=W / 2, cy=H / 2):
        s.z, s.ox, s.oy, s.r, s.cx, s.cy = z, ox, oy, math.radians(rot), cx, cy
    def __call__(s, x, y):
        x, y = x - s.cx, y - s.cy
        c, n = math.cos(s.r), math.sin(s.r)
        x, y = x * c - y * n, x * n + y * c
        return ((x * s.z + s.cx + s.ox) * S, (y * s.z + s.cy + s.oy) * S)

class Canvas:
    def __init__(s, bg):
        s.img = bg.copy()
        s.sh = Image.new("L", (W * S // 4, H * S // 4), 0)  # shadow mask, low-res
        s.shd = ImageDraw.Draw(s.sh)
        s.layer = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
        s.d = ImageDraw.Draw(s.layer)
    def poly(s, cam, pts, fill, shadow=1.0, outline=None, ow=0):
        P = [cam(x, y) for x, y in pts]
        if shadow > 0:
            off = 9 * cam.z * S
            s.shd.polygon([((x + off * .5) / 4, (y + off) / 4) for x, y in P], fill=int(150 * shadow))
        s.d.polygon(P, fill=fill)
        if outline: s.d.line(P + [P[0]], fill=outline, width=max(1, int(ow * S * cam.z)))
    def line(s, cam, pts, fill, w, shadow=0.0):
        P = [cam(x, y) for x, y in pts]
        if shadow:
            s.shd.line([(x / 4 + 1.5, y / 4 + 3) for x, y in P], fill=int(120 * shadow), width=max(1, int(w * S * cam.z / 4)))
        s.d.line(P, fill=fill, width=max(1, int(w * S * cam.z)), joint="curve")
    def ellipse(s, cam, cx, cy, rx, ry, fill, shadow=1.0):
        pts = [(cx + rx * math.cos(a), cy + ry * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 48)]
        s.poly(cam, pts, fill, shadow)
    def finish(s):
        sh = s.sh.filter(ImageFilter.GaussianBlur(5)).resize((W * S, H * S), Image.BILINEAR)
        dark = Image.new("RGBA", (W * S, H * S), (40, 22, 10, 255)); dark.putalpha(sh.point(lambda v: v * 0.55))
        im = s.img.convert("RGBA"); im.alpha_composite(dark); im.alpha_composite(s.layer)
        return im.resize((W, H), Image.LANCZOS)

rng0 = np.random.default_rng(7)
def make_bg(c1, c2):
    y = np.linspace(0, 1, H * S // 2)[:, None, None]
    g = np.array(c1)[None, None] * (1 - y) + np.array(c2)[None, None] * y
    g = np.repeat(g, W * S // 2, axis=1)
    g += rng0.normal(0, 4, g.shape[:2])[..., None]  # paper grain
    return Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)).resize((W * S, H * S), Image.BILINEAR)

_yy, _xx = np.mgrid[0:H, 0:W]
VIG = np.clip(1 - 0.55 * (((_xx - W / 2) / (W * .75)) ** 2 + ((_yy - H / 2) / (H * .72)) ** 2), 0.55, 1)[..., None]
GRAIN = [rng0.normal(0, 5, (H, W, 1)).astype(np.float32) for _ in range(4)]

# ---------- quilt patch geometry ----------
def cell_polys(kind, c, cols):
    h = c / 2; a, b, k, d = cols
    if kind == 0:   # half-square triangle
        return [([(-h, -h), (h, -h), (h, h), (-h, h)], a), ([(-h, -h), (h, h), (-h, h)], b)]
    if kind == 1:   # diamond in square
        return [([(-h, -h), (h, -h), (h, h), (-h, h)], a), ([(0, -h), (h, 0), (0, h), (-h, 0)], b),
                ([(0, -h * .45), (h * .45, 0), (0, h * .45), (-h * .45, 0)], k)]
    if kind == 2:   # hourglass (4 triangles)
        return [([(-h, -h), (h, -h), (0, 0)], a), ([(h, -h), (h, h), (0, 0)], b),
                ([(h, h), (-h, h), (0, 0)], a), ([(-h, h), (-h, -h), (0, 0)], b)]
    if kind == 3:   # "flying geese" + stripe
        return [([(-h, -h), (h, -h), (h, h), (-h, h)], a), ([(-h, h), (0, -h), (h, h)], b),
                ([(-h * .5, h), (0, 0), (h * .5, h)], k)]
    return [([(-h, -h), (h, -h), (h, h), (-h, h)], a), ([(-h * .62, -h * .62), (h * .62, -h * .62), (h * .62, h * .62), (-h * .62, h * .62)], b),
            ([(0, -h * .62), (h * .62, 0), (0, h * .62), (-h * .62, 0)], k)]

def make_quilt(cols, rows, pal, seed):
    r = random.Random(seed); cells = []
    for j in range(rows):
        for i in range(cols):
            sym = (min(i, cols - 1 - i) + min(j, rows - 1 - j))  # symmetric layout like real құрақ
            rr = random.Random(seed * 100 + sym)
            kind = rr.randint(0, 4); cc = rr.sample(pal, 4)
            rot = 90 * ((i >= cols / 2) + 2 * (j >= rows / 2)) if kind in (0, 3) else 0
            cells.append(dict(i=i, j=j, kind=kind, cols=cc, rot=rot, rnd=r.random(), rnd2=r.random()))
    return cells

def rot_pts(pts, ang, s=1.0, sx=1.0):
    c, n = math.cos(ang), math.sin(ang)
    return [((x * c - y * n) * s * sx, (x * n + y * c) * s) for x, y in pts]

def draw_cell(cv, cam, cell, cx, cy, c, ang=0.0, sc=1.0, sx=1.0, shadow=1.0, cols=None):
    polys = cell_polys(cell["kind"], c, cols or cell["cols"])
    a0 = math.radians(cell["rot"]) + ang
    for k, (pts, col) in enumerate(polys):
        p = [(cx + x, cy + y) for x, y in rot_pts(pts, a0, sc, sx)]
        cv.poly(cam, p, col, shadow if k == 0 else 0.0)

def stitches(cv, cam, x0, y0, x1, y1, col, phase=0.0, dash=14, gap=10, w=3, frac=1.0):
    L = math.hypot(x1 - x0, y1 - y0) * frac; ux, uy = (x1 - x0) / max(1e-6, math.hypot(x1 - x0, y1 - y0)), (y1 - y0) / max(1e-6, math.hypot(x1 - x0, y1 - y0))
    p = -((phase) % (dash + gap))
    while p < L:
        a, b = max(0, p), min(L, p + dash)
        if b > a: cv.line(cam, [(x0 + ux * a, y0 + uy * a), (x0 + ux * b, y0 + uy * b)], col, w)
        p += dash + gap

def koshkar(cv, cam, cx, cy, s, col, frac=1.0, w=7, flip=1):
    """қошқар мүйіз — mirrored ram-horn spirals"""
    for sd in (-1, 1):
        r0 = s * .45; ccx = cx + sd * r0; a0 = math.pi if sd > 0 else 0.0
        pts = [(cx, cy + flip * s * .45)]
        for th in np.linspace(0, 4.4, 60):
            r = r0 * math.exp(-0.33 * th); ang = a0 + sd * flip * th
            pts.append((ccx + r * math.cos(ang), cy + r * math.sin(ang)))
        n = max(2, int(len(pts) * frac)); cv.line(cam, pts[:n], col, w, shadow=0.6)

def ornament_band(cv, cam, y, col, frac, t, flip=1):
    for k in range(5):
        x = 108 + k * 216
        koshkar(cv, cam, x, y, 70, col, clamp(frac * 1.6 - k * 0.12), w=6, flip=flip)
    cv.line(cam, [(40, y + flip * 50), (40 + (W - 80) * eout(frac), y + flip * 50)], col, 4)

# ---------- text ----------
def wrap(text, f, maxw, d):
    words, lines, cur = text.split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = wd
    lines.append(cur); return lines

def draw_text_block(im, text, cy, f, col, alpha, dy=0, maxw=900, spacing=1.25, shadow=True, track=0):
    lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    lines = wrap(text, f, maxw, d); lh = f.size * spacing
    y0 = cy - lh * len(lines) / 2 + dy
    for i, ln in enumerate(lines):
        tw = d.textlength(ln, font=f); x = (W - tw) / 2; y = y0 + i * lh
        if shadow: d.text((x + 2, y + 3), ln, font=f, fill=(30, 15, 5, int(110 * alpha)))
        d.text((x, y), ln, font=f, fill=col + (int(255 * alpha),))
    im.alpha_composite(lay)

def subtitle(im, t):
    for i, (a, b) in enumerate(TIMES):
        if a - 0.25 <= t <= b + 0.25:
            al = ease(prog(t, a - 0.25, a + 0.15)) * (1 - ease(prog(t, b, b + 0.25)))
            if al <= 0: continue
            f = font(SANS_B, 44)
            d = ImageDraw.Draw(im); lines = wrap(LINES[i], f, 880, d); lh = 58
            hgt = lh * len(lines) + 44; cy = 1470 + (1 - eout(prog(t, a - .25, a + .3))) * 30
            box = Image.new("RGBA", im.size, (0, 0, 0, 0)); bd = ImageDraw.Draw(box)
            bd.rounded_rectangle((70, cy - hgt / 2, W - 70, cy + hgt / 2), 26, fill=(42, 24, 12, int(170 * al)))
            bd.rectangle((70 + 30, cy + hgt / 2 - 6, 70 + 30 + (W - 200) * clamp((t - a) / (b - a)), cy + hgt / 2 - 3), fill=GOLD + (int(230 * al),))
            im.alpha_composite(box)
            draw_text_block(im, LINES[i], cy - 4, f, WHITE, al, maxw=880, spacing=58 / 44, shadow=False)

def kicker(im, text, y, t, a, b, size=34, col=GOLD):
    al = ease(prog(t, a, a + .5)) * (1 - ease(prog(t, b - .4, b)))
    if al <= 0: return
    lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay); f = font(SANS_B, size)
    spaced = "  ".join(text) if len(text) < 14 else text
    tw = d.textlength(spaced, font=f); x = (W - tw) / 2
    d.text((x, y), spaced, font=f, fill=col + (int(255 * al),))
    lw = (tw / 2 + 60) * eout(prog(t, a, a + .8))
    d.line((W / 2 - lw, y + size + 18, W / 2 + lw, y + size + 18), fill=col + (int(200 * al),), width=3)
    im.alpha_composite(lay)

# ---------- scenes ----------
BG_CREAM = make_bg((246, 238, 222), (230, 212, 182))
BG_DUSK = make_bg((92, 54, 32), (186, 110, 66))
BG_DEEP = make_bg((40, 26, 18), (86, 52, 30))
BG_SKY = make_bg((236, 230, 216), (198, 222, 228))

Q1 = make_quilt(6, 8, [BROWN, TERRA, GOLD, CREAM2, SKY_D, (150, 52, 40)], 3)
def scene1(t):  # 0–4: patches fly in and assemble; title
    cv = Canvas(BG_CREAM); z = 1.08 - 0.08 * ease(t / 4)
    cam = Cam(z, 0, 0, -2 + 2 * ease(t / 4)); c = 140; ox, oy = W / 2 - 3 * c + c / 2, 1000 - 4 * c + c / 2
    # quilt base
    k = ease(prog(t, 1.6, 2.6))
    if k > 0:
        m = 26; cv.poly(cam, [(ox - c / 2 - m, oy - c / 2 - m), (ox + 5.5 * c + m, oy - c / 2 - m), (ox + 5.5 * c + m, oy + 7.5 * c + m), (ox - c / 2 - m, oy + 7.5 * c + m)], mix(CREAM, DARK, .9 * k) if k < 1 else DARK, 1.0 * k)
    for cell in sorted(Q1, key=lambda e: e["rnd"]):
        st = cell["rnd"] * 1.5; p = eout(prog(t, st, st + 1.0))
        tx, ty = ox + cell["i"] * c, oy + cell["j"] * c
        a = cell["rnd2"] * 2 * math.pi
        sx, sy = W / 2 + math.cos(a) * 1500, 1000 + math.sin(a) * 1600
        x, y = lerp(sx, tx, p), lerp(sy, ty, p) - math.sin(p * math.pi) * 160
        draw_cell(cv, cam, cell, x, y, c, ang=(1 - p) * (cell["rnd2"] - .5) * 7, sc=lerp(.6, 1, p), shadow=lerp(2.2, .8, p))
    if t > 2.2:
        f = prog(t, 2.2, 3.4); ph = t * 40
        L, R, T, B = ox - c / 2 - 12, ox + 5.5 * c + 12, oy - c / 2 - 12, oy + 7.5 * c + 12
        for (x0, y0, x1, y1) in [(L, T, R, T), (R, T, R, B), (R, B, L, B), (L, B, L, T)]:
            stitches(cv, cam, x0, y0, x1, y1, GOLD, ph, frac=eout(f))
    im = cv.finish()
    a = ease(prog(t, 2.0, 2.8))
    if a > 0:
        draw_text_block(im, "ҚҰРАҚ КӨРПЕ", 250 + (1 - eout(prog(t, 2.0, 3.0))) * 40, font(SERIF_B, 100), DARK, a, maxw=1040)
        kicker(im, "ТАРИХЫ  ·  МӘНІ  ·  МҰРАСЫ", 330, t, 2.5, 99, 30, TERRA)
    return im

Q2 = make_quilt(5, 3, PAL_OLD, 11)
DUST = [(random.Random(i).random(), random.Random(i * 7 + 1).random(), random.Random(i * 3 + 2).random()) for i in range(40)]
def scene2(t):  # 4–11: inside the yurt, grandmother sewing
    lt = t - 4; cv = Canvas(BG_DUSK)
    z = 1.0 + 0.14 * ease(lt / 7); cam = Cam(z, 0, -60 * ease(lt / 7), 0, W / 2, 1150)
    far = Cam(1 + 0.05 * ease(lt / 7), 20 * math.sin(lt * .3), 0, 0, W / 2, 900)
    # roof poles (уық) radiating from шаңырақ
    sx, sy = W / 2, -120
    for k in range(-9, 10):
        ang = math.radians(90 + k * 9.5); ex, ey = sx + math.cos(ang) * 1300, sy + math.sin(ang) * 900
        cv.line(far, [(sx, sy), (ex, ey)], (150, 88, 46), 14, shadow=.5)
    cv.ellipse(far, sx, sy, 230, 150, (120, 70, 36)); cv.ellipse(far, sx, sy, 190, 115, (255, 214, 150), 0)
    for k in range(4):
        cv.line(far, [(sx - 190 + k * 127, sy - 80), (sx - 190 + k * 127, sy + 115)], (120, 70, 36), 10)
    # light beam
    beam = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0)); bd = ImageDraw.Draw(beam)
    P = [far(sx - 180, sy + 60), far(sx + 180, sy + 60), far(sx + 420, 1700), far(sx - 300, 1700)]
    bd.polygon(P, fill=(255, 220, 160, 38 + int(10 * math.sin(lt * 1.3))))
    cv.layer.alpha_composite(beam.filter(ImageFilter.GaussianBlur(30)))
    # кереге lattice wall
    ky = 820
    cv.poly(far, [(-200, ky), (W + 200, ky), (W + 200, 1500), (-200, 1500)], (130, 74, 40), .6)
    for k in range(-10, 30):
        x = -200 + k * 70
        cv.line(far, [(x, ky), (x + 340, 1500)], (196, 140, 80), 7); cv.line(far, [(x + 340, ky), (x, 1500)], (176, 120, 66), 7)
    # floor + carpet (сырмақ)
    cv.poly(cam, [(-300, 1420), (W + 300, 1420), (W + 300, 2200), (-300, 2200)], (90, 44, 26), 0)
    cv.poly(cam, [(60, 1480), (W - 60, 1480), (W + 80, 2100), (-80, 2100)], (150, 52, 40), .8)
    for k in range(4): koshkar(cv, cam, 200 + k * 230, 1640, 60, GOLD, 1, 5)
    # grandmother (paper-cut)
    gx, gy = W / 2 + 60, 1050; br = math.sin(lt * 1.6) * 3
    cv.poly(cam, [(gx - 210, 1480), (gx - 150, gy + 120), (gx + 150, gy + 120), (gx + 230, 1480)], (70, 40, 34), 1)   # чапан
    cv.poly(cam, [(gx - 40, gy + 120), (gx + 40, gy + 120), (gx + 20, 1400), (gx - 20, 1400)], GOLD, 0)              # trim
    cv.poly(cam, [(gx - 120, gy + br - 40), (gx + 120, gy + br - 40), (gx + 150, gy + 210), (gx - 150, gy + 210)], WHITE, .8)  # кимешек
    cv.ellipse(cam, gx, gy - 70 + br, 72, 88, WHITE)
    cv.ellipse(cam, gx, gy - 58 + br, 52, 64, SKIN, 0)
    cv.poly(cam, [(gx - 70, gy - 120 + br), (gx + 70, gy - 120 + br), (gx + 64, gy - 150 + br), (gx - 64, gy - 150 + br)], (150, 52, 40), 0)  # band
    for e in (-1, 1): cv.line(cam, [(gx + e * 22, gy - 62 + br), (gx + e * 10, gy - 58 + br)], DARK, 3)
    cv.line(cam, [(gx - 12, gy - 28 + br), (gx + 12, gy - 28 + br)], (150, 80, 60), 3)
    # quilt on lap — patches appear one by one
    qc = 92; qx, qy = gx - 2 * qc - 60, 1310
    cv.poly(cam, [(qx - 56, qy - 56), (qx + 4.5 * qc + 10, qy - 56), (qx + 4.5 * qc + 30, qy + 2.5 * qc + 40), (qx - 76, qy + 2.5 * qc + 40)], DARK, 1)
    n = int(len(Q2) * clamp(lt / 6.2)) + 1
    for idx, cell in enumerate(Q2[:n]):
        p = eback(prog(lt, idx * 6.2 / len(Q2), idx * 6.2 / len(Q2) + .5))
        draw_cell(cv, cam, cell, qx + cell["i"] * qc, qy + cell["j"] * qc, qc, sc=p, shadow=.4)
    # hand + needle + thread
    hp = lt * 2.2; hx, hy = qx + 4.6 * qc + 30 * math.sin(hp), qy + 40 - 70 * abs(math.sin(hp))
    cv.line(cam, [(gx + 150, gy + 200), (hx + 10, hy + 30)], (70, 40, 34), 46)
    cv.ellipse(cam, hx, hy, 30, 26, SKIN)
    cv.line(cam, [(hx - 6, hy - 20), (hx + 30, hy - 90)], (230, 230, 230), 3)
    cv.line(cam, [(hx + 30, hy - 90), (hx + 70, hy - 60), (qx + 4 * qc, qy + 10)], GOLD, 2)
    im = cv.finish()
    # dust in beam
    d = ImageDraw.Draw(im)
    for a, b, c in DUST:
        x = W / 2 - 200 + a * 450 + math.sin(lt * .5 + c * 6) * 30; y = (b * 1400 + lt * 25 * (0.5 + c)) % 1400 + 100
        r = 1.5 + c * 3; d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 230, 180, int(90 + 80 * c)))
    kicker(im, "ҒАСЫРЛАР ДӘСТҮРІ", 240, lt, 0.4, 7.2, 34, (255, 214, 150))
    return im

Q3 = make_quilt(8, 12, [TERRA, GOLD, CREAM, SKY, BROWN, DARK], 21)
def scene3(t):  # 11–19: macro on triangles, rhombs, stitches
    lt = t - 11; cv = Canvas(BG_DEEP); c = 260
    z = 1.25 + 0.35 * ease(lt / 8); cam = Cam(z, -120 * math.sin(lt * .25), 260 - 300 * ease(lt / 8), -6 + 12 * ease(lt / 8))
    ox, oy = W / 2 - 3.5 * c, H / 2 - 5.5 * c
    for cell in Q3:
        x, y = ox + cell["i"] * c, oy + cell["j"] * c
        wob = math.sin(lt * 1.2 + cell["rnd"] * 6) * 0.03
        draw_cell(cv, cam, cell, x, y, c * .97, ang=wob, shadow=1.2)
    ph = lt * 60
    for i in range(9):
        x = ox - c / 2 + i * c; stitches(cv, cam, x, oy - c / 2, x, oy + 11.5 * c, WHITE, ph + i * 7, 18, 12, 3, eout(prog(lt, .2 + i * .1, 3 + i * .1)))
    for j in range(13):
        y = oy - c / 2 + j * c; stitches(cv, cam, ox - c / 2, y, ox + 7.5 * c, y, WHITE, ph + j * 5, 18, 12, 3, eout(prog(lt, .5 + j * .08, 3.5 + j * .08)))
    # needle travelling along a seam
    nx = ox - c / 2 + ((lt * 220) % (8 * c)); ny = oy - c / 2 + 6 * c
    cv.line(cam, [(nx - 90, ny - 6), (nx + 40, ny + 2)], (235, 235, 240), 6, shadow=1)
    cv.line(cam, [(nx - 90, ny - 6), (nx - 300, ny + 30), (nx - 600, ny)], GOLD, 3)
    im = cv.finish()
    tags = [("ҮШБҰРЫШ", 6.0 / 8 * 0 + .5, 3.3), ("РОМБ", 3.0, 5.6), ("ТІГІС", 5.3, 7.9)]
    for txt, a, b in tags:
        al = ease(prog(lt, a, a + .5)) * (1 - ease(prog(lt, b - .4, b)))
        if al > 0:
            lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
            f = font(SERIF_B, 92); tw = d.textlength(txt, font=f); x = (W - tw) / 2; y = 230 + (1 - eout(prog(lt, a, a + .6))) * 50
            d.rounded_rectangle((x - 44, y - 20, x + tw + 44, y + 120), 18, fill=(243, 233, 215, int(225 * al)))
            d.text((x, y), txt, font=f, fill=DARK + (int(255 * al),))
            im.alpha_composite(lay)
    # values words synced with sentence 5
    a5, b5 = TIMES[4]
    for k, wd in enumerate(["ҰҚЫПТЫЛЫҚ", "ШЕБЕРЛІК", "БЕРЕКЕ"]):
        st = a5 + 0.4 + k * (b5 - a5) / 3.4
        if t >= st - .1 and t < 19.3:
            al = ease(prog(t, st, st + .4))
            draw_text_block(im, wd, 560 + k * 110, font(SERIF_B, 76), (255, 214, 150), al, dy=(1 - eout(prog(t, st, st + .6))) * 30)
    return im

Q4 = make_quilt(6, 9, PAL_OLD, 33)
Q4n = make_quilt(6, 9, PAL_NEW, 34)
def scene4(t):  # 19–26: traditional → modern
    lt = t - 19; k = ease(prog(lt, 1.0, 5.5))
    bg = Image.blend(BG_DUSK, BG_SKY, k) if 0 < k < 1 else (BG_DUSK if k == 0 else BG_SKY)
    cv = Canvas(bg); c = 136; cam = Cam(1.02 - .06 * ease(lt / 7), 0, 0, 3 - 6 * ease(lt / 7))
    ox, oy = W / 2 - 2.5 * c, 980 - 4 * c
    # modern bench/bed silhouette
    b = ease(prog(lt, 3.5, 5.5))
    if b > 0:
        cv.poly(cam, [(80, 1580), (W - 80, 1580), (W - 80, 1660), (80, 1660)], mix(CREAM2, (176, 140, 104), b), b)
        for x in (130, W - 160): cv.poly(cam, [(x, 1660), (x + 30, 1660), (x + 30, 1760), (x, 1760)], (110, 80, 56), b)
    m = 20; cv.poly(cam, [(ox - c / 2 - m, oy - c / 2 - m), (ox + 5.5 * c + m, oy - c / 2 - m), (ox + 5.5 * c + m, oy + 8.5 * c + m), (ox - c / 2 - m, oy + 8.5 * c + m)], mix(DARK, WHITE, k), 1)
    for co, cn in zip(Q4, Q4n):
        st = 1.0 + (co["i"] + co["j"]) * 0.28; p = prog(lt, st, st + .7)
        x, y = ox + co["i"] * c, oy + co["j"] * c
        sx = abs(math.cos(p * math.pi)); cell = co if p < .5 else cn
        draw_cell(cv, cam, cell, x, y, c * (1 + .15 * math.sin(p * math.pi)), sx=max(.02, sx), shadow=.6 + .6 * math.sin(p * math.pi))
    if lt > 5:
        L, R, T, B = ox - c / 2 - 8, ox + 5.5 * c + 8, oy - c / 2 - 8, oy + 8.5 * c + 8
        for (x0, y0, x1, y1) in [(L, T, R, T), (R, T, R, B), (R, B, L, B), (L, B, L, T)]:
            stitches(cv, cam, x0, y0, x1, y1, GOLD, lt * 40, frac=eout(prog(lt, 5, 6.2)))
    im = cv.finish()
    tcol = mix((255, 214, 150), DARK, k)
    draw_text_block(im, "ДӘСТҮР", 230, font(SERIF_B, 84), tcol, ease(prog(lt, .2, .8)) * (1 - ease(prog(lt, 2.6, 3.2))))
    draw_text_block(im, "ЗАМАНАУИ ҮЛГІ", 230, font(SERIF_B, 84), tcol, ease(prog(lt, 3.3, 4.0)), dy=(1 - eout(prog(lt, 3.3, 4.2))) * 40)
    return im

QF = [make_quilt(7, 2, p, s) for p, s in [(PAL_NEW, 41), (PAL_OLD, 42), ([SKY, GOLD, CREAM, TERRA], 43)]]
def scene5(t):  # 26–30: product + ornaments + final message
    lt = t - 26; cv = Canvas(BG_CREAM); cam = Cam(1.06 - .06 * ease(lt / 4), 0, 0)
    c = 110; ox = W / 2 - 3 * c
    for k, q in enumerate(QF):  # stack of folded quilts dropping in
        p = eback(prog(lt, .1 + k * .25, .8 + k * .25)); y = 1220 - k * 2 * c * .82 - (1 - p) * 900
        cv.poly(cam, [(ox - c / 2 - 10, y - c / 2 - 10), (ox + 6.5 * c + 10, y - c / 2 - 10), (ox + 6.5 * c + 10, y + 1.5 * c + 10), (ox - c / 2 - 10, y + 1.5 * c + 10)], DARK, 1.2)
        for cell in q: draw_cell(cv, cam, cell, ox + cell["i"] * c, y + cell["j"] * c * .82, c, sc=1, shadow=0)
    ornament_band(cv, Cam(), 470, TERRA, ease(prog(lt, .3, 2.2)), lt, 1)
    ornament_band(cv, Cam(), 1840, GOLD, ease(prog(lt, .5, 2.4)), lt, -1)
    im = cv.finish()
    a = ease(prog(lt, .9, 1.6))
    draw_text_block(im, "Өткеннен жеткен мұра —", 200, font(SERIF_B, 56), DARK, a, maxw=1040, dy=(1 - eout(prog(lt, .9, 1.8))) * 30)
    draw_text_block(im, "болашаққа жалғасар өнер", 300, font(SERIF, 62), TERRA, ease(prog(lt, 1.4, 2.1)), dy=(1 - eout(prog(lt, 1.4, 2.3))) * 30)
    kicker(im, "ҚҰРАҚ КӨРПЕ", 1385, lt, 2.0, 99, 40, BROWN)
    # gold shimmer sweep
    sx = -400 + 1900 * prog(lt, 2.2, 3.4)
    if 0 < prog(lt, 2.2, 3.4) < 1:
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(sh)
        d.polygon([(sx, 0), (sx + 120, 0), (sx - 280, H), (sx - 400, H)], fill=(255, 236, 170, 55))
        im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(25)))
    return im

SCENES = [(0, 4, scene1), (4, 11, scene2), (11, 19, scene3), (19, 26, scene4), (26, 30, scene5)]
XF = 0.6
def render(fi):
    t = fi / FPS; ims = []
    for a, b, fn in SCENES:
        if a - XF / 2 <= t < b + XF / 2 or (b == 30 and t >= a):
            ims.append((a, b, fn(min(max(t, a), b - 1e-3) if True else t)))
    if len(ims) == 2:
        (_, b0, i0), (a1, _, i1) = ims; k = ease((t - (a1 - XF / 2)) / XF); im = Image.blend(i0, i1, k)
    else: im = ims[0][2]
    subtitle(im, t)
    arr = np.asarray(im.convert("RGB")).astype(np.float32)
    arr = arr * VIG + GRAIN[fi % 4]
    fade = min(1, t / 0.4, (DUR - t) / 0.5)
    arr *= max(0, fade)
    return np.clip(arr, 0, 255).astype(np.uint8).tobytes()

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "stills":
        for tt in [1, 3.5, 6, 9, 13, 16, 22, 25, 28.5]:
            Image.frombytes("RGB", (W, H), render(int(tt * FPS))).save(f"still_{tt}.png")
        sys.exit()
    import subprocess
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "video_silent.mp4"], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for i, fr in enumerate(pool.imap(render, range(NF), chunksize=4)):
            ff.stdin.write(fr)
            if i % 60 == 0: print(i, flush=True)
    ff.stdin.close(); ff.wait()
