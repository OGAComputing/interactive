"""Make a cream "readable" copy of a built lesson deck (ppt-guidelines.md §9 Readability standard).

The original .pptx is only read. The copy gets:
  * dark slide backgrounds, cards and code panels recoloured light (output panels and story terminals stay dark);
  * every text run checked against what is behind it, and swapped for a darker (or, on a dark panel, lighter)
    colour from the standard's table if it is under 4.5:1;
  * borders and arrows darkened to at least 3:1; green outlines and arrows dashed, green answers ticked, and
    "the gold line" called "the shaded line" (colour is never the only signal); italics removed from slides (notes keep theirs);
  * the dark-only station art (frost, static, cracks) made invisible, so only edge decoration remains.

  python make_readable.py <in.pptx> <out.pptx>
"""
import re, sys, zipfile
from lxml import etree

NS = {'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
      'p': 'http://schemas.openxmlformats.org/presentationml/2006/main'}
A = '{%s}' % NS['a']
EMU = 914400

CREAM, CARD, CODE, INK = 'FAF6EC', 'F1EADB', 'EFEAE0', '1E1E24'
FILL = {  # dark-theme fill -> light fill (keys: Station Zero kit colours)
    '1E1E24': CREAM, '141418': CREAM, 'F5F5F3': CREAM, 'FFFFFF': CARD, 'E9E8E4': CARD,
    '2A2A32': CARD, '111115': CODE, '2B2618': 'F6E3B0', '3A3A44': 'C9BFA8',
}
KEEP_DARK = {'0A0A0D', '0D1310'}  # program output and story terminals: they show a screen
LINE = {'3A3A44': 'A39880', 'D6D5D0': 'A39880', 'D8A73D': '8A5A00', 'A9A9B4': '6B675F', '6E6E7A': '6B675F',
        'E69F00': 'A04F00', '56B4E9': '0B5F8F', '7FD99A': '1B6E35', 'FF6B6B': 'B3261E'}
DARKER = {  # text colour on a light background
    'F5F5F3': INK, 'FFFFFF': INK, 'E8E6E3': INK, 'A9A9B4': '55524C', '6E6E7A': '5F5B53', '8A8A93': '5F5B53',
    'D8A73D': '8A5A00', 'E69F00': '8C4400', '56B4E9': '0A5585', 'C8E4FF': '0A5585', 'E8C878': '6B2C91',
    '7FD99A': '1B6E35', 'FF6B6B': 'B3261E',
}
LIGHTER = {'6E6E7A': 'A9A9B4', '8A8A93': 'B4B4BE'}  # text colour on a dark panel


def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def ratio(a, b):
    x, y = lum(a), lum(b)
    return (max(x, y) + 0.05) / (min(x, y) + 0.05)


def blend(fg, bg, alpha):
    f = [int(fg[i:i + 2], 16) for i in (0, 2, 4)]
    b = [int(bg[i:i + 2], 16) for i in (0, 2, 4)]
    return ''.join('%02X' % round(f[i] * alpha + b[i] * (1 - alpha)) for i in range(3))


def clr(parent):
    """The srgbClr element of parent's solidFill child, or None."""
    if parent is None:
        return None
    return parent.find('a:solidFill/a:srgbClr', NS)


def alpha(c):
    a = c.find('a:alpha', NS)
    return int(a.get('val')) / 100000 if a is not None else 1.0


def recolor_fill(c):
    if c is not None:
        v = c.get('val').upper()
        if v in FILL and v not in KEEP_DARK:
            c.set('val', FILL[v])


def fix_text(c, bg):
    """Make a run colour reach 4.5:1 on bg."""
    v = c.get('val').upper()
    if ratio(v, bg) >= 4.5:
        return
    table = LIGHTER if lum(bg) < 0.18 else DARKER
    cand = [table.get(v), INK if lum(bg) >= 0.18 else 'F5F5F3']
    for n in cand:
        if n and ratio(n, bg) >= 4.5:
            c.set('val', n)
            return


def fix_line(c, bg):
    v = c.get('val').upper()
    if v in LINE and ratio(v, bg) < 3:
        c.set('val', LINE[v])


def xfrm(sp):
    off, ext = sp.find('.//a:xfrm/a:off', NS), sp.find('.//a:xfrm/a:ext', NS)
    if off is None or ext is None:
        return None
    return (int(off.get('x')) / EMU, int(off.get('y')) / EMU, int(ext.get('cx')) / EMU, int(ext.get('cy')) / EMU)


