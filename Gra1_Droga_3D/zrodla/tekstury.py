# Malowane, kafelkowane tekstury do modeli RÓD (styl „painterly realism”).
# Każda tekstura to „detal” o jasności ok. 0,8–1,0 z lekką grą barw; kolor nadaje materiał (mnożenie).
# python3 tekstury.py <folder>  →  <nazwa>_col.jpg, <nazwa>_nrm.jpg
import sys, os, numpy as np, cv2
OUT = sys.argv[1] if len(sys.argv) > 1 else 'tex'
os.makedirs(OUT, exist_ok=True)
N = 512
rng = np.random.default_rng(1180)

def tnoise(cells, sx=1.0, sy=1.0):
    """Gładki, kafelkowany szum (wartości 0..1)."""
    cx, cy = max(1, int(cells * sx)), max(1, int(cells * sy))
    g = rng.random((cy, cx)).astype(np.float32)
    big = np.tile(g, (3, 3))
    r = cv2.resize(big, (N * 3, N * 3), interpolation=cv2.INTER_CUBIC)
    return r[N:2 * N, N:2 * N]

def fbm(base, oct=5, sx=1.0, sy=1.0):
    a, s, t = 1.0, 0.0, 0.0
    for i in range(oct):
        t += a * tnoise(base * 2 ** i, sx, sy); s += a; a *= 0.5
    t /= s
    return (t - t.min()) / (t.max() - t.min() + 1e-6)

def blur(x, k):
    p = int(k * 4) + 2
    return cv2.GaussianBlur(np.pad(x, p, mode='wrap'), (0, 0), k)[p:-p, p:-p]

