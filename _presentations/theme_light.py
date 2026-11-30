"""Light theme pass for a built deck (ppt-guidelines.md §9 Readability standard). Run by the kit's write().

The builders draw in their unit's dark palette; this turns every teaching slide light using a spec of
the unit's own light colours, so each unit keeps its look (Y9 warm cream and gold, Y8 pastel blue and
indigo) while all of them pass the standard:

  * fills recoloured by role (slide, card, code panel, highlight); program output and story terminals stay dark;
  * every text run checked against what is really behind it and swapped for the spec's colour for its role
    (then the ink colour) if it is under 4.5:1; borders and arrows the same at 3:1;
  * the "this line runs" band: a light tint can't stand out from a light code panel, so it gets a thick dark
    border, and a fixed highlighted line too;
  * story slides (layouts named in darkLayouts: title, chapter card, story so far, the hidden teacher slide)
    stay dark: only their text is lightened where it fails;
  * italics removed from slides (notes keep theirs); dark-only station art hidden, the alarm edge softened;
  * a dark panel whose text runs past its bottom (a long story log) is stretched to hold it.

  python theme_light.py <deck.pptx> <spec.json>     (rewrites the deck in place)
"""
import json, re, sys, zipfile
from lxml import etree

NS = {'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
      'p': 'http://schemas.openxmlformats.org/presentationml/2006/main'}
A = '{%s}' % NS['a']
EMU = 914400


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
    return None if parent is None else parent.find('a:solidFill/a:srgbClr', NS)


def alpha(c):
    a = c.find('a:alpha', NS)
    return int(a.get('val')) / 100000 if a is not None else 1.0


def dark(h):
    return lum(h) < 0.18


class Theme:
    def __init__(self, spec):
        up = lambda d: {k.upper(): v.upper() for k, v in d.items()}
        self.fill, self.text, self.line = up(spec['fill']), up(spec['text']), up(spec['line'])
        self.lighter = up(spec.get('lighter', {}))
        self.keep_dark = {k.upper() for k in spec.get('keepDark', [])}
        self.ink, self.paper = spec['ink'].upper(), spec.get('inkOnDark', 'F5F5F3').upper()
        self.band = {k: (v.upper() if isinstance(v, str) else v) for k, v in spec['band'].items()}
        self.hl = spec.get('hlFill', '').upper()
        self.dark_layouts = set(spec.get('darkLayouts', []))
        self.hide = re.compile(spec['hide']) if spec.get('hide') else None
        self.soften = re.compile(spec['soften']) if spec.get('soften') else None

    def recolor_fill(self, c):
        if c is not None:
            v = c.get('val').upper()
            if v in self.fill and v not in self.keep_dark:
                c.set('val', self.fill[v])

    def fix_text(self, c, bg):
        v = c.get('val').upper()
        if ratio(v, bg) >= 4.5:
            return
        cand = [self.lighter.get(v), self.paper] if dark(bg) else [self.text.get(v), self.ink]
        for n in cand:
            if n and ratio(n, bg) >= 4.5:
                c.set('val', n)
                return

    def fix_line(self, c, bg):
        v = c.get('val').upper()
        if ratio(v, bg) < 3:
            n = self.lighter.get(v) if dark(bg) else self.line.get(v)
            if n and ratio(n, bg) >= 3:
                c.set('val', n)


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
    x, y, w, h = rect
    for i, (sp, (px, py, pw, ph)) in enumerate(panels):
        bottom = py + ph
        if px - 0.05 <= x <= px + pw and py <= y < bottom - 0.1 and y + h > bottom + 0.02:
            ext = sp.find('.//a:xfrm/a:ext', NS)
            new = y + h + 0.2 - py
            if new > int(ext.get('cy')) / EMU:
                ext.set('cy', str(int(new * EMU)))
                panels[i] = (sp, (px, py, pw, new))


def page_bg(x):
    return x.find('.//p:cSld/p:bg/p:bgPr/a:solidFill/a:srgbClr', NS)


def set_border(spPr, colour, w=38100):
    for old in spPr.findall('a:ln', NS):
        spPr.remove(old)
    ln = etree.SubElement(spPr, A + 'ln', w=str(w))
    etree.SubElement(etree.SubElement(ln, A + 'solidFill'), A + 'srgbClr', val=colour)


