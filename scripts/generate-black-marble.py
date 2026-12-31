"""Generate the non-repeating charcoal marble surface. Requires numpy and Pillow."""
from pathlib import Path
import numpy as np
from PIL import Image

rng = np.random.default_rng(81427)
W, H = 1600, 934
x = np.arange(W, dtype=np.float32)[None, :]
y = np.arange(H, dtype=np.float32)[:, None]

def noise(w, h):
    a = rng.standard_normal((h, w)).astype(np.float32)
    return np.asarray(Image.fromarray(a, mode='F').resize((W, H), Image.Resampling.BICUBIC))

def line_noise(scale, amplitude):
    knots = np.linspace(-scale, W + scale, max(4, int(W / scale) + 3))
    return np.interp(x[0], knots, rng.normal(0, amplitude, len(knots))).astype(np.float32)[None, :]

cloud = noise(7, 5) * 2.9 + noise(22, 13) * 1.6 + noise(66, 40) * .8
grain = rng.normal(0, .85, (H, W)).astype(np.float32)
light = 2.5 * np.exp(-((x / W - .32) ** 2 / .27 + (y / H - .12) ** 2 / .42))
base = 28 + cloud + grain + light + noise(180, 110) * .45
warp = noise(27, 18) * 3.2 + noise(90, 56) * 1.4 + noise(260, 155) * .65

def vein(path, width, strength, taper=None):
    global base
    d = np.abs(y - path + warp)
    # Soft mineral bed, narrow calcite core and a broken, finer edge.
    modulation = np.clip(.78 + noise(42, 26) * .26, .18, 1.25)
    bed = np.exp(-(d / (width * 4.5 + 1)) ** 2) * strength * .19
    core = np.exp(-(d / width) ** 1.35) * strength
    edge = np.exp(-((d - width * 2.5) / max(.65, width * .25)) ** 2) * strength * .13
    v = (bed + core + edge) * modulation
    if taper is not None:
        v *= taper
    base += v

paths = [
    95 + .30*x + line_noise(170, 30) + line_noise(38, 7),
    485 + .24*x + line_noise(220, 44) + line_noise(46, 10),
    925 - .18*x + line_noise(180, 35) + line_noise(45, 8),
]
for p, w, a in zip(paths, [2.7, 4.0, 2.0], [53, 67, 44]):
    vein(p, w, a)
    vein(p + line_noise(95, 10) + 12, .85, a * .42)
    vein(p + line_noise(75, 13) - 18, 1.1, a * .32)

# Tributaries join the main seams and fade before reaching the frame edge.
for i in range(26):
    p = paths[i % len(paths)]
    start = rng.uniform(30, W - 250)
    length = rng.uniform(120, 460)
    t = np.clip((x - start) / length, 0, 1)
    slope = rng.choice([-1, 1]) * rng.uniform(.16, .55)
    branch = p + slope * length * t + line_noise(45, 3.5) * np.sin(t * np.pi)
    fade = np.where((x >= start) & (x <= start + length), (1-t) ** .7, 0)
    vein(branch, rng.uniform(.6, 1.65), rng.uniform(13, 38), fade)

# Very faint, broad reflected light keeps the stone charcoal rather than flat black.
base += 1.7 * np.exp(-((y/H - .18 - x/W * .19) / .19) ** 2)
rgb = np.stack([base * .96, base * .985, base * 1.035], axis=-1)
im = Image.fromarray(np.clip(rgb, 0, 255).astype('uint8'), 'RGB')
im = im.resize((2400, 1400), Image.Resampling.LANCZOS)
out = Path(__file__).resolve().parents[1] / 'assets/black-marble-v2.webp'
im.save(out, 'WEBP', quality=91, method=6)
print(out)
