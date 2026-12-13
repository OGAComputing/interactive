import { describe, expect, test } from 'vitest';
import * as DATA from './checkers.js';
import { dataProblems, markPart, partBlocker, examShare, sheetsOf, feedersOf } from '../exam-room-marking.js';
import { rushItems, rushProblems } from '../exam-rush-items.js';

const { CHUNKS, SPEC } = DATA;
const QUESTIONS = sheetsOf(CHUNKS);
const part = id => QUESTIONS.flatMap(q => q.parts).find(p => p.id === id);
// Marks for answers typed into the spaces of an open question, in order.
const marksFor = (id, ...texts) => markPart(part(id), Object.fromEntries(texts.map((t, i) => [`${id}_b${i}`, t]))).marks;
const box = (id, i, ...texts) => markPart(part(id), Object.fromEntries(texts.map((t, k) => [`${id}_b${k}`, t]))).boxes[`${id}_b${i}`];

describe('1.1 Systems architecture data', () => {
  test('no data problems', () => expect(dataProblems(QUESTIONS, SPEC)).toEqual([]));
  test('exam-style questions are at least half the marks', () => expect(examShare(QUESTIONS)).toBeGreaterThanOrEqual(0.5));
  test('every core question part is fed by a warm-up card', () =>
    expect(QUESTIONS.filter(q => q.style !== 'warmup' && q.level !== 'challenge').flatMap(q => q.parts).filter(p => !feedersOf(QUESTIONS, p.id).length)).toEqual([]));
  test('Exam Rush has 40+ sound items', () => {
    const items = rushItems(DATA);
    expect(rushProblems(items)).toEqual([]);
    expect(items.length).toBeGreaterThanOrEqual(40);
  });
  test('the ISYS phrases are on the cards, word for word', () => {
    const cards = QUESTIONS.flatMap(q => q.parts).map(p => p.card?.body || '').join(' ');
    for (const fact of ['fetches, decodes, executes instructions', 'stores the address of the next instruction', 'computer inside a device'])
      expect(cards).toContain(fact);
  });
});