def behind(shapes, rect, bg):
    if not rect:
        return bg
    cx, cy = rect[0] + rect[2] / 2, rect[1] + rect[3] / 2
    for (x, y, w, h), col in reversed(shapes):
        if x <= cx <= x + w and y <= cy <= y + h:
            return col
    return bg


def grow_panel(panels, rect):
    """A text line that starts inside a dark panel but runs past its bottom (a story log longer than its box):
    on charcoal nobody saw it, on cream it would be light text on cream. Stretch the panel to hold it."""
    x, y, w, h = rect
    for sp, (px, py, pw, ph) in panels:
        bottom = py + ph
        if px - 0.05 <= x <= px + pw and py <= y < bottom - 0.1 and y + h > bottom + 0.02:
            ext = sp.find('.//a:xfrm/a:ext', NS)
            new = y + h + 0.2 - py
            if new > int(ext.get('cy')) / EMU:
                ext.set('cy', str(int(new * EMU)))
                panels[panels.index((sp, (px, py, pw, ph)))] = (sp, (px, py, pw, new))


GREEN = {'1B6E35', '7FD99A'}
# words that name a colour the reader may not see: the band is what carries it now
RENAME = [(re.compile(r'\b([Tt])he gold (line|bar)\b'), r'\1he shaded \2')]


def dash_line(ln):
    """A green outline or arrow ("runs next", the jump) is dashed, so it differs from the solid gold one
    without colour: dark gold and dark green look alike with red-green colour blindness."""
    for old in ln.findall('a:prstDash', NS):
        ln.remove(old)
    d = etree.Element(A + 'prstDash', val='dash')
    fill = ln.find('a:solidFill', NS)
    fill.addnext(d)   # schema order: fill, prstDash, join, head/tail ends


def tick_green(txb):
    """An answer shown in green (recap answers) also gets a tick. True/False words already say it."""
    for p in txb.iter(A + 'p'):
        runs = [r for r in p.findall('a:r', NS) if ''.join(r.itertext()).strip()]
        if not runs:
            continue
        c = clr(runs[0].find('a:rPr', NS))
        t = runs[0].find('a:t', NS)
        if (c is not None and c.get('val').upper() in GREEN and t is not None
                and not re.match(r'\s*(True|False)|\s*[✓✗]', t.text or '')):
            t.text = '✓ ' + t.text


def rename_colours(x):
    for t in x.iter(A + 't'):
        if t.text:
            for rx, rep in RENAME:
                t.text = rx.sub(rep, t.text)


def page_bg(x):
    c = x.find('.//p:cSld/p:bg/p:bgPr/a:solidFill/a:srgbClr', NS)
    return c


