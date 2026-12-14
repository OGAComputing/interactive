"""Readability audit of built lesson decks (read-only): ppt-guidelines.md §9 "Readability standard".

  python audit_readability.py Y9_Python/L5_Functions.pptx [more.pptx ...] [--json out.json] [--detail]

Checks every visible slide (the hidden teacher slide is skipped):
  contrast   text colour against what is behind it (the topmost filled shape under the text box's centre,
             else the slide background): under 4.5:1 fails
  dark       a dark slide background
  italic     italic text on a slide (speaker notes are not checked)
  small      text under 12pt
  caps       a short all-caps label under 16pt (Consolas/code and program output excepted)
  narrow     a condensed font (Oswald, Anaheim, anything named Condensed/Narrow)
  colour     meaning carried by colour alone: a green "correct" mark with no ✓, or outlines that differ only by
             hue (green vs gold/red) with the same line style
  alt        a picture with no alt text (full-slide frame art and station layers count as decorative)
  title      a slide with no title placeholder, or a title used on another slide too (screen readers list slides
             by title)
  order      text that a screen reader reaches before the slide title (reading order = drawing order)
  leak       build text left on a slide: TODO, FILL IN, TBC (in capitals: "fill in the table" is teaching),
             lorem ipsum, {{…}}, undefined, NaN, [object Object]
             (template guidance boxes named templateNote excepted)
  generic    an Office or web default font on a slide (Calibri, Cambria, Arial, Aptos, Times New Roman, Segoe UI,
             Inter, Roboto, …): the generic look, and Slides swaps Windows-only fonts. Once per font per deck.
             Y9 Python keeps Cambria / Calibri (its kit's defaults), so expect it there and nowhere else

Text boxes are judged by their centre point, so text that spills out of its box (a story log longer than its
panel) is not caught: look at the rendered slides as well.
"""
import json, re, sys, zipfile
from lxml import etree

NS = {'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
      'p': 'http://schemas.openxmlformats.org/presentationml/2006/main'}
A = '{%s}' % NS['a']
EMU = 914400
GREEN_OK = {'1B6E35', '7FD99A', '4ADE80', '2E7D4F', '16A34A', '22C55E'}
EXEMPT = re.compile(r'station status|isys|footer|templateNote', re.I)
LEAK = re.compile(r'(?i:lorem ipsum)|\bTODO\b|\bFILL IN\b|\bTB[CD]\b|\{\{|\}\}|\bundefined\b|\bNaN\b|\[object Object\]')
GENERIC = re.compile(r'^(Calibri|Cambria|Arial|Aptos|Times New Roman|Segoe UI|Inter|Roboto|Helvetica|Verdana|Tahoma|'
                     r'Trebuchet MS|Georgia|Bahnschrift|Century Gothic|Comic Sans MS)\b', re.I)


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


def hue(h):
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    mx, mn = max(r, g, b), min(r, g, b)
    if mx - mn < 0.15:
        return None  # grey: no hue
    if mx == r:
        d = (g - b) / (mx - mn) % 6
    elif mx == g:
        d = (b - r) / (mx - mn) + 2
    else:
        d = (r - g) / (mx - mn) + 4
    return d * 60


def hue_family(h):
    d = hue(h)
    if d is None:
        return None
    if 75 <= d < 170:
        return 'green'
    if d < 65 or d >= 330:
        return 'red/gold'
    return None


def solid(el):
    if el is None:
        return None
    c = el.find('a:solidFill/a:srgbClr', NS)
    if c is None:
        return None
    a = c.find('a:alpha', NS)
    return c.get('val').upper(), (int(a.get('val')) / 100000 if a is not None else 1.0)


def bg_of(tree):
    s = solid(tree.find('.//p:cSld/p:bg/p:bgPr', NS))
    return s[0] if s else None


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


def runs_of(el):
    for r in el.iter(A + 'r'):
        t = ''.join(r.itertext())
        if t.strip():
            yield r, t


