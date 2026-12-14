"""Make the gold and diamond robot tiers by recolouring the steel parts.

    python recolour_robot.py <repo>/_side/AlexCraft/robot [preview.png]

Run it after chop_robot.py. Reads robot/steel/*.webp and writes robot/gold/ and robot/diamond/,
the same files and sizes, so both tiers use the steel numbers in the page's LAYOUT.

Each steel pixel is split into chrome (grey, a little blue) and light (the saturated blue strips,
eyes and gem). Chrome is re-shaded by its brightness through a colour ramp; lights are turned to
the tier's light colour, keeping their brightness:
  gold     polished gold, ruby-red lights and gem
  diamond  icy crystal with a faint rainbow across the facets, violet lights, a white diamond gem
"""
import sys, os, glob
import numpy as np
from PIL import Image

OUT = sys.argv[1]
PREVIEW = sys.argv[2] if len(sys.argv) > 2 else None


def ramp(stops, x):
    """stops: [(pos, (r,g,b)), ...]; x: array 0-1. Returns (..., 3) floats."""
    pos = np.array([p for p, _ in stops])
    cols = np.array([c for _, c in stops], float)
    return np.stack([np.interp(x, pos, cols[:, i]) for i in range(3)], axis=-1)


def rgb_to_hsv(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1)
    d = mx - mn + 1e-9
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    s = np.where(mx > 0, (mx - mn) / (mx + 1e-9), 0)
    return h, s, mx


def hsv_to_rgb(h, s, v):
    i = np.floor(h * 6).astype(int) % 6
    f = h * 6 - np.floor(h * 6)
    p, q, t = v * (1 - s), v * (1 - f * s), v * (1 - (1 - f) * s)
    choices = [(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)]
    out = np.zeros(h.shape + (3,))
    for k, (r, g, b) in enumerate(choices):
        m = i == k
        out[m] = np.stack([r[m], g[m], b[m]], -1)
    return out


TIERS = {
    'gold': dict(
        chrome=[(0, (40, 22, 0)), (.25, (110, 66, 0)), (.5, (196, 138, 12)), (.72, (240, 192, 48)), (.88, (255, 228, 120)), (1, (255, 252, 225))],
        light_hue=0.985, light_sat=0.85, rainbow=0),
    'diamond': dict(
        chrome=[(0, (14, 40, 72)), (.25, (48, 110, 160)), (.5, (110, 184, 230)), (.72, (186, 232, 255)), (.88, (232, 250, 255)), (1, (255, 255, 255))],
        light_hue=0.80, light_sat=0.75, rainbow=0.16),
}


def recolour(im, cfg, name):
    a = np.array(im.convert('RGBA')).astype(float)
    rgb, alpha = a[..., :3] / 255, a[..., 3]
    h, s, v = rgb_to_hsv(rgb)
    lum = rgb @ np.array([.299, .587, .114])
    # how much of the pixel is coloured light (blue strips, eyes, gem) rather than chrome
    light = np.clip((s - .32) / .25, 0, 1) * ((h > .5) & (h < .72))
    # chrome: brightness through the ramp, with a bit more contrast so the metal reads as metal
    x = np.clip((lum - .5) * 1.12 + .5, 0, 1)
    chrome = ramp(cfg['chrome'], x) / 255
    if cfg['rainbow']:
        # a faint rainbow running diagonally, like light split by a cut gem
        hh, ww = lum.shape
        yy, xx = np.mgrid[0:hh, 0:ww]
        band = ((xx + yy) / (0.6 * (hh + ww))) % 1
        tint = hsv_to_rgb(band, np.full_like(band, .45), np.ones_like(band))
        k = cfg['rainbow'] * np.clip((x - .35) / .4, 0, 1)[..., None]
        chrome = chrome * (1 - k) + chrome * tint * k + k * .08
    lit = hsv_to_rgb(np.full_like(h, cfg['light_hue']), np.full_like(s, cfg['light_sat']) * np.clip(s * 1.1, 0, 1), v)
    if name == 'gem' and cfg['rainbow']:
        # a white diamond: the steel gem's facets stretched to dark-to-white, with colour fire across them
        g = np.clip((lum - lum[alpha > 128].min()) / (np.ptp(lum[alpha > 128]) + 1e-9), 0, 1) ** .8
        lit = ramp(cfg['chrome'], g) / 255
        hh, ww = lum.shape
        yy, xx = np.mgrid[0:hh, 0:ww]
        fire = hsv_to_rgb(((xx - yy) / (0.5 * (hh + ww))) % 1, np.full(lum.shape, .5), np.ones(lum.shape))
        lit = lit * (1 - .3 * g[..., None]) + lit * fire * .3 * g[..., None]
        light = np.ones_like(light)
    out = chrome * (1 - light[..., None]) + lit * light[..., None]
    res = np.dstack([np.clip(out * 255, 0, 255), alpha]).astype(np.uint8)
    return Image.fromarray(res, 'RGBA')


for tier, cfg in TIERS.items():
    os.makedirs(f'{OUT}/{tier}', exist_ok=True)
    for path in glob.glob(f'{OUT}/steel/*.webp'):
        name = os.path.splitext(os.path.basename(path))[0]
        recolour(Image.open(path), cfg, name).save(f'{OUT}/{tier}/{name}.webp', 'WEBP', quality=86, method=6)

if PREVIEW:
    import json
    layout = json.load(open(f'{OUT}/layout.json'))
    FW, FH = layout['frame']
    L = layout['skins']['steel']
    order = ['arm_left', 'arm_right', 'leg_left', 'leg_right', 'body', 'gem', 'antenna', 'head']
    skins = ['steel', 'gold', 'diamond']
    sheet = Image.new('RGBA', (FW * len(skins), FH), (29, 95, 166, 255))
    for i, skin in enumerate(skins):
        for part in order:
            if part == 'gem':
                b = L['body']; bwp = b['width'] / 100 * FW; bhp = bwp * b['ratio']
                d = b['socket']['d'] * bwp
                cx = b['left'] / 100 * FW + b['socket']['x'] * bwp; cy = b['top'] / 100 * FH + b['socket']['y'] * bhp
                im = Image.open(f'{OUT}/{skin}/gem.webp').convert('RGBA').resize((round(d), round(d)))
                sheet.alpha_composite(im, (i * FW + round(cx - d / 2), round(cy - d / 2)))
                continue
            p = L[part]
            im = Image.open(f'{OUT}/{skin}/{part}.webp').convert('RGBA')
            nw = round(p['width'] / 100 * FW)
            im = im.resize((nw, round(im.height * nw / im.width)))
            sheet.alpha_composite(im, (i * FW + round(p['left'] / 100 * FW), round(p['top'] / 100 * FH)))
    sheet.save(PREVIEW)
