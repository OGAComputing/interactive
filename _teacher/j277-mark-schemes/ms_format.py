"""ms_format.py: print an OCR mark scheme PDF as text that keeps its formatting.

OCR's mark scheme conventions (J277, 2023 onwards, "Subject specific marking instructions"):
  - an underlined word/phrase must be in the answer exactly         -> printed as __words__
  - a bold word/phrase needs that concept in the answer, any wording -> printed as **words**
pdftotext throws both away, so read schemes for the Exam Room (Y11/J277_Revision) with this instead.
The same markup goes into a lesson's checkers.js mark points (see _templates/J277_Revision_checkers.js).

  python ms_format.py "<scheme>.pdf"                   every page
  python ms_format.py "<scheme>.pdf" --pages 11-14     some pages
  python ms_format.py "<scheme>.pdf" --find "4 (c)"    only pages containing this text

Cells on one line are joined with " | " (Answer | Marks | Guidance). The column headings (Question,
Answer, Marks, Guidance) are bold on every page; ignore them. Needs pdfplumber (pip install pdfplumber).

What it found in the 2022-2025 J277 schemes (Dec 2026): bold is everywhere on both papers (the concept a
mark point needs). Underlining is mostly Paper 2: identifiers and code that must be exact ("storing in
variable __message__", "__while tickets > 0__"), words stressed in a mark point or guidance ("__not__",
"__both__", "__only__", "__Do not accept__") and headings ("__Example answer__"). Paper 1 underlines almost
nothing (a binary answer, "__1 0 0 1 1 1 1 0__"). Read each one: only an underlined word in a mark point
is an exact-word rule; one in the Guidance column or a heading is emphasis. Also underlined on every
scheme: the RM link and "get in touch" in the front matter, and the word "underlined" in the conventions.
"""
import argparse
import sys

import pdfplumber

MARGIN = 50     # pt at the top and bottom of a page: the running header ("June 2024", underlined) and footer
GAP = 14        # pt between words that starts a new cell on the same line


def mark_underlined(page, words):
    """Set w["u"] on underlined words. OCR draws underlining as thin lines or 1 pt rectangles, but so are
    the table's cell borders, which sit just under a cell's last line. An underline hugs its words (it
    starts and ends within a few points of them); a border runs on into the cell's padding, so it doesn't."""
    segs = [(l["x0"], l["x1"], l["top"]) for l in page.lines if abs(l["top"] - l["bottom"]) < 1.5]
    segs += [(r["x0"], r["x1"], r["top"]) for r in page.rects if r["height"] < 1.5]
    for w in words:
        w["u"] = False
    for x0, x1, y in segs:
        above = [w for w in words if w["x0"] >= x0 - 2 and w["x1"] <= x1 + 2 and -2 <= y - w["bottom"] < 4]
        if above and x0 >= min(w["x0"] for w in above) - 2.5 and x1 <= max(w["x1"] for w in above) + 2.5:
            for w in above:
                w["u"] = True


def styled(words):
    """Join a cell's words, wrapping runs of bold and underlined words in ** and __."""
    out, run, mode = [], [], ""

    def flush():
        if run:
            t = " ".join(run)
            out.append(f"{mode}{t}{mode}" if mode else t)

    for w in words:
        m = "__" if w["u"] else "**" if "bold" in w["fontname"].lower() else ""
        if m != mode:
            flush()
            run, mode = [], m
        run.append(w["text"])
    flush()
    return " ".join(out)


def page_text(page):
    words = [w for w in page.extract_words(extra_attrs=["fontname"], keep_blank_chars=False)
             if MARGIN < w["top"] < page.height - MARGIN]
    mark_underlined(page, words)
    lines = {}
    for w in words:
        key = round(w["top"] / 3)          # words within ~3 pt share a line
        lines.setdefault(key, []).append(w)
    out = []
    for key in sorted(lines):
        ws = sorted(lines[key], key=lambda w: w["x0"])
        cells, cell = [], [ws[0]]
        for a, b in zip(ws, ws[1:]):
            if b["x0"] - a["x1"] > GAP:
                cells.append(cell)
                cell = []
            cell.append(b)
        cells.append(cell)
        out.append(" | ".join(styled(c) for c in cells))
    return "\n".join(out)


def page_range(spec, n):
    if not spec:
        return range(1, n + 1)
    a, _, b = spec.partition("-")
    return range(int(a), int(b or a) + 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pdf")
    ap.add_argument("--pages", help="e.g. 11-14 (1-based)")
    ap.add_argument("--find", help="only pages whose text contains this")
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    with pdfplumber.open(args.pdf) as pdf:
        for n in page_range(args.pages, len(pdf.pages)):
            page = pdf.pages[n - 1]
            if args.find and args.find.lower() not in (page.extract_text() or "").lower():
                continue
            print(f"\n=== page {n} ===")
            print(page_text(page))


if __name__ == "__main__":
    main()
