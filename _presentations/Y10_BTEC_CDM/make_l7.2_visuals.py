"""Pictures for the 7.2 deck, saved in images/ (git-ignored): python make_l7.2_visuals.py
 - one photo cropped two ways (Planet Earth II's iguana, with and without the snake)
 - the rule of thirds: where the eye goes with Feathers in the middle, then a third across (as on the page)
 - which one follows the rule? (three crops of Wallace)
 - a PSD's layers and a JPG's one flat layer
 - three close-ups of the Crop tool, cut from screenshots of the page's own drawing (l72_ps_*_full.png)"""
import os
from PIL import Image, ImageDraw, ImageFont
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'images')
W, H = 1280, 720
src = lambda f: Image.open(os.path.join(D, f)).convert('RGB')
save = lambda im, f: im.save(os.path.join(D, f), quality=92)

def crop(im, x, y, w):
    """A 16:9 crop: x, y, w as shares of the picture."""
    px, py, pw = x * im.width, y * im.height, w * im.width
    assert px + pw <= im.width + 1 and py + pw * 9 / 16 <= im.height + 1, (x, y, w)
    return im.crop((int(px), int(py), int(px + pw), int(py + pw * 9 / 16))).resize((W, H), Image.LANCZOS)

def lines(im):
    d = ImageDraw.Draw(im)
    for k in (1, 2):
        x = W * k // 3
        d.rectangle((x - 7, 0, x + 7, H), fill='black'); d.rectangle((x - 5, 0, x + 5, H), fill='white')
    return im

ig = src('planet_earth_ii_iguana.jpg')
save(crop(ig, 0.52, 0.625, 0.35), 'l72_iguana_alone.jpg')
save(crop(ig, 0.28, 0.38, 0.60), 'l72_iguana_snake.jpg')

def eye(im, third):
    """Where the eye goes: a ring on his face, then equal gaps (the middle) or an arrow into the gap (a third across)."""
    d, cy = ImageDraw.Draw(im), 330
    for col, w in (('black', 26), ('#FFD34D', 14)):
        e = (w - 14) // 2   # the black edge is a little bigger all round
        cx = W // 3 if third else W // 2
        fx = cx - 35   # his eyes sit a little left of the middle of his face
        d.ellipse((fx - 125 - e, cy - 125 - e, fx + 125 + e, cy + 125 + e), outline=col, width=w)
        if third:
            d.line((cx + 150, cy, 1000, cy), fill=col, width=w)
            d.line((940, cy - 60, 1004, cy, 940, cy + 60), fill=col, width=w, joint='curve')
        else:
            for x0, x1 in ((50, 430), (850, 1230)): d.line((x0, 650, x1, 650), fill=col, width=w)
    if third: d.text((1130, cy), '?', font=ImageFont.truetype('arialbd.ttf', 260), fill='#FFD34D', stroke_width=8, stroke_fill='black', anchor='mm')
    return im
cell = src('wallace_gromit_cell.jpg')
for name, x in (('middle', 0.257), ('third', 0.34)):
    pic = crop(cell, x, 0.05, 0.5)
    save(pic, f'l72_eye_{name}_plain.jpg'); save(eye(pic.copy(), name == 'third'), f'l72_eye_{name}.jpg')

wal = src('wallace_gromit_wallace_scared.jpg')
for name, x in (('edge', 0.0), ('line', 0.132), ('middle', 0.228)):
    save(lines(crop(wal, x, 0.02, 0.62)), f'l72_which_{name}.jpg')

army = src('wallace_gromit_army.jpg')   # the cover: an upright piece of the still
save(army.crop((740, 0, 1456, 960)), 'l72_cover.jpg')

# PSD: three sheets apart; JPG: one flat sheet
lounge = src('wallace_gromit_lounge.jpg').resize((560, 280), Image.LANCZOS)
def sheet(pic, dx=200):
    """A layer seen at a slant: each row is shifted along."""
    out = Image.new('RGBA', (pic.width + dx, pic.height), (0, 0, 0, 0))
    return pic.convert('RGBA').transform(out.size, Image.AFFINE, (1, dx / pic.height, -dx, 0, 1, 0), Image.BICUBIC)
def frame(pic):
    ImageDraw.Draw(pic).rectangle((0, 0, pic.width - 1, pic.height - 1), outline='#16161A', width=6); return pic
words = Image.new('RGBA', (560, 280), (255, 255, 255, 150))
ImageDraw.Draw(words).text((280, 140), 'TITLE', font=ImageFont.truetype('arialbd.ttf', 110), fill='#C8321A', anchor='mm')
tint = Image.new('RGBA', (560, 280), (31, 95, 173, 130))
psd = Image.new('RGB', (W, H), '#F4EFE6')
for pic, y in ((lounge.copy(), 400), (tint, 220), (words, 40)):
    s = sheet(frame(pic)); psd.paste(s, (260, y), s)
save(psd, 'l72_psd.png')
jpg = Image.new('RGB', (W, H), '#F4EFE6')
flat = Image.alpha_composite(Image.alpha_composite(lounge.convert('RGBA'), tint), Image.composite(words, Image.new('RGBA', words.size, (0, 0, 0, 0)), words.split()[3].point(lambda a: 255 if a > 200 else 0)))
s = sheet(frame(flat)); jpg.paste(s, (260, 220), s)
save(jpg, 'l72_jpg.png')

# The Crop tool: boxes on the drawing's 1082 × 868 grid
for name, (x, y, w) in (('ratio', (48, 26, 330)), ('overlay', (470, 26, 330)), ('box', (130, 330, 540))):
    im = src(f'l72_ps_{name}_full.png'); k = im.width / 1082
    save(im.crop((int(x * k), int(y * k), int((x + w) * k), int((y + w * 9 / 16) * k))).resize((W, H), Image.LANCZOS), f'l72_ps_{name}.png')