def check_run(r, t, bg, no, name, issues, fonts=None):
    rpr = r.find('a:rPr', NS)
    col = solid(rpr)
    size = int(rpr.get('sz')) / 100 if rpr is not None and rpr.get('sz') else None
    italic = rpr is not None and rpr.get('i') == '1'
    lat = rpr.find('a:latin', NS) if rpr is not None else None
    font = lat.get('typeface') if lat is not None else ''
    t = t.strip()
    if fonts is not None and font and GENERIC.match(font):
        fonts.setdefault(font, []).append(no)
    if col:
        c = blend(col[0], bg, col[1])
        cr = ratio(c, bg)
        if cr < 4.5:
            issues.append({'slide': no, 'kind': 'contrast', 'ratio': round(cr, 2), 'fg': c, 'bg': bg,
                           'size': size, 'text': t[:60], 'shape': name})
    if italic:
        issues.append({'slide': no, 'kind': 'italic', 'text': t[:60]})
    if EXEMPT.search(name):
        return
    if size and size < 12:
        issues.append({'slide': no, 'kind': 'small', 'size': size, 'text': t[:60]})
    letters = re.sub(r'[^A-Za-z]', '', t)
    if (len(letters) >= 4 and letters.isupper() and size and size < 16
            and not re.search(r'(?i)consolas|mono|courier', font)):
        issues.append({'slide': no, 'kind': 'caps', 'size': size, 'text': t[:60]})
    if re.search(r'(?i)condensed|narrow|anaheim|oswald', font):
        issues.append({'slide': no, 'kind': 'narrow', 'font': font, 'size': size, 'text': t[:60]})


