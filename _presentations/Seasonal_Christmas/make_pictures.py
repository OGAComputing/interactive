"""Makes the Christmas card deck's pictures from the lesson's own files (the ones students download from the page's
file box): a finished card like the one students build, the same card pulled apart into its layers, and the pictures
that explain a layer mask and Screen. It follows the page's step card: background, animal cut out with a layer mask,
Snow.png set to Screen, the words on top.

    python make_pictures.py          (needs Pillow and numpy; reads _drafts/Christmas/assets/, writes the git-ignored images/)

The full-size files are on Drive (Y9 Creative Media › Assets › Christmas); copy them into _drafts/Christmas/assets/ first.
The example card is the Yorkie (Subject_Yorkie.jpg) in front of the snowy cabin (Background_Cabin.jpg), the same as the page's
Watch it drawing. Its mask (Subject_Yorkie_mask.png, 800 × 1100, in the same folder) was made with rembg's u2net model; it
stands in for Photoshop's Select › Subject.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

HERE = Path(__file__).parent
SRC = HERE.parent.parent / '_drafts' / 'Christmas' / 'assets'
OUT = HERE / 'images'
TITAN = Path.home() / 'AppData/Local/Microsoft/Windows/Fonts/TitanOne-Regular.ttf'
CW, CH = 1500, 2100
CREAM = (251, 247, 240)


def load(name):
    return Image.open(SRC / name).convert('RGB')


ANIMAL, ANIMAL_MASK, BACKGROUND = 'Subject_Yorkie.jpg', 'Subject_Yorkie_mask.png', 'Background_Cabin.jpg'
# The photo's place on the card, as in the Watch it clip (the drawing's grid × 3): 1176 × 1617, its right edge near the card's,
# so the cabin shows on the left; the dog is about 70% of the card's height and stands on the bottom edge.
PHOTO_BOX = (312, 2100 - 1515, 1176, 1617)


def animal_mask():
    return Image.open(SRC / ANIMAL_MASK).convert('L')


def animal_layer():
    """The animal cut out (RGBA), placed like the Watch it clip."""
    photo = load(ANIMAL)
    x, y, w, h = PHOTO_BOX
    layer = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    d = photo.resize((w, h), Image.LANCZOS).convert('RGBA')
    d.putalpha(animal_mask().resize((w, h), Image.LANCZOS))
    layer.paste(d, (x, y), d)   # paste, not alpha_composite: the photo runs off the bottom edge
    return layer


def screen(base, top):
    a = np.asarray(base.convert('RGB')).astype(float) / 255
    b = np.asarray(top.convert('RGB')).astype(float) / 255
    return Image.fromarray(((1 - (1 - a) * (1 - b)) * 255).astype('uint8'))


def words_layer(text='Merry Christmas', fill=(255, 214, 92), outline=(60, 20, 10)):
    layer = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    size = 200
    while True:
        f = ImageFont.truetype(str(TITAN), size)
        box = d.textbbox((0, 0), text, font=f, stroke_width=10)
        if box[2] - box[0] <= CW - 140:
            break
        size -= 6
    x = (CW - (box[2] - box[0])) / 2 - box[0]
    d.text((x, 190), text, font=f, fill=fill, stroke_width=10, stroke_fill=outline)
    return layer


def glitter_words_layer(text='Merry Christmas'):
    """The ★ words: Glitter.jpg clipped inside the letters, with a dark Stroke round them (as the ★ Outline and Picture in the words steps)."""
    plain = words_layer(text, fill=(255, 255, 255), outline=(60, 20, 10))
    letters = Image.new('L', (CW, CH), 0)
    d = ImageDraw.Draw(letters)
    size = 200
    while True:
        f = ImageFont.truetype(str(TITAN), size)
        box = d.textbbox((0, 0), text, font=f, stroke_width=10)
        if box[2] - box[0] <= CW - 140:
            break
        size -= 6
    x = (CW - (box[2] - box[0])) / 2 - box[0]
    d.text((x, 190), text, font=f, fill=255)
    glit = load('Glitter.jpg').resize((CW, CH)).convert('RGBA')
    glit = ImageEnhance.Contrast(ImageEnhance.Brightness(glit).enhance(1.35)).enhance(1.4)   # brighter, so the sparkle reads on a slide
    out = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    out.alpha_composite(plain)                     # the stroke (and white fill, covered next)
    out.paste(glit, (0, 0), letters)
    return out


def wow_card(bg, snow, animal):
    """The finished card with every ★ touch, for the cover: snow behind the animal and softer (40%) in front, glitter words
    with an outline, and a light cold Crisp_Winter-ish grade (the page's ★ Watch it clips end on it at 60%)."""
    behind = screen(bg, snow).convert('RGBA')
    behind.alpha_composite(animal)
    base = behind.convert('RGB')
    front = Image.blend(base, screen(base, snow), 0.4).convert('RGBA')
    front.alpha_composite(glitter_words_layer())
    final = front.convert('RGB')
    return Image.blend(final, grade(final, (5, 20, 45), (225, 238, 255), 0.30, 0.8), 0.4)


def grade(im, dark, light, amount, sat=1.0):
    a = np.asarray(im).astype(float) / 255
    lum = (a @ [0.3, 0.59, 0.11])[..., None]
    a = lum + (a - lum) * sat
    tint = np.array(dark) / 255 * (1 - lum) + np.array(light) / 255 * lum
    return Image.fromarray((np.clip(a * (1 - amount) + tint * amount, 0, 1) * 255).astype('uint8'))


def save(im, name, width=900):
    im = im.convert('RGB')
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(OUT / name, quality=86)


def checker(size, sq=40):
    """Photoshop's grey checks: what an empty (see-through) part of a layer looks like."""
    im = Image.new('RGB', size, (255, 255, 255))
    d = ImageDraw.Draw(im)
    for y in range(0, size[1], sq):
        for x in range(0, size[0], sq):
            if (x // sq + y // sq) % 2:
                d.rectangle([x, y, x + sq - 1, y + sq - 1], fill=(214, 214, 214))
    return im


def exploded(layers, step=330):
    """The card pulled apart: each layer a slanted sheet, the bottom one lowest; see-through parts show as checks.
    Sheets are `step` px apart, so the slide's labels can sit beside each one (LAYER_Y in build_L1.cjs)."""
    tw, th, sy, shear = 600, 840, 0.5, 0.8
    oh = round(th * sy)
    ow = round(tw + shear * oh)
    W, H = ow + 60, oh + step * (len(layers) - 1) + 60
    out = Image.new('RGBA', (W, H), CREAM + (255,))
    for i, lay in enumerate(layers):               # bottom first
        sheet = lay.convert('RGBA').resize((tw, th), Image.LANCZOS)
        if lay.mode == 'RGBA':
            base = checker((tw, th), 30).convert('RGBA')
            base.alpha_composite(sheet)
            sheet = base
        ImageDraw.Draw(sheet).rectangle([0, 0, tw - 1, th - 1], outline=(30, 40, 35), width=8)
        # output (X, Y) shows input (X - shear * (oh - Y), Y / sy): lying flat, the far edge further right
        sl = sheet.transform((ow, oh), Image.AFFINE, (1, shear, -shear * oh, 0, 1 / sy, 0), resample=Image.BICUBIC, fillcolor=(0, 0, 0, 0))
        out.alpha_composite(sl, (30, H - 30 - oh - i * step))
    return out


def decorations():
    """The deck's signature device, in the furniture only: a string of fairy lights along the top edge, a snowdrift on a
    pine band along the bottom, and (for the dark slides) falling snow. 150 px to the inch on a 13.333 × 7.5 in slide."""
    import math, random
    W = 2000
    # Fairy lights: a wire sagging between hooks, a bulb hanging at every 1/9 of each sag
    im = Image.new('RGBA', (W, 90), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    hooks, cols = 8, [(200, 16, 46), (227, 178, 60), (30, 107, 58), (40, 110, 190)]
    pts = [(x, 8 + 26 * math.sin(math.pi * ((x / (W / hooks)) % 1))) for x in range(0, W + 1, 4)]
    d.line(pts, fill=(40, 52, 44), width=4)
    for k in range(hooks * 8):
        x = (k + 0.5) * W / (hooks * 8)
        y = 8 + 26 * math.sin(math.pi * ((x / (W / hooks)) % 1))
        c = cols[k % 4]
        d.rectangle([x - 5, y, x + 5, y + 12], fill=(70, 80, 72))
        d.ellipse([x - 11, y + 9, x + 11, y + 41], fill=c)
        d.ellipse([x - 5, y + 14, x + 1, y + 24], fill=(255, 255, 255, 150))
    im.save(OUT / 'deco_lights.png')
    # Snowdrift on a pine band (bottom 0.5 in): soft mounds with a pale blue shadow
    im = Image.new('RGBA', (W, 75), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 45, W, 75], fill=(22, 74, 44))
    rnd = random.Random(4)
    x = -60
    while x < W + 60:
        r = rnd.randint(60, 120)
        d.ellipse([x - r, 30, x + r, 30 + 2 * 34], fill=(214, 226, 236))
        d.ellipse([x - r + 6, 26, x + r - 6, 26 + 2 * 30], fill=(255, 255, 255))
        x += rnd.randint(110, 190)
    d.rectangle([0, 62, W, 75], fill=(22, 74, 44))
    im.save(OUT / 'deco_drift.png')
    # Falling snow for the dark slides (cover, unlock and teacher slides): transparent, flakes of three sizes
    im = Image.new('RGBA', (W, 1125), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for _ in range(420):
        x, y, r = rnd.uniform(0, W), rnd.uniform(0, 1125), rnd.choice([2, 2, 3, 3, 4, 6])
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, rnd.randint(110, 230)))
    im.save(OUT / 'deco_snowfall.png')


def main():
    OUT.mkdir(exist_ok=True)
    decorations()
    bg, snow = load(BACKGROUND), load('Snow.png')
    dog, words = animal_layer(), words_layer()

    card = bg.convert('RGBA')
    card.alpha_composite(dog)
    nosnow = card.convert('RGB')
    snowy = screen(nosnow, snow).convert('RGBA')
    snowy.alpha_composite(words)
    final = snowy.convert('RGB')
    save(final, 'card_final.jpg')
    save(wow_card(bg, snow, dog), 'card_wow.jpg')   # the cover: every ★ touch
    save(nosnow, 'card_nosnow.jpg')
    save(screen(nosnow, snow), 'card_snow.jpg')
    save(snow, 'snow_black.jpg')
    # Normal blend: the snow file just covers the card
    save(snow, 'card_snow_normal.jpg')
    # Two moods (★ Grade): Candlelight-ish warm and Crisp_Winter-ish cold
    save(grade(final, (40, 14, 0), (255, 214, 150), 0.32, 1.15), 'card_warm.jpg')
    save(grade(final, (5, 20, 45), (225, 238, 255), 0.30, 0.8), 'card_cold.jpg')

    # The layer mask: the photo, its mask, what you see
    d = load(ANIMAL)
    m = animal_mask().resize(d.size, Image.LANCZOS)
    save(d, 'animal_photo.jpg')
    save(m.convert('RGB'), 'animal_mask.jpg')
    cut = checker(d.size, 60)
    cut.paste(d, (0, 0), m)
    save(cut, 'animal_cut.jpg')

    # The stack, pulled apart: bottom first
    ex = exploded([bg, dog, snow, words])   # Snow.png is a black photo until it is set to Screen
    ex.convert('RGB').save(OUT / 'layers_exploded.jpg', quality=88)
    print('wrote', sorted(p.name for p in OUT.iterdir()))


if __name__ == '__main__':
    main()