def save(name, rgb, h, strength):
    rgb = np.clip(rgb, 0, 1)
    cv2.imwrite(f'{OUT}/{name}_col.jpg', (rgb[..., ::-1] * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 86])
    hp = np.pad(h, 1, mode='wrap')
    dx = (hp[1:-1, 2:] - hp[1:-1, :-2]) * strength
    dy = (hp[2:, 1:-1] - hp[:-2, 1:-1]) * strength
    n = np.dstack([-dx, dy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    n = (n * 0.5 + 0.5)
    cv2.imwrite(f'{OUT}/{name}_nrm.jpg', (n[..., ::-1] * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90])
    print(name, f'jasność śr. {rgb.mean():.2f}')

def tint(l, warm, cool, mix):
    """l: jasność 0..1, mix: 0..1 (gdzie ciepły/chłodny odcień)."""
    w, c = np.array(warm, np.float32), np.array(cool, np.float32)
    col = w * (1 - mix[..., None]) + c * mix[..., None]
    return l[..., None] * col

y, x = np.mgrid[0:N, 0:N].astype(np.float32) / N

# --- strzecha: pasma źdźbeł z góry na dół (v = spadek dachu), warstwy kursów
streak = fbm(40, 4, 1.0, 0.08)                     # długie pionowe źdźbła
course = (y * 5) % 1.0                              # 5 kursów na kafelek
shadow = np.clip(1 - (course - 0.82) * 5, 0.55, 1) * np.clip(course * 6, 0.75, 1)
clump = fbm(6, 3)
h = 0.6 * streak + 0.25 * clump + 0.15 * (1 - course)
l = (0.70 + 0.32 * streak) * shadow * (0.9 + 0.15 * clump)
save('thatch', tint(l, (1.0, 0.95, 0.82), (0.82, 0.88, 0.72), blur(fbm(3, 3), 6) * 0.8), h, 6)

# --- deski dachu (itabuki): rzędy zakładek
grain = fbm(60, 3, 0.15, 1.0)
rows = (y * 8) % 1.0; cols = ((x * 6 + np.floor(y * 8) * 0.5) % 1.0)
edge = np.clip(rows * 10, 0, 1) * np.clip((1 - cols) * 40, 0.6, 1) * np.clip(cols * 40, 0.6, 1)
var = tnoise(1, 6, 8)
l = (0.72 + 0.2 * grain) * (0.75 + 0.25 * edge) * (0.85 + 0.2 * var)
save('shingle', tint(l, (1, 0.97, 0.92), (0.85, 0.9, 0.95), fbm(4, 3) * 0.7), 0.5 * grain + 0.5 * rows, 5)

# --- drewno (słupy, belki): słoje wzdłuż v
warp = fbm(5, 3) * 6
rings = 0.5 + 0.5 * np.sin((x * 28 + warp) * np.pi * 2)
fib = fbm(80, 3, 0.1, 1.0)
l = 0.72 + 0.16 * rings + 0.12 * fib
save('wood', tint(l, (1, 0.96, 0.9), (0.9, 0.86, 0.82), fbm(3, 2)), 0.6 * rings + 0.4 * fib, 3)

# --- deski ścian i parkanu: pionowe deski z fugami
pk = (x * 7) % 1.0
gap = np.clip(np.minimum(pk, 1 - pk) * 30, 0.35, 1)
boardv = tnoise(1, 7, 1)
grain2 = fbm(70, 3, 0.12, 1.0)
knots = np.clip((fbm(10, 2) - 0.86) * 8, 0, 1)
l = (0.70 + 0.18 * grain2 + 0.14 * boardv - 0.25 * knots) * gap
save('planks', tint(l, (1, 0.96, 0.9), (0.86, 0.88, 0.92), fbm(2, 3) * 0.8), 0.5 * grain2 + 0.5 * gap, 4)

# --- glina na plecionce: plamy, źdźbła słomy, rysy
mott = fbm(4, 5)
flecks = np.zeros((N, N), np.float32)
for _ in range(900):
    px, py = rng.integers(0, N, 2); ang = rng.random() * np.pi; ln = rng.integers(4, 12)
    cv2.line(flecks, (int(px), int(py)), (int(px + np.cos(ang) * ln), int(py + np.sin(ang) * ln)), 1.0, 1)
crack = np.clip(1 - np.abs(fbm(6, 4) - 0.5) * 60, 0, 1) * (fbm(2, 2) > 0.55)
l = (0.84 + 0.12 * mott) - 0.10 * blur(flecks, 0.6) - 0.25 * crack
save('plaster', tint(l, (1, 0.97, 0.92), (0.94, 0.9, 0.86), fbm(3, 3)), mott * 0.6 - crack * 0.5 + flecks * 0.2, 3)

# --- ziemia ubita: brązowe plamy i kamyczki
peb = np.zeros((N, N), np.float32)
for _ in range(500):
    px, py = rng.integers(0, N, 2); r = int(rng.integers(2, 7))
    cv2.circle(peb, (int(px), int(py)), r, float(0.4 + 0.6 * rng.random()), -1)
peb = blur(peb, 1.0)
e = fbm(6, 5)
l = 0.74 + 0.18 * e + 0.12 * peb
save('earth', tint(l, (1, 0.95, 0.88), (0.88, 0.92, 0.82), fbm(2, 3) * 0.8), 0.5 * e + 0.6 * peb, 5)

# --- mata ze słomy (mushiro): splot
wa = 0.5 + 0.5 * np.sin(x * np.pi * 2 * 48); we = 0.5 + 0.5 * np.sin(y * np.pi * 2 * 16)
wv = np.where((np.floor(x * 48) + np.floor(y * 16)) % 2 == 0, wa, we)
l = 0.74 + 0.22 * wv + 0.06 * fbm(20, 3)
save('mat', tint(l, (1, 0.97, 0.88), (0.95, 0.95, 0.85), fbm(2, 2)), wv, 4)

# --- kamień: bryły
cells = fbm(5, 2); st = fbm(30, 4)
l = 0.70 + 0.2 * cells + 0.12 * st
save('stone', tint(l, (1, 1, 0.98), (0.92, 0.96, 1.0), fbm(2, 2)), 0.6 * cells + 0.4 * st, 6)

# --- tkanina (konopie / indygo): splot płócienny + przecierki
tw = 0.5 + 0.25 * np.sin(x * np.pi * 2 * 64) + 0.25 * np.sin(y * np.pi * 2 * 64)
slub = fbm(30, 3, 1.0, 0.2)
l = 0.80 + 0.1 * tw + 0.1 * slub - 0.08 * fbm(3, 3)
save('fabric', tint(l, (1, 1, 1), (0.96, 0.96, 1.0), fbm(2, 2)), 0.6 * tw + 0.4 * slub, 2)

# --- skóra: delikatne, ciepłe rumieńce
s = fbm(4, 4)
save('skin', tint(0.92 + 0.08 * s, (1, 0.98, 0.96), (1, 0.93, 0.92), fbm(2, 3)), s, 0.6)

# --- włosy: pasma
hs = fbm(80, 3, 1.0, 0.06)
save('hair', tint(0.65 + 0.35 * hs, (1, 1, 1), (0.95, 0.95, 1.0), fbm(2, 2)), hs, 3)

# --- trawa (detal gruntu w grze; kolor daje teren)
blades = np.zeros((N, N), np.float32)
for _ in range(7000):
    px, py = rng.integers(0, N, 2); ln = int(rng.integers(5, 14)); dxl = rng.integers(-3, 4)
    v = float(0.5 + 0.5 * rng.random())
    for ox in (-N, 0, N):
        for oy in (-N, 0, N):
            cv2.line(blades, (int(px + ox), int(py + oy)), (int(px + dxl + ox), int(py - ln + oy)), v, 1, cv2.LINE_AA)
g = fbm(3, 4)
l = 0.72 + 0.2 * blur(blades, 0.5) + 0.12 * g
save('grass', tint(l, (1.0, 1.02, 0.9), (0.92, 1.0, 1.05), fbm(2, 3)), blades * 0.7 + g * 0.3, 3)

# --- liście (korony drzew w grze): kępy listków
lv = np.zeros((N, N), np.float32)
for _ in range(2600):
    px, py = rng.integers(0, N, 2); a = float(rng.random() * 180); s1 = int(rng.integers(5, 11))
    v = float(0.55 + 0.45 * rng.random())
    for ox in (-N, 0, N):
        for oy in (-N, 0, N):
            cv2.ellipse(lv, (int(px + ox), int(py + oy)), (s1, max(2, s1 // 2)), a, 0, 360, v, -1, cv2.LINE_AA)
clumps = fbm(4, 3)
l = (0.55 + 0.45 * lv) * (0.75 + 0.3 * clumps)
save('leaves', tint(l, (1.0, 1.02, 0.85), (0.85, 0.95, 1.05), clumps), lv * 0.8 + clumps * 0.4, 4)

# --- śnieg na dachach (zima)
sn = fbm(8, 4)
save('snow', tint(0.9 + 0.1 * sn, (1, 1, 1), (0.9, 0.95, 1.05), fbm(2, 2) * 0.5), sn, 2)
