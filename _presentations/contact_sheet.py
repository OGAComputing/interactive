"""Contact sheet: every slide of a deck as a small picture on one page (ppt-guidelines.md §9, "Checking the look").

  python contact_sheet.py Y8_Data_Representation/L3_Hexadecimal.pptx [more.pptx|.pdf ...] [--slides 6,8] [--out sheet.png]

Seen this small, a generic deck shows itself: the same slide over and over, a headline you can't read, no sign of the
unit's signature device. Each deck is one block of rows with its name above it, so several decks (three preview looks,
or one teaching slide from every unit with --slides) can be compared side by side. A .pptx is turned into a PDF with
LibreOffice first (soffice on PATH, else its usual Windows install; hidden slides are left out, as in the PDF).
--slides takes page numbers of that PDF, counted from 1. The sheet goes to the system temp folder unless --out says where; the path is printed.
"""
import os, shutil, subprocess, sys, tempfile

import pypdfium2 as pdfium
from PIL import Image, ImageDraw, ImageFont

THUMB_W, COLS, GAP, LABEL = 400, 6, 14, 30
SOFFICE = shutil.which('soffice') or r'C:\Program Files\LibreOffice\program\soffice.exe'


def to_pdf(path, tmp):
    if path.lower().endswith('.pdf'):
        return path
    subprocess.run([SOFFICE, '--headless', '--convert-to', 'pdf', '--outdir', tmp, path],
                   check=True, capture_output=True)
    return os.path.join(tmp, os.path.splitext(os.path.basename(path))[0] + '.pdf')


def thumbs(pdf, pick):
    doc = pdfium.PdfDocument(pdf)
    out = []
    for i in range(len(doc)):
        if pick and i + 1 not in pick:
            continue
        page = doc[i]
        img = page.render(scale=THUMB_W / page.get_width()).to_pil().convert('RGB')
        out.append((i + 1, img))
        page.close()
    doc.close()   # else Windows can't delete the temporary PDF
    return out


def main(args):
    out = args[args.index('--out') + 1] if '--out' in args else None
    pick = {int(n) for n in args[args.index('--slides') + 1].split(',')} if '--slides' in args else None
    decks = [a for a in args if a.lower().endswith(('.pptx', '.pdf')) and a != out]
    if not decks:
        sys.exit(__doc__)
    try:
        font = ImageFont.truetype('segoeui.ttf', 18)
    except OSError:
        font = ImageFont.load_default()
    blocks = []
    with tempfile.TemporaryDirectory() as tmp:
        for d in decks:
            blocks.append((os.path.basename(d), thumbs(to_pdf(d, tmp), pick)))
    th = max(img.height for _, t in blocks for _, img in t)
    cols = min(COLS, max(len(t) for _, t in blocks))
    height = sum(LABEL + -(-len(t) // cols) * (th + LABEL + GAP) for _, t in blocks) + GAP
    sheet = Image.new('RGB', (GAP + cols * (THUMB_W + GAP), height), 'white')
    draw = ImageDraw.Draw(sheet)
    y = GAP
    for name, t in blocks:
        draw.text((GAP, y), name, fill='black', font=font)
        y += LABEL
        for k, (no, img) in enumerate(t):
            x = GAP + (k % cols) * (THUMB_W + GAP)
            yy = y + (k // cols) * (th + LABEL + GAP)
            sheet.paste(img, (x, yy))
            draw.rectangle([x - 1, yy - 1, x + img.width, yy + img.height], outline='#999999')
            draw.text((x, yy + img.height + 4), str(no), fill='#444444', font=font)
        y += -(-len(t) // cols) * (th + LABEL + GAP)
    out = out or os.path.join(tempfile.gettempdir(),
                              (os.path.splitext(blocks[0][0])[0] if len(blocks) == 1 else 'decks') + '_sheet.png')
    sheet.save(out)
    print(out)


if __name__ == '__main__':
    main(sys.argv[1:])
