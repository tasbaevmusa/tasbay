"""Procedural calm piano + pad background track (copyright-free)."""
import sys, numpy as np, wave
SR = 44100
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 96.0
OUT = sys.argv[1]
rng = np.random.default_rng(7)
BPM = 66; BEAT = 60 / BPM; BAR = 4 * BEAT
N = int(DUR * SR) + SR * 4
L = np.zeros(N); R = np.zeros(N)

def midi(m): return 440 * 2 ** ((m - 69) / 12)

def piano(m, dur, vel):
    f0 = midi(m); n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n); B = 0.0004
    for k in range(1, 9):
        fk = f0 * k * np.sqrt(1 + B * k * k)
        if fk > 9000: break
        amp = vel / (k ** 1.6)
        dec = 0.9 + 1.2 * k + f0 / 400
        for det in (-0.6, 0.6):  # unison strings
            out += amp * np.sin(2 * np.pi * (fk + det * k * 0.15) * t + rng.uniform(0, 6.28)) * np.exp(-t * dec / 2.2)
    att = np.minimum(1, t / 0.006)
    rel = np.ones(n); r = int(0.25 * SR); rel[-r:] = np.linspace(1, 0, r)
    return out * att * rel * 0.5

def pad(ms, dur, vel):
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for m in ms:
        for det in (-4, 0, 4):
            f = midi(m) * 2 ** (det / 1200)
            ph = rng.uniform(0, 6.28)
            out += np.sin(2 * np.pi * f * t + ph) + 0.25 * np.sin(4 * np.pi * f * t + ph) + 0.08 * np.sin(6 * np.pi * f * t)
    env = np.minimum(1, t / 1.6) * np.minimum(1, (dur - t) / 1.6)
    trem = 1 + 0.08 * np.sin(2 * np.pi * 0.2 * t)
    return out * env * trem * vel / (len(ms) * 3)

def add(buf_l, buf_r, sig, start, pan=0.0):
    i = int(start * SR)
    if i < 0: sig = sig[-i:]; i = 0
    j = min(N, i + len(sig)); s = sig[:j - i]
    buf_l[i:j] += s * np.sqrt((1 - pan) / 2); buf_r[i:j] += s * np.sqrt((1 + pan) / 2)

# D major, gentle progression: Dmaj9 - Bm7 - Gmaj7 - Asus4/A
CH = [
    (38, [62, 66, 69, 73, 76], [50, 57, 62, 66]),   # Dmaj9
    (35, [62, 66, 69, 71, 74], [47, 54, 57, 62]),   # Bm7(11)
    (31, [62, 66, 67, 71, 74], [43, 50, 54, 59]),   # Gmaj7
    (33, [61, 64, 69, 71, 76], [45, 52, 57, 61]),   # A(add9)
]
ARP = [0, 2, 3, 1, 4, 2, 3, 1]  # indices into right-hand chord, 8th notes
MEL = {  # sparse melody (bar index mod 8 -> list of (beat, midi))
    2: [(0, 78), (2, 76)], 3: [(0, 76), (2.5, 73)],
    6: [(0, 81), (1.5, 78), (3, 76)], 7: [(0, 73), (2, 76)],
}
t = 0.0; bar = 0
while t < DUR:
    root, rh, padn = CH[bar % 4]
    intro = min(1, bar / 2 + 0.35)
    add(L, R, piano(root, BAR * 1.2, 0.55 * intro), t, -0.2)
    add(L, R, piano(root + 12, BAR * 1.0, 0.3 * intro), t + BEAT * 2, -0.1)
    add(L, R, pad(padn, BAR + 1.6, 0.20), t - 0.8, 0.0)
    for i, idx in enumerate(ARP):
        v = (0.22 if i % 2 == 0 else 0.16) * intro * rng.uniform(0.85, 1.1)
        hum = rng.normal(0, 0.008)
        add(L, R, piano(rh[idx], BEAT * 2.2, v), t + i * BEAT / 2 + hum, 0.25 * (idx - 2) / 2)
    if bar >= 4:
        for b, m in MEL.get(bar % 8, []):
            add(L, R, piano(m, BEAT * 3, 0.28), t + b * BEAT + rng.normal(0, 0.01), 0.1)
    t += BAR; bar += 1

def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    from scipy.signal import lfilter
    return lfilter([1 - a], [1, -a], x)

L = onepole_lp(L, 5200); R = onepole_lp(R, 5200)
# convolution reverb with decaying noise IR
from scipy.signal import fftconvolve
irn = int(3.2 * SR); ti = np.arange(irn) / SR
irL = rng.normal(0, 1, irn) * np.exp(-ti * 2.1); irR = rng.normal(0, 1, irn) * np.exp(-ti * 2.1)
irL = onepole_lp(irL, 3500); irR = onepole_lp(irR, 3500)
irL[: int(0.02 * SR)] = 0; irR[: int(0.025 * SR)] = 0
wetL = fftconvolve(L, irL)[:N]; wetR = fftconvolve(R, irR)[:N]
wetL /= np.abs(wetL).max(); wetR /= np.abs(wetR).max()
dry = max(np.abs(L).max(), np.abs(R).max())
L = 0.62 * L / dry + 0.45 * wetL; R = 0.62 * R / dry + 0.45 * wetR
n = int(DUR * SR); L = L[:n]; R = R[:n]
tt = np.arange(n) / SR
fade = np.minimum(1, tt / 2.5) * np.minimum(1, (DUR - tt) / 3.5)
L *= fade; R *= fade
pk = max(np.abs(L).max(), np.abs(R).max()); L *= 0.89 / pk; R *= 0.89 / pk
data = (np.stack([L, R], 1) * 32767).astype('<i2')
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())
print('ok', DUR)
