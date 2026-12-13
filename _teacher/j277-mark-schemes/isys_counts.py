"""isys_counts.py: how often each J277 knowledge point is tested, from past_paper_tags.csv.

Every question part of the J277 sample papers and the June 2022-2026 papers (both papers each series, 960 marks)
is tagged with the spec area and the knowledge point its mark scheme gives marks for (a part worth marks for two
points is split, e.g. 2022 P1 Q3b). Prints, per area, each point's series count (how many of the 6 series tested
it) and total marks, ranked by series then marks. Used to choose each lesson's ISYS phrases: see
Knowledge Base/j277_isys_evidence.md.

  python isys_counts.py            every area
  python isys_counts.py 1.2b 2.3   some areas
"""
import csv, sys, os
from collections import defaultdict

rows = list(csv.DictReader(open(os.path.join(os.path.dirname(__file__), 'past_paper_tags.csv'), encoding='utf8')))
series = sorted({r['series'] for r in rows})
points, areas = defaultdict(lambda: {'marks': 0, 'series': set()}), defaultdict(int)
for r in rows:
    p = points[(r['spec'], r['point'])]
    p['marks'] += int(r['marks']); p['series'].add(r['series']); areas[r['spec']] += int(r['marks'])
total = sum(areas.values())
for area in sorted(areas):
    if sys.argv[1:] and area not in sys.argv[1:]: continue
    print(f"\n{area}: {areas[area]} of {total} marks ({areas[area] / total:.0%})")
    for (a, name), p in sorted(points.items(), key=lambda kv: (-len(kv[1]['series']), -kv[1]['marks'])):
        if a == area: print(f"  {name:28} {len(p['series'])}/{len(series)} series  {p['marks']:3} marks")