describe('Q2(b) register purposes (2024 Q6b, 2025 Q6c)', () => {
  test('what the register stores scores', () => {
    expect(marksFor('q2b', 'It stores the address of the next instruction to be fetched', 'Stores the data fetched from memory')).toBe(2);
    expect(marksFor('q2b', 'holds the address of the next instruction', 'it holds the instruction that has been fetched from RAM')).toBe(2);
    expect(marksFor('q2b', 'It points to the next instruction', 'Stores data that is going to be written to memory')).toBe(2);
  });
  test('an action is not a purpose; an address must say of what', () => {
    expect(box('q2b', 0, 'It fetches the next instruction', '').why).toMatch(/action, not a purpose/);
    expect(box('q2b', 0, 'stores an address', '').why).toMatch(/Which address/);
    // the misconception OCR's 2024 report names (Q6(b))
    expect(box('q2b', 0, 'It counts how many instructions have been run', '').why).toMatch(/doesn't count/);
    expect(marksFor('q2b', 'The program counter stores the address of the next instruction', '')).toBe(1);
    expect(marksFor('q2b', 'It fetches the next instruction', 'It gets data from memory')).toBe(0);
  });
  test('each space earns only its own register', () =>
    expect(marksFor('q2b', 'Stores the data fetched from memory', 'stores the address of the next instruction')).toBe(0));
});

describe('Q2(c) the fetch-execute cycle (2024 Q6a)', () => {
  test('two steps score 2', () => {
    expect(marksFor('q2c', 'The instruction is fetched from memory, then it is decoded and executed.')).toBe(2);
    expect(marksFor('q2c', 'The CPU fetches an instruction from RAM and the program counter is incremented.')).toBe(2);
    expect(marksFor('q2c', 'It is decoded by the control unit and then the ALU does the calculations.')).toBe(2);
  });
  test('vague answers score little', () => {
    expect(marksFor('q2c', 'The computer processes the data')).toBe(0);
    expect(marksFor('q2c', 'It gets executed')).toBe(1);
  });
});

describe('Q3 characteristics (2024 Q6c): clock, cache, cores on their own are NE', () => {
  test('full names score', () => expect(marksFor('q3a', 'Clock speed', 'Cache size', 'Number of cores')).toBe(3));
  test('other wordings', () => expect(marksFor('q3a', 'how many GHz it runs at', 'the amount of cache', 'more cores')).toBe(3));
  test('one word is NE', () => {
    const b = box('q3a', 0, 'clock', 'cache', 'cores');
    expect(b.ann).toBe('NE');
    expect(marksFor('q3a', 'clock', 'cache', 'cores')).toBe(0);
  });
  test('a repeat scores once', () => expect(box('q3a', 1, 'Clock speed', 'The clock speed in GHz', 'Cache size').ann).toBe('REP'));
});

describe('Q4 choosing a laptop: point + expansion', () => {
  test('larger cache (sample Q1c)', () => {
    expect(marksFor('q4a', 'Data can be fetched faster from cache than from RAM')).toBe(2);
    expect(marksFor('q4a', 'More frequently used data can be stored in cache, so fewer instructions have to be fetched from slower RAM')).toBe(2);
    expect(marksFor('q4a', 'Data is accessed quicker')).toBe(1);
    expect(marksFor('q4a', 'It is better')).toBe(0);
  });
  test('more cores or a larger cache beats a higher clock speed', () => {
    expect(marksFor('q4b', 'It has more cores so it can process more instructions at the same time')).toBe(2);
    expect(marksFor('q4b', 'Laptop A has 8 cores so the program can be split between them')).toBe(2);
    expect(marksFor('q4b', 'It has a bigger cache so frequently used data is fetched faster than from RAM')).toBe(2);
    expect(marksFor('q4b', 'It has more cores')).toBe(1);
    expect(box('q4b', 0, 'Its clock speed is better').why).toMatch(/clock speed is lower/);
    // Nick's answer (2026-12-13): names cache size, no expansion: 1 of 2 and the "now say why" note, not the clock hint.
    expect(marksFor('q4b', 'Not just the clock speed is important, the cache size and GPU matter as well')).toBe(1);
    expect(box('q4b', 0, 'Not just the clock speed is important, the cache size and GPU matter as well').why).toMatch(/Now say how/);
    expect(marksFor('q4b', 'The number of cores matters too')).toBe(1);
  });
});

describe('Q5 the coffee machine (2024 Q7a, sample Q3c)', () => {
  test('characteristics score, one each', () => {
    expect(marksFor('q5a', 'It has one dedicated purpose, making drinks', 'Its program is stored in ROM')).toBe(2);
    expect(marksFor('q5a', 'It is built into the machine', 'It works by itself, it is automated')).toBe(2);
    expect(marksFor('q5a', 'It has its own sensors', 'It has a microprocessor')).toBe(2);
    expect(marksFor('q5a', 'You cannot change what it does', 'It only does one task')).toBe(2);
  });
  test('size, price or the screen earn nothing', () => {
    expect(box('q5a', 0, 'It is small', '').why).toMatch(/Size or price/);
    expect(box('q5a', 0, 'It has a touch screen', '').why).toMatch(/touch screen/);
  });
  test('devices from the scheme and the organiser score; an open list knows any other', () => {
    expect(marksFor('q5b', 'Washing machine', 'Smart watch', 'Car cruise control')).toBe(3);
    expect(marksFor('q5b', 'Dishwasher', 'Microwave', 'Traffic lights')).toBe(3);
    expect(marksFor('q5b', 'Sat nav', 'A fridge', 'mobile phone')).toBe(3);
    expect(box('q5b', 0, 'A laptop', '', '').why).toMatch(/general-purpose/);
    expect(box('q5b', 0, 'The coffee machine', '', '').why).toMatch(/other/);
    expect(box('q5b', 0, 'An electric toothbrush with a timer', '', '').ann).toBe('NR');
  });
});

describe('Put it together: the right CPU for the job', () => {
  test('a reason and its link to the CPU', () => {
    expect(marksFor('q6a', 'It only does one task, so it does not need more than one core',
      'Its program is simple with few instructions, so a low clock speed is enough')).toBe(4);
    expect(marksFor('q6a', 'A less powerful CPU is cheaper, so it keeps the cost of making each machine down',
      'It uses less power so it does not need a fan')).toBe(4);
    expect(marksFor('q6a', 'It only makes drinks', '')).toBe(1);
  });
  test('"it doesn\'t need to be fast" is a hint, not a mark', () =>
    expect(box('q6a', 0, 'It does not need to be fast', '').why).toMatch(/which characteristic/));
});

describe('★ the fetch stage', () => {
  test('four steps with their registers', () =>
    expect(marksFor('q7a', 'The address in the PC is copied to the MAR. The instruction at that address is fetched from memory into the MDR. The PC is incremented.')).toBe(4));
  test('without the registers it scores less', () =>
    expect(marksFor('q7a', 'The instruction is fetched from memory')).toBe(1));
});

describe('closed parts and the hardware table', () => {
  test('the table takes the usual names', () => {
    const p = part('q2a');
    expect(markPart(p, { q2a_r0c1: 'ALU', q2a_r1c1: 'Control Unit', q2a_r2c1: 'Accumulator', q2a_r3c1: 'MDR' }).marks).toBe(4);
    expect(markPart(p, { q2a_r0c1: 'CPU', q2a_r1c1: 'MAR', q2a_r2c1: 'ALU', q2a_r3c1: 'MAR' }).marks).toBe(0);
  });
  test('the marker awards the MAR and the CU (their bold words are there), not the PC (an action)', () => expect(part('q1a').award).toEqual(['mar', 'cu']));
  test('the marker needs the scheme line too: the refusing line, or the line it falls short of', () => {
    const go = extra => markPart(part('q1a'), { q1a_pc: 'no', q1a_mar: 'yes', q1a_cu: 'yes', q1a_pc_line: 4, q1a_mar_line: 2, q1a_cu_line: 3, ...extra }).marks;
    expect(go({})).toBe(3);
    expect(go({ q1a_pc_line: 1 })).toBe(3);
    expect(go({ q1a_cu_line: 5 })).toBe(2);
    expect(go({ q1a_mar_line: 1 })).toBe(2);
    expect(partBlocker(part('q1a'), { q1a_pc: 'no', q1a_mar: 'yes', q1a_cu: 'yes' })).toMatch(/line of the mark scheme/);
  });
});
