"""Where J277 marks are lost, from OCR's examiners' reports (2022-2026, both papers).

examiner_report_tags.csv has one row per finding, in our own words (never quoted at length: the site is public):
  series, paper, q     the question, labelled as in past_paper_tags.csv
  spec, point          from past_paper_tags.csv ("all, exam-technique" for a report's overview)
  kind                 lost (a common way marks were lost) | misconception (OCR's boxed misconception)
                       | technique (exam technique, often paper-wide) | strong (what stronger answers did)
  error                imprecise | confused | misread | wrong-fact | method | logic | syntax | no-application
                       | no-expansion | recall | repeat | working | one-sided | action-not-purpose | purpose-not-task
  finding              the finding, paraphrased

The reports themselves (PDFs) are in Question-Engine/sources/PDF/J277/Examiners Reports/, not in this repo.

  python er_summary.py            every spec point: findings, series it recurs in, misconceptions
  python er_summary.py 1.1        one spec area, with each finding
  python er_summary.py errors     error types overall and by paper
"""
import csv, sys, collections, os
HERE = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(open(os.path.join(HERE, 'examiner_report_tags.csv'), encoding='utf8')))
arg = sys.argv[1] if len(sys.argv) > 1 else ''

if arg == 'errors':
    for paper in ('1', '2'):
        c = collections.Counter(r['error'] for r in rows if r['paper'] == paper and r['error'])
        print(f'Paper {paper}: ' + ', '.join(f'{k} {v}' for k, v in c.most_common()))
    sys.exit()

by = collections.defaultdict(list)
for r in rows:
    for spec, point in zip(r['spec'].split('|'), r['point'].split('|')):
        if not arg or spec == arg or spec.startswith(arg + '.') or (arg and spec.startswith(arg)):
            by[(spec, point)].append(r)
for (spec, point), rs in sorted(by.items(), key=lambda kv: (kv[0][0], -len({r['series'] for r in kv[1] if r['kind'] != 'strong'}))):
    weak = [r for r in rs if r['kind'] != 'strong']
    years = sorted({r['series'] for r in weak})
    mis = sum(r['kind'] == 'misconception' for r in rs)
    print(f'{spec:5} {point:28} {len(weak):3} findings  {len(years)} series ({", ".join(years)})' + (f'  {mis} misconception(s)' if mis else ''))
    if arg:
        for r in rs:
            print(f'        {r["series"]}/0{r["paper"]} Q{r["q"]:7} {r["kind"]:13} {r["error"]:18} {r["finding"]}')
