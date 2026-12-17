"""Cut the ten made-up artists out of their studio photos, for students to put over a moving clip (L2 Premiere; L3).

    python _presentations/Y9_Creative_Media/make_artist_cutouts.py [Kairo ...]

Reads the enlarged studio photos in _drafts/Y9_Creative_Media/artist_bank/images/enlarged/ (git-ignored) and writes, beside
this script (git-ignored):
  images/artists/AI_<Artist>_video.jpg     a 1920 x 1080 waist-up crop, the small pictures of them on the pages
  images/cutouts/AI_<Artist>_cutout.png    the same framing with the backdrop taken away, for Drive (Assets/Artists):
    node upload_assets.cjs --to Artists images/cutouts/*.png
How: the plain backdrop is fitted as a smooth surface of colour; a pixel is the artist by how far it is from it, and the
artist's own colours are spread into the soft edge so no backdrop shows there. Look at every result: new photos may need
their own limits. (Students cut out their own in Photoshop in L1 and L4.)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
SRC = HERE.parents[1] / '_drafts' / 'Y9_Creative_Media' / 'artist_bank' / 'images' / 'enlarged'
# name: top, left and right edge of the crop (share of the photo); lo, hi = the colour distance where a pixel starts to
# count and is fully the artist; holes = points (share of the crop) in gaps where the backdrop shows between people;
# keep = outlines (812 x 457 grid) round clothes or hair the colour of the backdrop.
ARTISTS = {
    'LUMINA': (.27, .02, .98, 20, 50, [(.08, .47), (.277, .92), (.425, .92), (.595, .92), (.754, .92), (.74, .64)],
               [[(250, 130), (249, 85), (262, 55), (280, 46), (303, 55), (317, 80), (324, 130), (337, 185), (332, 212), (318, 190), (305, 150), (260, 150)]]),
    'VANTA7': (.235, .035, .965, 20, 48, [(.99, .62), (.688, .94), (.975, .95), (.821, .925), (.33, .97), (.451, .925), (.583, .925), (.187, .925)],
               [[(170, 345), (235, 350), (262, 362), (262, 457), (158, 457), (160, 400)],
                [(81, 66), (92, 62), (92, 85), (84, 82)], [(84, 108), (133, 120), (133, 150), (115, 142)],   # faces, pale hair and white clothes
                [(291, 62), (300, 46), (318, 36), (345, 42), (354, 65), (349, 90), (335, 115), (305, 112), (294, 90)],
                [(340, 138), (358, 148), (367, 175), (369, 250), (340, 250)],
                [(383, 75), (440, 75), (436, 96), (428, 104), (400, 110), (387, 95)],
                [(480, 72), (488, 56), (505, 50), (530, 60), (535, 100), (524, 119), (510, 127), (498, 122), (487, 108), (482, 90)],
                [(575, 80), (630, 80), (622, 105), (596, 119), (580, 108), (574, 92)], [(640, 122), (668, 145), (682, 175), (682, 250), (640, 250)],
                [(673, 75), (728, 75), (720, 110), (698, 121), (684, 115), (675, 98)], [(686, 132), (720, 120), (720, 250), (688, 250)]]),
    'NovaRae': (.10, 0, 1, 24, 56, [(.645, .70)], []), 'Kairo': (.10, 0, 1, 30, 66, [], []),
    'StaticHearts': (.15, 0, 1, 22, 54, [(.268, .475), (.499, .945), (.711, .934), (.305, .93)],
                     [[(458, 135), (459, 122), (464, 112), (472, 104), (482, 98), (492, 97), (502, 100), (511, 106), (519, 116), (523, 128), (523, 145), (521, 160), (514, 172),
                       (509, 184), (509, 195), (471, 195), (470, 185), (464, 175), (460, 165), (459, 150)]]),
    'PaperSatellites': (.135, .035, .947, 30, 70, [(.158, .76), (.165, .9), (.995, .97), (.727, .853), (.918, .81), (.40, .766), (.63, .83)],
                        [[(302, 140), (333, 130), (370, 218), (406, 235), (485, 233), (507, 280), (565, 272), (556, 315), (500, 312), (492, 400), (371, 396), (358, 290), (322, 230)]]),
    'Duskwave': (.14, 0, 1, 16, 42, [(.508, .9)], []), 'AmaraSol': (.15, 0, 1, 16, 46, [], []),
    'TobiAde': (.10, 0, 1, 20, 50, [], []), 'HarbourPine': (.13, 0, 1, 18, 44, [(.862, .816), (.95, .95), (.1, .9)], []),
}
SIZE = (1920, 1080)


def mask(a):
    return Image.fromarray((a * 255).astype(np.uint8)).copy()   # a copy, as floodfill can't write on numpy's memory


def arr(im):
    return np.asarray(im).astype(np.float32) / 255


def gauss(c, r):
    """A blur that keeps fractions (Pillow's only takes whole numbers)."""
    n = int(3 * r)
    q = np.exp(-.5 * (np.arange(-n, n + 1) / r) ** 2).astype(np.float32)
    q /= q.sum()
    c = sum(k * np.roll(c, i - n, 0) for i, k in enumerate(q))
    return sum(k * np.roll(c, i - n, 1) for i, k in enumerate(q))


def backdrop(im):
    """The backdrop's colour at every pixel: a smooth surface through the pixels that look like it, growing from the top corners."""
    h, w, _ = im.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    x, y = xx / w * 2 - 1, yy / h * 2 - 1
    terms = np.stack([np.ones_like(x), x, y, x * x, x * y, y * y, x ** 3, x * x * y, x * y * y, y ** 3], -1)
    s = (slice(None, None, 5), slice(None, None, 5))
    B, C, top = terms[s].reshape(-1, 10), im[s].reshape(-1, 3), (y[s] < -.93).ravel()
    seed = np.median(C[top], axis=0)
    ok = np.linalg.norm(C - seed, axis=1) < 30
    for n, lim in [(3, 30), (6, 24), (6, 20), (10, 17), (10, 15), (10, 14)]:
        k, *_ = np.linalg.lstsq(B[ok][:, :n], C[ok], rcond=None)
        ok = np.linalg.norm(C - B[:, :n] @ k, axis=1) < lim
    return terms @ k


def local(im, wall, back):
    """The wall's colour near each pixel, spread from the wall pixels around it (worked out small, as it is smooth)."""
    h, w = wall.shape
    m = wall.astype(np.float32)
    small = lambda c: c.reshape(h // 4, 4, w // 4, 4).mean((1, 3))
    wt, col = small(m), [small(im[..., i] * m) for i in range(3)]
    out = np.dstack([small(back[..., i]) for i in range(3)])
    for r in (40, 15, 5, 2):
        bw = gauss(wt, r)
        new = np.dstack([gauss(c, r) for c in col]) / np.maximum(bw, 1e-4)[..., None]
        out = np.where((bw > .04)[..., None], new, out)
    return np.dstack([np.asarray(Image.fromarray(out[..., i].astype(np.float32)).resize((w, h), Image.BILINEAR)) for i in range(3)])


def cut(name):
    top, left, right, lo, hi, holes, keep = ARTISTS[name]
    im = Image.open(SRC / f'AI_{name}_studio.jpg').convert('RGB')
    w, h = im.size
    x0, x1, y0 = round(left * w), round(right * w), round(top * h)
    im = im.crop((x0, y0, x1, y0 + round((x1 - x0) * 9 / 16))).resize(SIZE, Image.LANCZOS)
    for d in ('artists', 'cutouts'):
        (HERE / 'images' / d).mkdir(parents=True, exist_ok=True)
    im.save(HERE / 'images' / 'artists' / f'AI_{name}_video.jpg', quality=90)
    im = np.asarray(im).astype(np.float32)
    w, h = SIZE

    kept = Image.new('L', SIZE, 0)
    for poly in keep:
        ImageDraw.Draw(kept).polygon([(x * w / 812, y * h / 457) for x, y in poly], fill=255)
    kept = np.asarray(kept) > 0
    back = backdrop(im)
    pts = [(x, 0) for x in range(0, w, 40)] + [(x, y) for x in (0, w - 1) for y in range(0, h, 40)]
    gaps = np.zeros((h, w), bool)
    for x, y in holes:   # a gap between people: everything joined to the point that is about its colour
        p = round(x * w), min(h - 1, round(y * h))
        here = np.median(im[max(0, p[1] - 3):p[1] + 4, max(0, p[0] - 3):p[0] + 4], axis=(0, 1))
        like = mask(np.linalg.norm(im - here, axis=2) > 34)
        if like.getpixel(p) == 0:
            ImageDraw.floodfill(like, p, 128)
            gaps |= np.asarray(like) == 128
    for turn in range(3):   # then follow the wall's own colour, which changes near the floor
        dist = np.linalg.norm(im - back, axis=2)
        a = np.clip((dist - lo) / (hi - lo), 0, 1)
        a = a * a * (3 - 2 * a)
        a[kept] = 1
        solid = (a > .35) & ~gaps
        flood = mask(solid).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
        for p in pts:
            if flood.getpixel(p) == 0:
                ImageDraw.floodfill(flood, p, 128)
        wall = (np.asarray(flood) == 128) | gaps
        if turn < 2:
            back = local(im, np.asarray(mask(wall).filter(ImageFilter.MinFilter(7))) > 0, back)
    sil = mask(~wall)
    body, seen = sil.filter(ImageFilter.MinFilter(5)), np.zeros((h, w), bool)
    for x in range(0, w, 60):   # pieces joined to the bottom of the picture are people; the rest is dust or floor
        if body.getpixel((x, h - 8)) == 255:
            ImageDraw.floodfill(body, (x, h - 8), 100)
            piece = np.asarray(body) == 100
            if piece.sum() > .04 * w * h:
                seen |= piece
            body = mask(np.where(piece, 0, np.asarray(body) / 255))
    near = arr(mask(seen).filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(4)))
    core = mask(seen)
    for _ in range(6):
        core = core.filter(ImageFilter.MinFilter(5))
    core = arr(core.filter(ImageFilter.GaussianBlur(4)))
    a = np.maximum(a * (np.asarray(sil) > 0), core) * near
    a = arr(mask(np.clip((a - .18) / .82, 0, 1)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.9)))

    sure = ((dist > hi * 1.25) & (a > .97)) | (core > .9)
    col, wt = im * sure[..., None], sure.astype(np.float32)
    fill, have = im.copy(), sure.copy()
    for r in (1.5, 3, 6, 12):
        bw = gauss(wt, r)
        new = np.dstack([gauss(col[..., i], r) for i in range(3)]) / np.maximum(bw, 1e-4)[..., None]
        take = ~have & (bw > .02)
        fill[take] = new[take]
        have |= take
    fill[a == 0] = 0
    out = np.dstack([np.clip(fill, 0, 255), a * 255]).round().astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(HERE / 'images' / 'cutouts' / f'AI_{name}_cutout.png', optimize=True)
    print(name, f'{(a > .5).mean():.0%} of the picture', flush=True)


for n in sys.argv[1:] or ARTISTS:
    cut(n)
