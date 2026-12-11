"""Makes the pictures for the 6.3 deck's dual-coded slides (build_L6.3.cjs), into images/ (git-ignored):

  l63_shelf.jpg             four real covers on two shelves, for "Two seconds on the shelf"
  l63_rule_*.png            one diagram per layout rule (alignment, contrast, white space, proximity)
  l63_blocky.png / l63_curly.png   the same words in blocky capitals and in curly joined-up script
  l63_serif.png             serif vs sans serif letters with the feet circled, over the two title crops
  l63_size/spacing/lines/read.png  font size, letter spacing, line height and readability, each shown
  l63_moods_calm.jpg / l63_moods_exciting.jpg   the astronaut cover made two ways (Task 4's model)

Run from anywhere:  python make_l6.3_visuals.py   (needs Pillow; Lato and Lora from install_fonts.ps1)
"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(HERE, 'images')
WINF = r'C:\Windows\Fonts'
USERF = os.path.join(os.environ.get('LOCALAPPDATA', ''), r'Microsoft\Windows\Fonts')

PAPER, PAPER2, INK, RED, GREY = (244, 239, 230), (232, 225, 212), (22, 22, 26), (200, 50, 26), (95, 90, 82)


def font(name, size):
    for d in (USERF, WINF):
        p = os.path.join(d, name)
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    raise SystemExit(f'Font missing: {name} (run install_fonts.ps1)')


LATO = lambda s: font('Lato-Regular.ttf', s)
LATOB = lambda s: font('Lato-Bold.ttf', s)
LORA = lambda s: font('Lora[wght].ttf', s)
IMPACT = lambda s: font('impact.ttf', s)
SCRIPT = lambda s: font('segoesc.ttf', s)
BLACK = lambda s: font('ariblk.ttf', s)


def save(im, name):
    p = os.path.join(IMG, name)
    im.save(p, quality=90) if name.endswith('.jpg') else im.save(p)
    print('wrote', p)


def centre_text(d, box, txt, f, fill, spacing=0):
    """Draw txt centred in box; spacing = extra pixels between letters."""
    x0, y0, x1, y1 = box
    widths = [d.textlength(c, font=f) for c in txt]
    w = sum(widths) + spacing * (len(txt) - 1)
    asc, desc = f.getmetrics()
    x, y = x0 + (x1 - x0 - w) / 2, y0 + (y1 - y0 - asc - desc) / 2
    for c, cw in zip(txt, widths):
        d.text((x, y), c, font=f, fill=fill)
        x += cw + spacing


def fit(path, w, h):
    return ImageOps.fit(Image.open(path).convert('RGB'), (w, h), Image.LANCZOS)


# ── Two seconds on the shelf: four covers in a row ──
def shelf():
    names = ['beano_2026.jpg', 'f1_25_cover.jpg', 'the_wild_robot_2024.jpg', 'wicked_2024.jpg']
    cw, ch, g = 300, 420, 24
    im = Image.new('RGB', (2 * cw + 3 * g, 2 * (ch + g + 24) + g), PAPER2)
    d = ImageDraw.Draw(im)
    for i, n in enumerate(names):
        x, y = g + (i % 2) * (cw + g), g + (i // 2) * (ch + g + 24)
        im.paste(fit(os.path.join(IMG, n), cw, ch), (x, y))
        d.rectangle([0, y + ch, im.width, y + ch + 24], fill=(120, 96, 70))   # a shelf under each row
    save(im, 'l63_shelf.jpg')


# ── Layout rules: one diagram each, in the deck's paper / ink / red ──
def rules():
    W, H = 720, 840
    px, py, pw, ph = 160, 30, 400, 780   # a portrait "cover" on the grey ground

    def page():
        im = Image.new('RGB', (W, H), PAPER2)
        d = ImageDraw.Draw(im)
        d.rectangle([px, py, px + pw, py + ph], fill=(255, 255, 255), outline=INK, width=4)
        return im, d

    bar = lambda d, x, y, w, h=28, c=(150, 145, 135): d.rectangle([x, y, x + w, y + h], fill=c)
    # Alignment: lines sharing one left edge, with the edge drawn in red
    im, d = page()
    for i, w in enumerate([290, 220, 270, 180, 250, 210, 260]):
        bar(d, px + 40, py + 60 + i * 100, w)
    d.line([px + 40, py + 30, px + 40, py + ph - 30], fill=RED, width=6)
    save(im, 'l63_rule_align.png')
    # Contrast: one big red block among small grey lines
    im, d = page()
    d.rectangle([px + 30, py + 50, px + pw - 30, py + 330], fill=RED)
    centre_text(d, (px + 30, py + 50, px + pw - 30, py + 330), 'BIG', BLACK(120), (255, 255, 255))
    for i in range(7):
        bar(d, px + 40, py + 400 + i * 52, 170 + (i % 3) * 60, 22)
    save(im, 'l63_rule_contrast.png')
    # White space: one small thing with lots of empty space round it
    im, d = page()
    d.rectangle([px + 160, py + 520, px + 240, py + 600], fill=INK)
    bar(d, px + 140, py + 620, 120, 18, INK)
    save(im, 'l63_rule_white.png')
    # Proximity: three small things grouped in one corner, outlined in red
    im, d = page()
    bar(d, px + 40, py + 50, 320, 80)
    for i in range(3):
        bar(d, px + 225, py + 610 + i * 45, 120 - i * 25, 26, INK)
    d.rectangle([px + 205, py + 590, px + pw - 20, py + 750], outline=RED, width=6)
    save(im, 'l63_rule_prox.png')


# ── Same words, different feel ──
def words():
    W, H = 1400, 560
    im = Image.new('RGB', (W, H), INK)
    d = ImageDraw.Draw(im)
    centre_text(d, (0, 80, W, 300), 'SEE YOU', IMPACT(200), (255, 210, 40))
    centre_text(d, (0, 280, W, 500), 'SATURDAY!', IMPACT(200), (255, 210, 40))
    save(im, 'l63_blocky.png')
    im = Image.new('RGB', (W, H), (255, 255, 255))
    d = ImageDraw.Draw(im)
    centre_text(d, (0, 70, W, 290), 'See you', SCRIPT(150), (150, 60, 110))
    centre_text(d, (0, 270, W, 490), 'Saturday!', SCRIPT(150), (150, 60, 110))
    save(im, 'l63_curly.png')


# ── Serif vs sans serif: feet circled, then the two real titles ──
def serif():
    W, H = 920, 1000
    im = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(im)
    for x0, f, lab in [(0, LORA(330), 'Serif'), (W // 2, LATO(330), 'Sans serif')]:
        box = (x0, 10, x0 + W // 2, 420)
        centre_text(d, box, 'T', f, INK)
        centre_text(d, (x0, 420, x0 + W // 2, 480), lab, LATOB(46), INK)
    # circle the serif T's feet: measure the glyph to find its corners
    f = LORA(330)
    l, t, r, b = d.textbbox((0, 0), 'T', font=f)
    asc, desc = f.getmetrics()
    ox = (W // 2 - d.textlength('T', font=f)) / 2
    oy = 10 + (410 - asc - desc) / 2
    L, T, R, B = ox + l, oy + t, ox + r, oy + b
    cx = (L + R) / 2
    for (x, y) in [(L + 12, T + 40), (R - 12, T + 40), (cx, B - 8)]:
        d.ellipse([x - 42, y - 42, x + 42, y + 42], outline=RED, width=7)
    centre_text(d, (0, 470, W // 2, 520), 'small feet', LATO(36), RED)
    centre_text(d, (W // 2, 470, W, 520), 'plain ends', LATO(36), GREY)
    # the two real titles
    dragon = Image.open(os.path.join(IMG, 'how_to_train_your_dragon_2025.jpg')).convert('RGB')
    w, h = dragon.size
    dragon = dragon.crop((int(w * 0.05), int(h * 0.235), int(w * 0.72), int(h * 0.345)))
    sup = Image.open(os.path.join(IMG, 'superman_2025.jpg')).convert('RGB')
    w, h = sup.size
    sup = sup.crop((int(w * 0.05), int(h * 0.82), int(w * 0.95), int(h * 0.89)))
    y = 560
    for pic, lab in [(dragon, 'How to Train Your Dragon (2025): serif'), (sup, 'Superman (2025): sans serif')]:
        pic = pic.resize((W - 40, int(pic.height * (W - 40) / pic.width)), Image.LANCZOS)
        im.paste(pic, (20, y))
        y += pic.height + 8
        d.text((20, y), lab, font=LATOB(32), fill=INK)
        y += 60
    save(im, 'l63_serif.png')


# ── Font size, letter spacing, line height, readability: each shown wrong-ish and right ──
def sizes():
    W, H = 720, 840
    im = Image.new('RGB', (W, H), (255, 255, 255))
    d = ImageDraw.Draw(im)
    centre_text(d, (0, 80, W, 480), 'GOAL!', BLACK(150), INK)
    centre_text(d, (0, 560, W, 700), 'goal!', LATO(36), INK)
    save(im, 'l63_size.png')
    im = Image.new('RGB', (W, H), (255, 255, 255))
    d = ImageDraw.Draw(im)
    centre_text(d, (0, 100, W, 380), 'SPACE', LATOB(110), INK, spacing=-4)
    centre_text(d, (0, 460, W, 740), 'SPACE', LATOB(110), INK, spacing=55)
    save(im, 'l63_spacing.png')
    im = Image.new('RGB', (W, H), (255, 255, 255))
    d = ImageDraw.Draw(im)
    f = LATO(52)
    for i, ln in enumerate(['Lines too close', 'crash into each', 'other.']):
        d.text((50, 80 + i * 44), ln, font=f, fill=INK)
    d.line([30, 400, W - 30, 400], fill=GREY, width=3)
    for i, ln in enumerate(['Lines with room', 'are easy to', 'follow.']):
        d.text((50, 470 + i * 90), ln, font=f, fill=INK)
    save(im, 'l63_lines.png')
    im = Image.new('RGB', (W, H), INK)
    d = ImageDraw.Draw(im)
    im.paste(fit(os.path.join(IMG, 'photo_bank_cutouts', 'meerkat.jpg'), W, H // 2), (0, 0))
    centre_text(d, (0, 0, W, H // 2), 'hard to read from far away', LATO(30), (170, 140, 100))
    centre_text(d, (0, H // 2, W, H), 'EASY TO READ', BLACK(64), (255, 255, 255))
    save(im, 'l63_read.png')


# ── Depth of field: shallow (cheetah) over deep (Aldrin on the Moon) ──
def dof():
    W = 920
    im = Image.new('RGB', (W, 1000), PAPER)
    d = ImageDraw.Draw(im)
    im.paste(ImageOps.fit(Image.open(os.path.join(IMG, 'photo_bank_cutouts', 'cheetah.jpg')).convert('RGB'), (W, 380), Image.LANCZOS, centering=(0.5, 0.1)), (0, 0))
    d.text((10, 385), 'Shallow: only the cheetah is sharp', font=LATOB(36), fill=INK)
    moon = Image.open(os.path.join(IMG, 'aldrin_apollo_11.jpg')).convert('RGB')
    im.paste(ImageOps.fit(moon, (W, 480), Image.LANCZOS, centering=(0.5, 0.1)), (0, 450))
    d.text((10, 945), 'Deep: everything is sharp', font=LATOB(36), fill=INK)
    save(im, 'l63_dof.png')


# ── One cover, two moods: the Task 4 astronaut, calm and exciting ──
def zoom_blur(im, steps=12, amount=0.12):
    acc = im.copy()
    w, h = im.size
    for i in range(1, steps):
        s = 1 + amount * i / steps
        big = im.resize((int(w * s), int(h * s)), Image.BILINEAR)
        l, t = (big.width - w) // 2, (big.height - h) // 2
        acc = Image.blend(acc, big.crop((l, t, l + w, t + h)), 1 / (i + 1))
    return acc


def moods():
    W, H = 840, 1188   # A4 shape
    photo = Image.open(os.path.join(IMG, 'photo_bank_cutouts', 'kid_astronaut_pointing.jpg')).convert('RGB')
    base = ImageOps.fit(photo, (W, H), Image.LANCZOS, centering=(0.5, 0.6))
    lines = ['Is there life on Mars?', '10 stars you can see tonight', 'Build your own rocket']
    # calm: low saturation, cool blue, thin serif masthead with wide letter spacing, lots of space
    calm = ImageEnhance.Color(base).enhance(0.35)
    calm = Image.blend(calm, Image.new('RGB', (W, H), (120, 160, 210)), 0.22)
    calm = ImageEnhance.Brightness(calm).enhance(1.08)
    d = ImageDraw.Draw(calm, 'RGBA')
    d.rectangle([0, 0, W, 250], fill=(236, 241, 247))   # the top band: plain, empty space round the masthead
    centre_text(d, (0, 30, W, 220), 'ORBIT', LORA(120), (30, 50, 80), spacing=40)
    d.rectangle([30, 880, 620, 1110], fill=(236, 241, 247, 225))
    for i, ln in enumerate(lines):
        d.text((50, 900 + i * 70), ln, font=LORA(40), fill=(30, 50, 80))
    save(calm, 'l63_moods_calm.jpg')
    # exciting: high saturation and contrast, a zoom blur faded over the photo, bold sans serif in red and yellow
    hot = ImageEnhance.Contrast(ImageEnhance.Color(base).enhance(1.7)).enhance(1.4)
    hot = Image.blend(hot, zoom_blur(hot), 0.55)
    d = ImageDraw.Draw(hot)
    d.rectangle([0, 0, W, 250], fill=(210, 30, 20))
    centre_text(d, (0, 30, W, 220), 'ORBIT', IMPACT(190), (255, 220, 40), spacing=4)
    for i, ln in enumerate(lines):
        d.text((50, 900 + i * 70), ln.upper(), font=BLACK(36), fill=(255, 220, 40), stroke_width=3, stroke_fill=INK)
    save(hot, 'l63_moods_exciting.jpg')


if __name__ == '__main__':
    shelf(); rules(); words(); serif(); sizes(); dof(); moods()
