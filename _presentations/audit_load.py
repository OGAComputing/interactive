"""Cognitive load audit of built lesson decks (read-only): ppt-guidelines.md §5 "Checking a deck".

  python audit_load.py Y11_J277_Revision/L1_Systems_Architecture.pptx [more.pptx ...] [--table] [--detail] [--json out.json]

Every §9 deck marks each slide's job with its pillar icon (the icon's alt text), so the audit knows which slides
teach: "New information" slides get the strictest checks. Hidden slides are skipped. What it measures is a proxy:
a flag is a slide to look at, not a verdict. The judgement checks (one idea, expertise reversal, modality,
segmenting, worked example then problem, signalling that matches the notes) stay with the slide-by-slide pass in
/lesson-deck; --table gives that pass each slide's numbers (points, words, longest point in lines, most
highlights in a point, new terms, clicks, diagram labels). Slide numbers are positions in PowerPoint, hidden
slides counted.

  points     a teaching slide with more than 3 points on screen before any click (§6)
  words      too many words on screen before any click: over 40 on a teaching slide, 70 on any other
             (Recap & Recall slides excepted: they are the quiz)
  long       a point on a teaching slide longer than 2 lines, or a banner ("Exam trap: …", "The rule: …") on any
             slide longer than 1, wrapped in its box with the installed fonts (estimated if a font isn't installed)
  highlight  more than 2 highlighted phrases in one point, or over 80% of a card point's words highlighted (when
             everything is highlighted, nothing is). A highlight = bold text in another colour inside a sentence
  terms      more than 3 new key terms on one teaching slide (ISYS terms, and highlighted phrases of 1–3 words in
             its points, not met on an earlier teaching slide). Clicks don't hide them: by the last click the
             student holds them all
  early      a key term on a slide before the slide that teaches it (cover, lesson question and Recap & Recall
             excepted; speaker notes don't count; an all-capitals term (AND, RAM) is matched only in capitals)
  caption    small text by a picture that mostly repeats the words of the slide's points
  read       a point written word for word in the speaker notes (it will be read aloud: redundancy); ISYS facts,
             which are meant to be said, excepted
  shrink     text PowerPoint shrinks to fit its box (split the slide, don't shrink it)
  code       a code block over 6 lines, or more than one code block on a teaching slide
  transient  something removed on a click (an exit animation): earlier steps should stay on screen
  same       3 or more teaching or practice slides in a row with one layout (the same boxes in the same places):
             a deck that is one slide repeated looks generic, so vary the layout or say why it stays (a run of
             hinge questions may well stay). --table gives each slide's layout a letter, so the deck's rhythm
             shows down the column, and the summary counts the different layouts
  centred    a teaching slide whose points are all centred (centre a title or one big statement, not points)
"""
import glob, json, os, re, sys, zipfile
from lxml import etree

NS = {'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
      'p': 'http://schemas.openxmlformats.org/presentationml/2006/main'}
A, P = '{%s}' % NS['a'], '{%s}' % NS['p']
EMU = 914400
PILLARS = {'New information': 'info', 'Deliberate practice': 'practice', 'Recap and recall': 'recall',
           'Feedback': 'feedback', 'Clarity of learning intentions': 'clarity'}
# Furniture: not content a student reads for the lesson.
FURNITURE = re.compile(r'(?i)isys|footer|slide number|spec band|station|templateNote')
MONO = re.compile(r'(?i)consolas|mono|courier|cascadia')
STOP = set('a an the of to in on and or is it its be for at by as with from that this then so if not one each'
           ' are was can do does what which who how why when your you my we they them their'.split())
LIMITS = dict(points=3, words_info=40, words=70, lines=2, banner_lines=1, highlights=2, terms=3, code_lines=6,
              same=3)
TEACHING = ('info', 'practice')


def words(t):
    return re.findall(r"[A-Za-z0-9][A-Za-z0-9'’\-]*", t)


def norm(t):
    # lower case, and a plural's s dropped, so "embedded systems" meets "embedded system"
    return ' '.join(re.sub(r'(?<=[a-z]{3})s$', '', w.lower()) for w in words(t))


def content(t):
    return {w.lower() for w in words(t) if w.lower() not in STOP and len(w) > 2}


