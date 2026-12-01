"""Before-and-after example for Lesson 5.2's ★ Photoshop task ("Who was left out?").

Imitates what students do, on a different cover from theirs (Match of the Day magazine, not FIFA 23: a kids' football magazine whose cover
is all Premier League men), so they see the goal
without a copy to trace:
  1. a person who was left out, from the Photo Bank (woman_pointing_up.jpg: big curly hair, the case Select and
     Mask is for), cut out with a soft, refined edge, as Select › Subject + Select and Mask → Layer Mask gives
  2. sized and placed in front, standing on the cover's bottom edge like a cover star (Ctrl+T)
The cut-out here is a colour key on the plain grey wall (the photo was chosen for it), feathered by 2 px.

    python _presentations/Y10_BTEC_CDM/make_leftout_example.py

Reads and writes images/ (git-ignored): leftout_example_before.jpg and leftout_example_after.jpg (for the page),
leftout_example_pair.jpg (before, after and a close-up of the hair, for the deck) and leftout_example_mask.png.
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

IMG = Path(__file__).resolve().parent / 'images'

cover = Image.open(IMG / 'motd_mag.jpg').convert('RGB')
person = Image.open(IMG / 'photo_bank_cutouts' / 'woman_pointing_up.jpg').convert('RGB')

# The wall is light and grey (low saturation); she is darker or more colourful everywhere.
hsv = person.convert('HSV')
_, s, v = hsv.split()
fg_sat = s.point(lambda x: 255 if x > 42 else 0)
fg_dark = v.point(lambda x: 255 if x < 150 else 0)
mask = ImageChops.lighter(fg_sat, fg_dark)
# Close small holes, drop specks, then feather the edge (what the Refine Edge Brush and Smooth/Feather do).
mask = mask.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))
mask = mask.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))
# Fill holes inside her (whites of the eyes, teeth): anything the wall can't reach from the edge is her.
from PIL import ImageDraw
hard = mask.point(lambda x: 255 if x > 128 else 0)
wall = hard.copy()
for xy in [(0, 0), (wall.width - 1, 0), (0, wall.height // 2), (wall.width - 1, wall.height // 2)]:
    if wall.getpixel(xy) == 0:
        ImageDraw.floodfill(wall, xy, 128)
mask = wall.point(lambda x: 0 if x == 128 else 255)
mask = mask.filter(ImageFilter.GaussianBlur(2))
mask.save(IMG / 'leftout_example_mask.png')

# Crop to her (the mask's box), scale her to half the cover's height, and place her bottom right.
box = mask.point(lambda x: 255 if x > 128 else 0).getbbox()
cut = person.crop(box)
cm = mask.crop(box)
h = round(cover.height * 0.5)
w = round(cut.width * h / cut.height)
cut, cm = cut.resize((w, h), Image.LANCZOS), cm.resize((w, h), Image.LANCZOS)
# Her body runs off the bottom of the photo, so she stands on the cover's bottom edge.

before = cover.copy()
after = cover.copy()
after.paste(cut, (cover.width - w + round(w * 0.08), cover.height - h), cm)
before.save(IMG / 'leftout_example_before.jpg', quality=90)
after.save(IMG / 'leftout_example_after.jpg', quality=90)
print('before', before.size, 'after', after.size, 'cut-out', (w, h))

# The deck's slide: before | after | a close-up of her hair, made at 3× from the full-size photo so the edge shows.
from PIL import ImageFont
K = 3
big = cover.resize((cover.width * K, cover.height * K), Image.LANCZOS)
bw, bh = w * K, h * K
big.paste(person.crop(box).resize((bw, bh), Image.LANCZOS), (big.width - bw + round(bw * 0.08), big.height - bh),
          mask.crop(box).resize((bw, bh), Image.LANCZOS))
hx, hy = big.width - bw + round(bw * 0.08) + round(bw * 0.42), big.height - bh
zoom = big.crop((hx, hy, hx + round(bw * 0.5), hy + round(bh * 0.55)))
H = 1100
panels = [cover.resize((round(cover.width * H / cover.height), H), Image.LANCZOS),
          big.resize((round(big.width * H / big.height), H), Image.LANCZOS),
          zoom.resize((round(zoom.width * H / zoom.height), H), Image.LANCZOS)]
gap, lab = 40, 90
pair = Image.new('RGB', (sum(p.width for p in panels) + gap * 2, H + lab), 'white')
d = ImageDraw.Draw(pair)
font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 56)
x = 0
for p, name in zip(panels, ['Before', 'After', 'Close up: her hair']):
    pair.paste(p, (x, 0))
    d.text((x + p.width / 2, H + lab / 2), name, font=font, fill='#16161A', anchor='mm')
    x += p.width + gap
pair.save(IMG / 'leftout_example_pair.jpg', quality=90)
print('pair', pair.size, 'panel widths', [p.width for p in panels])
