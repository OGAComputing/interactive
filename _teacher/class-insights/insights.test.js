// Made-up students only: no real names in tests.
import { describe, it, expect } from 'vitest';
import { idsFromUrl, parseEvidence, nameTerms, scrub, scrubResponse, parseItems, pseudonymise, summarise, keyHtml } from './insights.js';

const EVIDENCE = `Work Evidence
Pattern recognition

Student: Tilly Quorne <s999001@student.example.com>
Updated: Thursday, 17 December 2026 at 09:50
Score: 63%
Activity path: /interactive/Y7/x.html
________________

Question 1 - Written answer
Task 1 Key ideas: answers
Response
What is pattern recognition? → Breaking a problem down ✗ | What is pattern recognition? → Spotting similarities ✓
________________

Question 2 - Written answer
Task 3 Rock concert: answers
Response
Step 1: all right | Step 2: 6 wrong | Step 2: all right
________________

Question 3 - Written answer
Task 5 Fill the code: answers
Response
Names in quotes: leo / "Hello Zara" / print("Hello Omar") (1 wrong) | Names in quotes: Leo / "Hello Zara" / print("Hello Omar") ✓
________________

Question 4 - Written answer
★ Third day: Mia's Sunday
Response
1. wake up | 2. play with Ella Fenwick | 3. text Tilly at s999002@student.example.com | 4. go to bed
________________
OGA Computing Interactive - Work Evidence - Thursday, 17 December 2026 at 09:50`;

const PEOPLE = [{ fullName: 'Tilly Quorne', givenName: 'Tilly', familyName: 'Quorne' },
  { fullName: 'Ella Fenwick', givenName: 'Ella', familyName: 'Fenwick' },
  { fullName: 'Ravi Ashby-Kent', givenName: 'Ravi', familyName: 'Ashby-Kent' }];

describe('class insights', () => {
  it('reads the course and assignment from a Classroom link', () => {
    expect(idsFromUrl('https://classroom.google.com/c/MTExMTIyMjIzMzMz/a/NDQ0NDU1NTU2NjY2/submissions/by-status/and-sort-name/all/all'))
      .toEqual({ courseId: '111122223333', workId: '444455556666' });
    expect(idsFromUrl('https://classroom.google.com/c/MTExMTIyMjIzMzMz')).toBeNull();
  });
  it('reads the score and every section, and keeps no name, email or time', () => {
    const e = parseEvidence(EVIDENCE);
    expect(e.score).toBe(63);
    expect(e.sections.map(s => s.title)).toEqual(['Task 1 Key ideas: answers', 'Task 3 Rock concert: answers', 'Task 5 Fill the code: answers', '★ Third day: Mia\'s Sunday']);
    expect(e.sections[1].response).toBe('Step 1: all right | Step 2: 6 wrong | Step 2: all right');
    expect(JSON.stringify(e)).not.toMatch(/Quorne|s999001|09:50/);
  });
  it('blanks every roster name and email, first names only in free text', () => {
    const t = nameTerms(PEOPLE);
    const sec = parseEvidence(EVIDENCE).sections;
    const free = scrubResponse(sec[3].response, t);
    expect(free).toBe('1. wake up | 2. play with [name] | 3. text [name] at [email] | 4. go to bed');
    expect(scrubResponse('Step 1: print("Hello Ella") → Hello Ella ✓', t)).toBe('Step 1: print("Hello Ella") → Hello Ella ✓');   // the activity's own names
    expect(scrubResponse('Step 1: print("Hello Ella") → Hello Fenwick ✗', t)).toBe('Step 1: print("Hello Ella") → Hello [name] ✗');
    expect(scrub('ashby-kent and KENT and Ashby', t)).toBe('[name] and [name] and [name]');
    expect(scrub('Ellabot', t, { free: true })).toBe('Ellabot');   // whole words only
  });
  it('sorts the logged answers into kinds', () => {
    expect(parseItems('Step 3: print("21 + 5") → 26 ✗ | Step 2: 4 wrong | A race: "of" / "Lap" / … (2 wrong) | My bot: x = input("y")').map(i => [i.kind, i.key]))
      .toEqual([['qa', 'Step 3'], ['step', 'Step 2'], ['gaps', 'A race'], ['text', undefined]]);
  });
  it('gives shuffled codes, and the summary has no names at all', () => {
    const t = nameTerms(PEOPLE);
    const found = PEOPLE.slice(0, 2).map(p => { const e = parseEvidence(EVIDENCE); return { name: p.fullName, score: e.score,
      sections: e.sections.map(s => ({ title: s.title, response: scrubResponse(s.response, t) })) }; });
    const students = pseudonymise(found, () => 0);
    expect(students.map(s => s.code)).toEqual(['Student 01', 'Student 02']);
    const md = summarise({ title: 'Pattern recognition', date: '2026-12-17', roster: 30, students: students.map(({ name, ...s }) => s) });
    expect(md).not.toMatch(/Tilly|Quorne|Fenwick|s999|@|09:50/);
    expect(md).toContain('With work evidence: 2. Without: 28.');
    expect(md).toMatch(/\*\*Step 2\*\* \(checks\): 2 tried, 2 got there, 0 right first time/);
    expect(md).toMatch(/What is pattern recognition\?\*\*: answered 4 times by 2; right on their first go: 0/);
    expect(md).toMatch(/`Breaking a problem down` ×2/);
    expect(md).toMatch(/\*\*Names in quotes\*\* \(fill the gaps\): 2 tried, 2 solved, 0 first time/);
    expect(keyHtml({ title: 'x', date: 'd', students })).toContain('Tilly Quorne');   // the key is the only place names go
  });
});
