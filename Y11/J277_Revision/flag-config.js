// "I think this deserves a mark": the switch for the J277 revision pages.
// Empty FLAG_URL = off: no button appears and nothing is sent. To switch on, follow
// _teacher/mark-flag/README.md (the web app is also off until its FLAG_ON property is 1).
// Plan: Knowledge Base/project_mark_flag_plan.md.
export const FLAG_URL = '';
// Like a cricket review: a flag is lost only when the examiner doesn't agree. Each student can lose
// this many per area of a lesson (a tab of questions); upheld flags are kept. The web app checks the
// same limits (CONFIG.perArea and maxPerArea in _teacher/mark-flag/Code.gs).
export const FLAGS_PER_AREA = 2;
// The ceiling: flags in all per area, upheld or not, so a lenient examiner can't make flags free.
export const FLAGS_MAX_PER_AREA = 6;
// Open lists ("e.g." in the scheme): an answer the rules don't recognise is checked by the examiner
// automatically, using no flag, up to this many times per area (CONFIG.autoPerArea in Code.gs).
export const AUTO_CHECKS_PER_AREA = 4;
// Why an answer earned no mark, in the page's own words: the web app's AI only picks one of these
// codes (ISSUES in _teacher/mark-flag/Code.gs; flag.test.js checks they match). Nothing the AI
// writes is shown. Each finishes "Your answer …" or "“quoted words” …".
export const FLAG_ISSUES = {
  none: 'doesn\'t match a point the mark scheme gives for this answer space',
  vague: 'is too vague: say exactly what it is or what it does',
  no_why: 'makes the point but doesn\'t explain it: add why, or what it leads to',
  wrong: 'isn\'t correct for this question',
  refused: 'is an answer the mark scheme says not to accept',
  other_space: 'answers a different part of the question',
  repeat: 'repeats a point you already have a mark for',
  contradicts: 'says two things that contradict each other',
  not_answer: 'doesn\'t answer the question',
};