def audit(path):
    z = zipfile.ZipFile(path)
    names = sorted([n for n in z.namelist() if re.match(r'ppt/slides/slide\d+\.xml$', n)],
                   key=lambda n: int(re.search(r'slide(\d+)', n).group(1)))
    issues, slides, titles, fonts = [], [], {}, {}
    for n in names:
        no = int(re.search(r'slide(\d+)', n).group(1))
        x = etree.fromstring(z.read(n))
        hidden = x.get('show') == '0'
        rels = etree.fromstring(z.read(n.replace('slides/', 'slides/_rels/') + '.rels'))
        layout = [r.get('Target') for r in rels if r.get('Type').endswith('/slideLayout')][0]
        lay = etree.fromstring(z.read('ppt/slideLayouts/' + layout.split('/')[-1]))
        bg = bg_of(x) or bg_of(lay) or 'FFFFFF'
        dark = lum(bg) < 0.18
        slides.append({'slide': no, 'hidden': hidden, 'bg': bg, 'dark': dark})
        if hidden:
            continue
        if dark:
            issues.append({'slide': no, 'kind': 'dark', 'bg': bg})
        shapes, lines, title_seen, before_title = [], [], False, []
        tree = x.find('.//p:cSld/p:spTree', NS)
        for sp in tree.iter('{%s}sp' % NS['p'], '{%s}pic' % NS['p'], '{%s}graphicFrame' % NS['p'],
                            '{%s}cxnSp' % NS['p']):
            tag = etree.QName(sp).localname
            name = sp.find('.//p:cNvPr', NS).get('name') or ''
            rect = xfrm(sp)
            if tag == 'pic':
                descr = sp.find('.//p:cNvPr', NS).get('descr')
                full = rect and rect[2] > 12 and rect[3] > 7
                if not descr and not full and 'station' not in name:
                    issues.append({'slide': no, 'kind': 'alt', 'text': f'picture "{name}" has no alt text'})
                continue
            if tag == 'graphicFrame':
                for tc in sp.iter(A + 'tc'):
                    f = solid(tc.find('a:tcPr', NS))
                    cbg = blend(f[0], bg, f[1]) if f else bg
                    for r, t in runs_of(tc):
                        check_run(r, t, cbg, no, name + ' (table)', issues, fonts)
                continue
            spPr = sp.find('p:spPr', NS)
            ln = spPr.find('a:ln', NS) if spPr is not None else None
            lc = solid(ln)
            if lc and hue_family(lc[0]) and 'drawing' not in name:   # a turtle drawing is a picture, not a marker
                dash = ln.find('a:prstDash', NS)
                lines.append((hue_family(lc[0]), dash.get('val') if dash is not None else 'solid'))
            f = solid(spPr)
            under = behind(shapes, rect, bg)
            if f and rect:
                shapes.append((rect, blend(f[0], under, f[1])))
            txb = sp.find('p:txBody', NS)
            if txb is None:
                continue
            ph = sp.find('.//p:nvPr/p:ph', NS)
            text = ''.join(txb.itertext()).strip()
            if ph is not None and ph.get('type') in ('title', 'ctrTitle'):
                if text:
                    title_seen = True
                    titles.setdefault(text, []).append(no)
            elif text and not title_seen and not EXEMPT.search(name):
                before_title.append(text[:30])
            tbg = shapes[-1][1] if (f and rect) else under
            for r, t in runs_of(txb):
                check_run(r, t, tbg, no, name, issues, fonts)
            if not re.search('templateNote', name, re.I) and LEAK.search(text):
                issues.append({'slide': no, 'kind': 'leak', 'text': text[:60]})
            # a "correct" mark shown only in green (story terminals are green by design: skipped)
            for p in ([] if tbg in ('0D1310', '0E1512') else txb.iter(A + 'p')):
                greens = [t for r, t in runs_of(p) if (solid(r.find('a:rPr', NS)) or ('',))[0] in GREEN_OK]
                ptxt = ''.join(t for _, t in runs_of(p))
                # (a green True or False is not colour-only: the word says it)
                if (greens and not re.search('[✓✔✗✘]', ptxt) and not re.match(r'\s*(True|False)\b', ptxt)
                        and not re.search(r'(?i)consolas|mono', etree.tostring(p).decode())):
                    issues.append({'slide': no, 'kind': 'colour', 'text': 'green only: ' + ''.join(greens)[:50]})
        fams = {}
        for fam, dash in lines:
            fams.setdefault(fam, set()).add(dash)
        if 'green' in fams and 'red/gold' in fams and fams['green'] & fams['red/gold']:
            issues.append({'slide': no, 'kind': 'colour', 'text': 'green and gold/red outlines with the same line style'})
        if not title_seen:
            issues.append({'slide': no, 'kind': 'title', 'text': 'no title placeholder'})
        elif before_title:
            issues.append({'slide': no, 'kind': 'order', 'text': 'read before the title: ' + ' | '.join(before_title[:3])})
    for t, nos in titles.items():
        if len(nos) > 1:
            for no in nos:
                issues.append({'slide': no, 'kind': 'title', 'text': f'title "{t[:40]}" also on slides {[m for m in nos if m != no]}'})
    for f, nos in fonts.items():
        nos = sorted(set(nos))
        issues.append({'slide': nos[0], 'kind': 'generic', 'text': f'{f} on {len(nos)} slides'})
    return {'deck': path, 'slides': slides, 'issues': issues}


KINDS = ['contrast', 'dark', 'italic', 'small', 'caps', 'narrow', 'colour', 'alt', 'title', 'order', 'leak', 'generic']

if __name__ == '__main__':
    args = sys.argv[1:]
    out = args[args.index('--json') + 1] if '--json' in args else None
    detail = '--detail' in args
    decks = [a for a in args if a.endswith('.pptx') and a != out]
    res = [audit(p) for p in decks]
    if out:
        json.dump(res, open(out, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    for d in res:
        vis = [s for s in d['slides'] if not s['hidden']]
        by = {k: len({(i['slide'], i.get('text')) for i in d['issues'] if i['kind'] == k}) for k in KINDS}
        slides_hit = {k: len({i['slide'] for i in d['issues'] if i['kind'] == k}) for k in KINDS}
        print(d['deck'], f'({len(vis)} slides)')
        print('   ' + '  '.join(f'{k}: {by[k]} on {slides_hit[k]} slides' for k in KINDS if by[k]) or '   no issues')
        if detail:
            for i in d['issues']:
                print('     slide', i['slide'], i['kind'], {k: v for k, v in i.items() if k not in ('slide', 'kind')})