def convert_slide(T, x, bg, keep_dark):
    """keep_dark: a story slide. Fills stay; only failing text and lines are lightened."""
    c = page_bg(x)
    if not keep_dark:
        T.recolor_fill(c)
    if c is not None:
        bg = c.get('val').upper()
    shapes, dark_panels = [], []
    tree = x.find('.//p:cSld/p:spTree', NS)
    for sp in tree.iter('{%s}sp' % NS['p'], '{%s}pic' % NS['p'], '{%s}graphicFrame' % NS['p'], '{%s}cxnSp' % NS['p']):
        tag = etree.QName(sp).localname
        name = sp.find('.//p:cNvPr', NS).get('name') or ''
        rect = xfrm(sp)
        if tag == 'pic':
            if keep_dark:
                continue
            amt = 0 if T.hide and T.hide.search(name) else 40000 if T.soften and T.soften.search(name) else None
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
                if not keep_dark:
                    T.recolor_fill(f)
                cbg = blend(f.get('val'), bg, alpha(f)) if f is not None else bg
                for ln in (tcpr.iter(A + 'srgbClr') if tcpr is not None else []):
                    if ln.getparent().getparent().tag != A + 'tcPr':   # a border, not the fill
                        T.fix_line(ln, cbg)
                for r in tc.iter(A + 'rPr'):
                    cc = clr(r)
                    if cc is not None:
                        T.fix_text(cc, cbg)
                    r.attrib.pop('i', None)
            continue
        spPr = sp.find('p:spPr', NS)
        f = clr(spPr)
        was = f.get('val').upper() if f is not None else None
        if not keep_dark:
            T.recolor_fill(f)
            if was and was == T.hl and spPr is not None:
                set_border(spPr, T.band['border'])        # a fixed highlighted line: the border carries it
            if f is not None and f.get('val').upper() == T.band['colour'] and alpha(f) < 1:
                f.find('a:alpha', NS).set('val', str(T.band['alpha']))   # the "this line runs" band
                ln = spPr.find('a:ln', NS)
                if ln is not None and clr(ln) is not None:
                    clr(ln).set('val', T.band['border'])
                    ln.set('w', str(max(int(ln.get('w') or 0), 38100)))
        if f is not None and f.get('val').upper() in T.keep_dark and rect:
            dark_panels.append((sp, rect))
        elif rect and sp.find('p:txBody', NS) is not None:
            grow_panel(dark_panels, rect)
        under = behind(shapes, rect, bg)
        own = None
        if f is not None and rect:
            own = blend(f.get('val'), under, alpha(f))
            shapes.append((rect, own))
        lc = clr(spPr.find('a:ln', NS)) if spPr is not None else None
        if lc is not None and not (f is not None and f.get('val').upper() == T.band['colour']):
            T.fix_line(lc, under)
        txb = sp.find('p:txBody', NS)
        if txb is None:
            continue
        tbg = own or under
        for r in txb.iter(A + 'rPr', A + 'endParaRPr', A + 'defRPr'):
            cc = clr(r)
            if cc is not None:
                T.fix_text(cc, tbg)
            r.attrib.pop('i', None)


def convert_master(T, x, keep_dark):
    c = page_bg(x)
    if not keep_dark:
        T.recolor_fill(c)
    bg = c.get('val').upper() if c is not None else None
    if bg:
        for r in x.iter(A + 'rPr', A + 'defRPr', A + 'endParaRPr'):
            cc = clr(r)
            if cc is not None:
                T.fix_text(cc, bg)
    return bg


def layout_name(xml):
    m = re.search(rb'<p:cSld name="([^"]*)"', xml)
    return m.group(1).decode() if m else ''


def main(path, spec_path):
    T = Theme(json.load(open(spec_path, encoding='utf-8')))
    zin = zipfile.ZipFile(path)
    files = {n: zin.read(n) for n in zin.namelist()}
    infos = zin.infolist()
    zin.close()
    rel_target = lambda n, kind: [r.get('Target').split('/')[-1] for r in etree.fromstring(
        files[n.replace('slides/', 'slides/_rels/', 1) + '.rels']) if r.get('Type').endswith('/' + kind)][0]
    # which layouts stay dark: named in darkLayouts (pptxgenjs names a layout after its master's title)
    lay_dark, lay_bg = {}, {}
    for n in list(files):
        if re.match(r'ppt/slideLayouts/slideLayout\d+\.xml$', n):
            lay_dark[n.split('/')[-1]] = layout_name(files[n]) in T.dark_layouts
    for n in list(files):
        if re.match(r'ppt/slideLayouts/slideLayout\d+\.xml$', n):
            x = etree.fromstring(files[n])
            lay_bg[n.split('/')[-1]] = convert_master(T, x, lay_dark[n.split('/')[-1]])
            files[n] = etree.tostring(x, xml_declaration=True, encoding='UTF-8', standalone=True)
    for n in list(files):
        if re.match(r'ppt/slides/slide\d+\.xml$', n):
            lay = rel_target(n, 'slideLayout')
            x = etree.fromstring(files[n])
            convert_slide(T, x, lay_bg.get(lay) or T.fill.get('1E1E24', 'FFFFFF'), lay_dark.get(lay, False))
            files[n] = etree.tostring(x, xml_declaration=True, encoding='UTF-8', standalone=True)
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
        for info in infos:   # same order, so [Content_Types].xml stays first
            z.writestr(info.filename, files[info.filename])


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