def xfrm(sp):
    off, ext = sp.find('.//a:xfrm/a:off', NS), sp.find('.//a:xfrm/a:ext', NS)
    if off is None or ext is None:
        return None
    return (int(off.get('x')) / EMU, int(off.get('y')) / EMU, int(ext.get('cx')) / EMU, int(ext.get('cy')) / EMU)


def run_props(r):
    rpr = r.find('a:rPr', NS)
    if rpr is None:
        return None, None, False, ''
    c = rpr.find('a:solidFill/a:srgbClr', NS)
    lat = rpr.find('a:latin', NS)
    return (c.get('val').upper() if c is not None else None,
            int(rpr.get('sz')) / 100 if rpr.get('sz') else None,
            rpr.get('b') == '1',
            lat.get('typeface') if lat is not None else '')


def paragraph(p):
    """A paragraph's runs, its main colour and size, and its highlighted phrases."""
    runs = [('\n', None, None, False, '') if etree.QName(r).localname == 'br' else (''.join(r.itertext()),) + run_props(r)
            for r in p.iter(A + 'r', A + 'br')]
    runs = [r for r in runs if r[0]]
    text = ''.join(r[0] for r in runs)
    if not text.strip():
        return None
    weight = {}   # the sentence's own colour: that of its plain (not bold) text, if it has any
    for t, col, sz, b, f in [r for r in runs if not r[3] and r[0] != '\n'] or runs:
        weight[col] = weight.get(col, 0) + len(t.strip())
    main = max(weight, key=weight.get)
    size = max((r[2] or 0) for r in runs) or 18
    # Highlighted: bold, in another colour, inside a sentence that has ordinary text too. Neighbouring highlighted
    # runs make one phrase; a lead-in label ("Exam trap: ") is the banner's label, not a highlight.
    phrases, cur = [], ''
    plain = [r for r in runs if not r[3] or r[1] == main]
    lead = runs[0][0] if runs and runs[0][3] and runs[0][0].rstrip().endswith(':') else None
    for i, (t, col, sz, b, f) in enumerate(runs):
        if b and col != main and plain and not (i == 0 and lead):
            cur += t
        else:
            if cur.strip():
                phrases.append(cur.strip(' .,…'))
            cur = ''
    if cur.strip():
        phrases.append(cur.strip(' .,…'))
    mono = all(MONO.search(r[4] or '') for r in runs)
    ppr = p.find('a:pPr', NS)
    return {'text': text.strip(), 'size': size, 'runs': runs, 'phrases': phrases, 'lead': lead, 'mono': mono,
            'hl_words': sum(len(words(x)) for x in phrases),
            'centred': ppr is not None and ppr.get('algn') == 'ctr'}


