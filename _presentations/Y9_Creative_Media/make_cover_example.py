"""Makes Lesson 1's worked example for the deck: the double-exposure cover students build in Photoshop, in two moods,
plus the pictures that explain it (the photo, its layer mask, the cut-out). It follows the hub page's step card: cut
out, Screen, clip, headline, colour grade. The artist is Kairo from the AI artist bank: label it on every slide.

    python make_cover_example.py [contact sheet.png]      (needs Pillow and numpy; reads and writes the git-ignored images/ folder)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

IMG = Path(__file__).parent / 'images'
S = 1200
CROP = (330, 70, 1490, 1230)   # head to waist, with room for the headline


def cut_out(im):
    """A mask like Select Subject's: what differs from the plain backdrop (estimated row by row from the edges)."""
    a = np.asarray(im).astype(float)
    n, w = 60, a.shape[1]
    left, right = a[:, :n].mean(1), a[:, -n:].mean(1)
    t = np.linspace(0, 1, w)[None, :, None]
    back = left[:, None] * (1 - t) + right[:, None] * t
    diff = np.abs(a - back).sum(2)
    m = Image.fromarray(((diff > 105) * 255).astype('uint8')).filter(ImageFilter.MedianFilter(7))
    # fill holes: whatever the outside can't reach is inside
    pad = Image.new('L', (m.width + 2, m.height + 2), 0)
    pad.paste(m, (1, 1))
    ImageDraw.floodfill(pad, (0, 0), 128)
    f = np.asarray(pad)[1:-1, 1:-1]
    return Image.fromarray(((f != 128) * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))


def grade(im, dark, light, amount, sat=1.0):
    a = np.asarray(im).astype(float) / 255
    lum = (a @ [0.3, 0.59, 0.11])[..., None]
    a = lum + (a - lum) * sat
    tint = np.array(dark) / 255 * (1 - lum) + np.array(light) / 255 * lum
    return Image.fromarray((np.clip(a * (1 - amount) + tint * amount, 0, 1) * 255).astype('uint8'))


def words(im, text, colour, font, size):
    im = im.copy()
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(f'C:/Windows/Fonts/{font}', size)
    d.text((S / 2, 60), text, font=f, fill=colour, anchor='mt')
    return im


photo = Image.open(IMG / 'AI_Kairo_studio.jpg').convert('RGB').crop(CROP).resize((S, S), Image.LANCZOS)
mask = cut_out(photo)
white = Image.new('RGB', (S, S), 'white')
cut = Image.composite(photo, white, mask)

city = Image.open(IMG / 'texture_city.jpg').convert('RGB')
k = S * 0.72 / city.height   # the buildings start below his chin
city = city.resize((round(city.width * k), round(city.height * k)), Image.LANCZOS)
tex = Image.new('RGB', (S, S), (2, 22, 28))
tex.paste(city, ((S - city.width) // 2 - 40, S - city.height))
p, t = np.asarray(photo) / 255, np.asarray(tex) / 255
screen = Image.fromarray(((1 - (1 - p) * (1 - t)) * 255).astype('uint8'))
cover = Image.composite(screen, white, mask)

photo.save(IMG / 'ex_photo.jpg', quality=90)
mask.convert('RGB').save(IMG / 'ex_mask.jpg', quality=90)
cut.save(IMG / 'ex_cut.jpg', quality=90)
cover.save(IMG / 'ex_blend.jpg', quality=90)
words(grade(cover, (70, 20, 20), (255, 226, 170), .42, 1.15), 'KAIRO', '#7A1F12', 'trebucbd.ttf', 130).save(IMG / 'ex_mood1.jpg', quality=92)
words(grade(cover, (8, 14, 60), (150, 190, 235), .62, .5), 'kairo', '#0B1C4D', 'georgia.ttf', 150).save(IMG / 'ex_mood2.jpg', quality=92)
# Smaller copies of the full-size images, so the deck file stays small
small = {f'deck_{f.stem[3:-7]}.jpg': (f, 420) for f in IMG.glob('AI_*_studio.jpg')}
small |= {'deck_sour.jpg': (IMG / 'sour.jpg', 1300), 'deck_city.jpg': (IMG / 'texture_city.jpg', 1100)}
for name, (src, width) in small.items():
    im = Image.open(src).convert('RGB')
    im.resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(IMG / name, quality=86)

# A contact sheet to check them, if a path is given
sheet = Image.new('RGB', (1800, 1200))
for i, n in enumerate(['photo', 'mask', 'cut', 'blend', 'mood1', 'mood2']):
    sheet.paste(Image.open(IMG / f'ex_{n}.jpg').resize((600, 600)), ((i % 3) * 600, i // 3 * 600))
if sys.argv[1:]:
    sheet.save(sys.argv[1])