def convert_slide(x, inherited_bg):
    c = page_bg(x)
    recolor_fill(c)
    bg = c.get('val') if c is not None else inherited_bg
    shapes, dark_panels = [], []
    tree = x.find('.//p:cSld/p:spTree', NS)
    for sp in tree.iter('{%s}sp' % NS['p'], '{%s}pic' % NS['p'], '{%s}graphicFrame' % NS['p'],
                        '{%s}cxnSp' % NS['p']):
        tag = etree.QName(sp).localname
        name = sp.find('.//p:cNvPr', NS).get('name') or ''
        rect = xfrm(sp)
        if tag == 'pic':
            # dark-only art: hidden (kept, so animation ids stay valid); the alarm edge glow softened on cream
            amt = 0 if re.search(r'station (frost|static|cracks)', name) else 40000 if 'station edge' in name else None
            blip = sp.find('.//a:blip', NS)
            if amt is not None and blip is not None:
                for old in blip.findall('a:alphaModFix', NS):
                    blip.remove(old)
                etree.SubElement(blip, A + 'alphaModFix').set('amt', str(amt))
            continue
        if tag == 'graphicFrame':
            for tc in sp.iter(A + 'tc'):
                tcpr = tc.find('a:tcPr', NS)
                f = clr(tcpr)
                recolor_fill(f)
                cbg = blend(f.get('val'), bg, alpha(f)) if f is not None else bg
                for ln in (tcpr.iter(A + 'srgbClr') if tcpr is not None else []):
                    if ln.getparent().getparent().tag != A + 'tcPr':  # a border, not the fill
                        fix_line(ln, cbg)
                for r in tc.iter(A + 'rPr'):
                    c = clr(r)
                    if c is not None:
                        fix_text(c, cbg)
                    r.attrib.pop('i', None)
            continue
        spPr = sp.find('p:spPr', NS)
        f = clr(spPr)
        was = f.get('val').upper() if f is not None else None
        recolor_fill(f)
        if was == '2B2618' and spPr is not None:
            # a fixed highlighted line (codePanel hl): pale gold alone is ~1.1:1 on the panel, so give it the border too
            for old in spPr.findall('a:ln', NS):
                spPr.remove(old)
            ln = etree.SubElement(spPr, A + 'ln', w='38100')
            etree.SubElement(etree.SubElement(ln, A + 'solidFill'), A + 'srgbClr', val='6E4700')
        if f is not None and f.get('val').upper() == 'D8A73D' and alpha(f) < 1:
            # the "this line runs" band: a light fill can't stand out from a light panel (about 1.2:1), so the
            # band is carried by a thick dark-gold border (6.8:1 on the code panel) and the tint is only a cue
            f.find('a:alpha', NS).set('val', '25000')
            ln = spPr.find('a:ln', NS)
            if ln is not None and clr(ln) is not None:
                clr(ln).set('val', '6E4700')
                ln.set('w', str(max(int(ln.get('w') or 0), 38100)))   # at least 3pt
        if f is not None and f.get('val').upper() in KEEP_DARK and rect:
            dark_panels.append((sp, rect))
        elif rect and sp.find('p:txBody', NS) is not None:
            grow_panel(dark_panels, rect)
        under = behind(shapes, rect, bg)
        own = None
        if f is not None and rect:
            own = blend(f.get('val'), under, alpha(f))
            shapes.append((rect, own))
        ln = clr(spPr.find('a:ln', NS)) if spPr is not None else None
        if ln is not None:
            fix_line(ln, under)
            if ln.get('val').upper() in GREEN:
                dash_line(spPr.find('a:ln', NS))
        txb = sp.find('p:txBody', NS)
        if txb is None:
            continue
        tbg = own or under
        tick_green(txb)
        for r in txb.iter(A + 'rPr', A + 'endParaRPr', A + 'defRPr'):
            c = clr(r)
            if c is not None:
                fix_text(c, tbg)
            r.attrib.pop('i', None)
    return x


def convert_master(x):
    """Layouts and masters: background, and the colours of the title, footer and slide number placeholders."""
    c = page_bg(x)
    recolor_fill(c)
    bg = c.get('val') if c is not None else None
    if bg:
        for r in x.iter(A + 'rPr', A + 'defRPr', A + 'endParaRPr'):
            cc = clr(r)
            if cc is not None:
                fix_text(cc, bg)
    return bg


def main(src, out):
    zin = zipfile.ZipFile(src)
    files = {n: zin.read(n) for n in zin.namelist()}
    layout_bg = {}
    for n in list(files):
        if re.match(r'ppt/(slideLayouts|slideMasters)/slide(Layout|Master)\d+\.xml$', n):
            x = etree.fromstring(files[n])
            layout_bg[n.split('/')[-1]] = convert_master(x)
            files[n] = etree.tostring(x, xml_declaration=True, encoding='UTF-8', standalone=True)
    for n in list(files):
        if re.match(r'ppt/notesSlides/notesSlide\d+\.xml$', n):
            x = etree.fromstring(files[n])
            rename_colours(x)
            files[n] = etree.tostring(x, xml_declaration=True, encoding='UTF-8', standalone=True)
    master_bg = next((v for k, v in layout_bg.items() if k.startswith('slideMaster') and v), CREAM)
    for n in list(files):
        if re.match(r'ppt/slides/slide\d+\.xml$', n):
            rels = etree.fromstring(files[n.replace('slides/', 'slides/_rels/') + '.rels'])
            lay = [r.get('Target').split('/')[-1] for r in rels if r.get('Type').endswith('/slideLayout')][0]
            x = etree.fromstring(files[n])
            convert_slide(x, layout_bg.get(lay) or master_bg)
            rename_colours(x)
            files[n] = etree.tostring(x, xml_declaration=True, encoding='UTF-8', standalone=True)
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for info in zin.infolist():  # same order, so [Content_Types].xml stays first
            z.writestr(info.filename, files[info.filename])
    print('wrote', out)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