FONT_DIRS = [os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\Windows\Fonts'), r'C:\Windows\Fonts']
_fonts = {}


def font(face, bold):
    """The installed font file for a typeface (PIL), or None: then widths are estimated."""
    key = (face, bold)
    if key not in _fonts:
        _fonts[key] = None
        try:
            from PIL import ImageFont
            stem = re.sub(r'\s+', '', face or '').lower()
            files = [f for d in FONT_DIRS for f in glob.glob(os.path.join(d, '*.tt[fc]'))
                     if os.path.basename(f).lower().startswith(stem[:7]) and stem]
            if files:
                def score(f):
                    b = os.path.basename(f).lower()
                    is_bold = 'bold' in b or re.search(stem[:7] + r'[a-z]*b\.tt', b) is not None
                    return (is_bold != bold, 'italic' in b or b.endswith('i.ttf') or b.endswith('z.ttf'), len(b))
                path = sorted(files, key=score)[0]
                f = ImageFont.truetype(path, 1000)
                if bold and 'variable' in path.lower() or '[wght]' in path:
                    try:
                        f.set_variation_by_axes([700])
                    except Exception:
                        pass
                _fonts[key] = f
        except Exception:
            pass
    return _fonts[key]


def est_lines(q):
    """Lines a paragraph wraps to in its box: measured with the installed fonts, word by word."""
    width = q['width'] * 72
    tokens = []
    for t, col, sz, b, face in q['runs']:
        sz = sz or q['size']
        f = font(face, b)
        if t == '\n':
            tokens.append((t, 0))
            continue
        for w in re.findall(r'\S+\s*|\s+', t):
            tokens.append((w, f.getlength(w) * sz / 1000 if f else len(w) * sz * 0.48))
    lines, cur = 1, 0.0
    for w, wd in tokens:
        if w == '\n':
            lines, cur = lines + 1, 0.0
            continue
        if cur and w.strip() and cur + wd * len(w.rstrip()) / len(w) > width:   # the word, not its space, must fit
            lines, cur = lines + 1, wd
        else:
            cur += wd
    return lines


def click_steps(x):
    """{shape id: click number} for shapes that appear on a click, and whether anything exits."""
    timing = x.find('p:timing', NS)
    if timing is None:
        return {}, False, 0
    steps, n, exits = {}, 0, False
    for ctn in timing.iter(P + 'cTn'):
        kind = ctn.get('nodeType')
        if kind == 'clickEffect':
            n += 1
        if kind in ('clickEffect', 'withEffect', 'afterEffect'):
            if ctn.get('presetClass') == 'exit':
                exits = True
            for tgt in ctn.iter(P + 'spTgt'):
                steps.setdefault(tgt.get('spid'), n)
    return steps, exits, n


def notes_text(z, rels):
    for r in rels:
        if r.get('Type').endswith('/notesSlide'):
            nx = etree.fromstring(z.read('ppt/notesSlides/' + r.get('Target').split('/')[-1]))
            return ' '.join(nx.itertext())
    return ''


def read_slide(z, n):
    no = int(re.search(r'slide(\d+)', n).group(1))
    x = etree.fromstring(z.read(n))
    rels = etree.fromstring(z.read(n.replace('slides/', 'slides/_rels/') + '.rels'))
    steps, exits, clicks = click_steps(x)
    sl = {'slide': no, 'hidden': x.get('show') == '0', 'pillar': None, 'title': '', 'paras': [], 'shrink': False,
          'exits': exits, 'clicks': clicks, 'isys': [], 'notes': notes_text(z, rels), 'code': [], 'boxes': []}

    def box(kind, rect):
        # The layout fingerprint: each content box's kind and place, to the nearest half inch
        if rect and not (rect[2] > 12 and rect[3] > 7):   # full-slide frame art is not layout
            sl['boxes'].append((kind,) + tuple(round(v * 2) for v in rect))
    for sp in x.find('.//p:cSld/p:spTree', NS).iter(P + 'sp', P + 'pic'):
        cnv = sp.find('.//p:cNvPr', NS)
        name, sid = cnv.get('name') or '', cnv.get('id')
        if etree.QName(sp).localname == 'pic':
            pillar = PILLARS.get(cnv.get('descr') or '')
            sl['pillar'] = sl['pillar'] or pillar
            if not pillar and not FURNITURE.search(name):
                box('pic', xfrm(sp))
            continue
        txb = sp.find('p:txBody', NS)
        if txb is None:
            continue
        body = txb.find('a:bodyPr', NS)
        fit = body.find('a:normAutofit', NS) if body is not None else None
        if fit is not None and fit.get('fontScale'):
            sl['shrink'] = True
        ph = sp.find('.//p:nvPr/p:ph', NS)
        text = ''.join(txb.itertext()).strip()
        if ph is not None and ph.get('type') in ('title', 'ctrTitle'):
            sl['title'] = sl['title'] or ' · '.join(''.join(p.itertext()).strip() for p in txb.iter(A + 'p') if ''.join(p.itertext()).strip())
            continue
        if re.match(r'(?i)isys phrase', name):
            sl['isys'].append([x.strip() for x in re.split(r'\s*…\s*', text)] + [''])
        if FURNITURE.search(name):
            continue
        if text:
            box('text', xfrm(sp))
        rect = xfrm(sp) or (0, 0, 10, 1)
        ins = sum(int(body.get(k, 91440)) for k in ('lIns', 'rIns')) / EMU if body is not None else 0.2
        paras = [q for q in (paragraph(p) for p in txb.iter(A + 'p')) if q]
        if paras and all(q['mono'] for q in paras) and len(paras) > 1:
            sl['code'].append(len(paras))
        for q in paras:
            q.update(click=steps.get(sid, 0), width=max(0.5, rect[2] - ins), shape=name)
            sl['paras'].append(q)
    return sl


def is_point(q):
    """A sentence a student reads, not a diagram label, a number badge, a timer or a chip."""
    return len(words(q['text'])) >= 4 and q['size'] >= 19 and not q['mono']


def audit(path):
    z = zipfile.ZipFile(path)
    names = sorted([n for n in z.namelist() if re.match(r'ppt/slides/slide\d+\.xml$', n)],
                   key=lambda n: int(re.search(r'slide(\d+)', n).group(1)))
    slides = [read_slide(z, n) for n in names]
    issues, rows = [], []
    seen_raw = []
    seen = []          # (slide no, normalised text) of slides where a term counts as met
    terms = {}         # term -> the teaching slide that introduces it
    vis = [s for s in slides if not s['hidden']]

    def flag(s, kind, text, **kw):
        issues.append({'slide': s['slide'], 'kind': kind, 'text': text, **kw})

    for s in vis:
        info = s['pillar'] == 'info'
        start = [q for q in s['paras'] if q['click'] == 0]
        points = [q for q in start if is_point(q)]
        nwords = sum(len(words(q['text'])) for q in start)
        if info and len(points) > LIMITS['points']:
            flag(s, 'points', f'{len(points)} points on screen before any click')
        lim = LIMITS['words_info'] if info else LIMITS['words']
        if s['pillar'] not in (None, 'recall') and nwords > lim:   # Recap & Recall: the quiz recipe
            flag(s, 'words', f'{nwords} words on screen before any click (limit {lim})')
        maxl = 0
        for q in s['paras']:
            if q['mono']:
                continue
            n = est_lines(q)
            banner = q['lead'] and q['size'] >= 16
            if is_point(q) or banner:
                maxl = max(maxl, n)
            if banner and n > LIMITS['banner_lines']:
                flag(s, 'long', f'banner ~{n} lines: {q["text"][:70]}')
            elif info and is_point(q) and n > LIMITS['lines']:
                flag(s, 'long', f'point ~{n} lines: {q["text"][:70]}')
            if q['phrases'] and (is_point(q) or banner):
                tw = len(words(q['text']))
                if len(q['phrases']) > LIMITS['highlights']:
                    flag(s, 'highlight', f'{len(q["phrases"])} highlights: ' + ' / '.join(q['phrases']))
                elif tw >= 6 and q['click'] == 0 and q['hl_words'] / tw > 0.8:   # card points, not marked answers
                    flag(s, 'highlight', f'{q["hl_words"]} of {tw} words highlighted: {q["text"][:60]}')
        # Captions: small text of 3+ content words that mostly repeats the points
        pw = set().union(*[content(q['text']) for q in s['paras'] if is_point(q)] or [set()])
        if info:
            for q in s['paras']:
                cw = content(q['text'])
                if not is_point(q) and len(cw) >= 3 and len(cw & pw) / len(cw) >= 0.5:
                    flag(s, 'caption', f'caption repeats the points: "{q["text"][:60]}"')
        # Read aloud: a point copied word for word into the notes
        nn = norm(s['notes'])
        for q in s['paras']:
            t = norm(q['text'])
            said = [norm(i[1]) for i in s['isys'] if i[1]]   # an ISYS fact is meant to be said aloud
            if is_point(q) and len(t.split()) >= 6 and t in nn and not any(f and f in t for f in said):
                flag(s, 'read', f'in the notes word for word: {q["text"][:60]}')
        if s['shrink']:
            flag(s, 'shrink', 'text shrunk to fit its box')
        for n in s['code']:
            if n > LIMITS['code_lines']:
                flag(s, 'code', f'code block of {n} lines')
        if info and len(s['code']) > 1:
            flag(s, 'code', f'{len(s["code"])} code blocks')
        if s['exits']:
            flag(s, 'transient', 'something leaves the slide on a click: earlier steps should stay on screen')
        if info and len(points) >= 2 and all(q['centred'] for q in points):
            flag(s, 'centred', f'all {len(points)} points centred')
        # New key terms
        new = []
        if info:
            cand = list(dict.fromkeys([i[0] for i in s['isys']] + [p for q in s['paras'] if is_point(q) and not q['lead'] for p in q['phrases']
                                                   if 1 <= len(words(p)) <= 3]))
            for t in cand:
                k = norm(t)
                if k and k not in terms:
                    terms[k] = (s['slide'], t.strip())
                    new.append(t)
            if len(new) > LIMITS['terms']:
                flag(s, 'terms', f'{len(new)} new key terms: ' + ', '.join(new))
        if s['pillar'] not in (None, 'clarity', 'recall'):
            seen_raw.append((s['slide'], s['title'] + ' ' + ' '.join(q['text'] for q in s['paras'])))
            seen.append((s['slide'], ' ' + norm(s['title'] + ' ' + ' '.join(q['text'] for q in s['paras'])) + ' '))
        rows.append({'slide': s['slide'], 'pillar': s['pillar'] or '-', 'title': s['title'][:34], 'points': len(points),
                     'words': nwords, 'lines': maxl, 'hl': max([len(q['phrases']) for q in s['paras']] or [0]),
                     'new': len(new), 'clicks': s['clicks'],
                     'labels': len([q for q in s['paras'] if not is_point(q) and words(q['text'])])})
    # Layouts: a letter per distinct fingerprint; runs of one layout across teaching and practice slides
    letters = {}
    for s, r in zip(vis, rows):
        sig = tuple(sorted(s['boxes']))
        r['layout'] = letters.setdefault(sig, chr(65 + len(letters)) if len(letters) < 26 else '?') if sig else '-'
    run = []
    for s, r in zip(vis + [None], rows + [None]):
        if s and s['pillar'] in TEACHING and r['layout'] != '-' and (not run or run[-1][1]['layout'] == r['layout']):
            run.append((s, r))
            continue
        if len(run) >= LIMITS['same']:
            flag(run[0][0], 'same', f'slides {run[0][0]["slide"]}–{run[-1][0]["slide"]}: {len(run)} in a row with layout '
                                    f'{run[0][1]["layout"]}')
        run = [(s, r)] if s and s['pillar'] in TEACHING and r['layout'] != '-' else []
    teach = [r for s, r in zip(vis, rows) if s['pillar'] in TEACHING]
    variety = (len({r['layout'] for r in teach}), len(teach))
    for k, (at, raw) in terms.items():
        if len(k) < 3 or k in STOP:
            continue
        if raw.isupper():   # an acronym or a keyword (AND, RAM): only in capitals
            early = [no for no, txt in seen_raw if no < at and re.search(r'\b%s\b' % re.escape(raw), txt)]
        else:
            early = [no for no, txt in seen if no < at and f' {k} ' in txt]
        if early:
            issues.append({'slide': early[0], 'kind': 'early', 'text': f'"{k}" is used here, taught on slide {at}'})
    issues.sort(key=lambda i: i['slide'])
    return {'deck': path, 'slides': rows, 'issues': issues, 'terms': terms, 'layouts': variety}


KINDS = ['points', 'words', 'long', 'highlight', 'terms', 'early', 'caption', 'read', 'shrink', 'code', 'transient',
         'same', 'centred']

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    args = sys.argv[1:]
    out = args[args.index('--json') + 1] if '--json' in args else None
    decks = [a for a in args if a.endswith('.pptx') and a != out]
    res = [audit(p) for p in decks]
    if out:
        json.dump(res, open(out, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    for d in res:
        by = {k: len([i for i in d['issues'] if i['kind'] == k]) for k in KINDS}
        print(d['deck'], f'({len(d["slides"])} slides)')
        print('   ' + ('  '.join(f'{k}: {by[k]}' for k in KINDS if by[k]) or 'no flags'))
        print(f'   layouts: {d["layouts"][0]} different over {d["layouts"][1]} teaching and practice slides')
        if '--table' in args:
            print('   slide  pillar    layout points words lines hl new clicks labels  title')
            for r in d['slides']:
                print(f'   {r["slide"]:>5}  {r["pillar"]:<9} {r["layout"]:>6} {r["points"]:>6} {r["words"]:>5} {r["lines"]:>5}'
                      f' {r["hl"]:>2} {r["new"]:>3} {r["clicks"]:>6} {r["labels"]:>6}  {r["title"]}')
        if '--detail' in args:
            for i in d['issues']:
                print(f'     slide {i["slide"]:>2} {i["kind"]:<9} {i["text"]}')
