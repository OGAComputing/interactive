// exam-room.js — draws and runs a Y11 J277 revision page ("Exam Room") from its checkers.js data.
// The page is a short shell (see _templates/J277_Revision_Y11.html); this file is the same for every
// lesson, so change the questions in the lesson's checkers.js, never here. Marking rules live in
// exam-room-marking.js (pure, unit-tested).
//
//   import * as DATA from './checkers.js';
//   import { mountExamRoom } from '../exam-room.js';
//   mountExamRoom({ ...DATA, storageKey: 'y11_j277_1_3a', title: ACTIVITY_TITLE });
//
// Per part the page keeps: best (most marks on any check: the score's 80%), first (the very first
// check: the exam mark, never reset) and mastery (the most marks on the first check of an attempt:
// the score's 20%; Try for Gold starts a new attempt). None of them ever goes down.

import * as M from './exam-room-marking.js';
import { FLAG_URL, AUTO_CHECKS_PER_AREA, FLAGS_PER_AREA, FLAGS_MAX_PER_AREA, FLAG_ISSUES } from './flag-config.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const plain = s => String(s ?? '').replace(/<[^>]*>/g, '');
const TICK = '<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';
const CROSS = '<svg class="cross" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const LOCK = '<svg class="lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
// Mark scheme text keeps OCR's conventions as markup: **bold** (the concept must be there) and
// __underlined__ (the exact words). Escaped first, so only that markup becomes HTML.
const msText = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/__(.+?)__/g, '<u>$1</u>');
const ANN = { NE: 'Not enough', TV: 'Too vague', REP: 'Repeat', NR: 'Not recognised: not on our list, but it may be right', BOD: 'Benefit of the doubt', FLAG: 'Given by an examiner after your flag' };

export function mountExamRoom({ PAPER, SPEC, CHUNKS, QUESTIONS: QS, RUSH = [], UNLOCK = {}, GLOSSARY = [], storageKey, title }) {
  // A lesson is a list of chunks: a warm-up that teaches one pool of knowledge, then exam questions on
  // it. A page with plain QUESTIONS is one chunk with no warm-up.
  const CH = CHUNKS || [{ id: 'all', title: PAPER.title, questions: QS }];
  const QUESTIONS = M.sheetsOf(CH);
  const chunkById = Object.fromEntries(CH.map(c => [c.id, c]));
  const sheetsIn = cid => QUESTIONS.filter(q => q.chunk === cid);
  const examIn = cid => sheetsIn(cid).filter(q => !M.isWarm(q));
  const parts = QUESTIONS.flatMap(q => q.parts);
  const byId = Object.fromEntries(parts.map(p => [p.id, p]));
  const qOf = Object.fromEntries(QUESTIONS.flatMap(q => q.parts.map(p => [p.id, q])));

  // ── State ─────────────────────────────────────────────────────────────────────
  const state = { seed: null, answers: {}, best: {}, first: {}, mastery: {}, full: {}, stale: {}, checks: {}, coolUntil: {}, unlocked: [], cardsOpen: {}, flags: {}, flagsLost: {}, flagsTried: {}, firstText: {}, celebrated: false };
  const save = () => { try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {} };
  try { const s = JSON.parse(localStorage.getItem(storageKey)); if (s && typeof s === 'object') Object.assign(state, s); } catch {}
  if (!state.seed) { state.seed = Math.random().toString(36).slice(2, 10); save(); }
  const A = state.answers;
  const rng = key => M.seededRandom(state.seed + '|' + key);
  const order = (key, list) => M.shuffled(list, rng(key));

  // ── Words with meanings: command words and the lesson glossary ─────────────────
  function stemHTML(stem) {
    const w = M.commandWord(stem);
    if (!w) return stem;
    return stem.replace(new RegExp(`\\b${w}\\b`), `<span class="cmd" tabindex="0" data-tag="Command word" data-def="${esc(M.COMMAND_WORDS[w])}">${w}</span>`);
  }
  const GL_RE = GLOSSARY.length ? new RegExp(`\\b(?:${GLOSSARY.map(g => g[0]).join('|')})\\b`, 'gi') : null;
  const glDef = word => GLOSSARY.find(([pat]) => new RegExp(`^(?:${pat})$`, 'i').test(word))?.[1];
  function glossify(root) {
    if (!GL_RE) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.parentElement.closest('.gl, .cmd, textarea, button, label, .xr-ms, .xr-scheme, .xr-table, .xr-script, .xr-dec, .xr-fix, .xr-lock, .xr-card h4, .xr-reason')
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const hits = [...n.data.matchAll(GL_RE)];
      if (!hits.length) continue;
      const frag = document.createDocumentFragment();
      let last = 0;
      for (const m of hits) {
        frag.append(n.data.slice(last, m.index));
        const s = Object.assign(document.createElement('span'), { className: 'gl', textContent: m[0], tabIndex: 0 });
        s.dataset.def = glDef(m[0]) || '';
        frag.append(s);
        last = m.index + m[0].length;
      }
      frag.append(n.data.slice(last));
      n.replaceWith(frag);
    }
  }
  const tip = Object.assign(document.createElement('div'), { className: 'gl-tip', id: 'gl-tip', role: 'tooltip' });
  let tipAt = null;
  function showTip(el) {
    tip.innerHTML = `${el.dataset.tag ? `<span class="tag">${esc(el.dataset.tag)}</span>` : ''}<b>${esc(el.textContent)}</b>${esc(el.dataset.def)}`;
    if (!tip.isConnected) document.body.append(tip);
    el.setAttribute('aria-describedby', 'gl-tip');
    tipAt = el;
    placeTip();
    tip.classList.add('show');
  }
  function placeTip() {
    const r = tipAt.getBoundingClientRect(), t = tip.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return hideTip();
    const below = r.bottom + 8 + t.height < innerHeight;
    tip.style.top = (below ? r.bottom + 8 : Math.max(4, r.top - 8 - t.height)) + 'px';
    tip.style.left = Math.max(4, Math.min(r.left, innerWidth - t.width - 4)) + 'px';
  }
  function hideTip() { tip.classList.remove('show'); tipAt = null; }
  for (const ev of ['mouseover', 'focusin']) document.addEventListener(ev, e => { const g = e.target.closest?.('.gl, .cmd'); if (g) showTip(g); });
  for (const ev of ['mouseout', 'focusout']) document.addEventListener(ev, e => { if (e.target.closest?.('.gl, .cmd')) hideTip(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
  addEventListener('scroll', () => { if (tipAt) placeTip(); }, { passive: true, capture: true });

  // ── Drawing each kind of answer ───────────────────────────────────────────────
  const locked = pid => !!state.full[pid];
  const dis = pid => locked(pid) ? ' disabled' : '';

  function tickHTML(p) {
    const multi = Array.isArray(p.a), opts = p.fixedOrder ? p.opts : order(p.id, p.opts);
    const chosen = [].concat(A[p.id] || []);
    return `<div class="xr-opts" role="group" aria-label="Options">${opts.map(([k, text, why]) => `
      <label class="xr-opt" data-opt="${esc(k)}"><span>${text}</span>
        <input class="xr-box" type="${multi ? 'checkbox' : 'radio'}" name="${p.id}" value="${esc(k)}"${chosen.includes(k) ? ' checked' : ''}${dis(p.id)}>
        ${why ? `<span class="xr-why" hidden>${why}</span>` : ''}</label>`).join('')}</div>`;
  }
  function gridHTML(p) {
    return `<table class="xr-table"><thead><tr><th scope="col">Statement</th>${p.cols.map(c => `<th scope="col" class="c">${esc(c)}</th>`).join('')}</tr></thead><tbody>
      ${p.rows.map(r => `<tr data-qw="${r.id}"><td>${r.text}</td>${p.cols.map((c, k) => `<td class="c">
        <input class="xr-box" type="radio" name="${r.id}" value="${k}" aria-label="${esc(plain(r.text))}: ${esc(c)}"${String(A[r.id]) === String(k) ? ' checked' : ''}${dis(p.id)}></td>`).join('')}</tr>`).join('')}
      </tbody></table>`;
  }
  function gapsHTML(p) {
    const placed = M.gapsOf(p.text).map((_, g) => A[`${p.id}_g${g}`]).filter(Boolean);
    let g = 0;
    const text = p.text.replace(/\[\[[^\]]+\]\]/g, () => {
      const id = `${p.id}_g${g++}`;
      return `<button type="button" class="xr-gap" data-gap="${id}" data-qw="${id}" aria-label="Gap ${g}: ${esc(A[id] || 'empty')}"${dis(p.id)}>${esc(A[id] || '')}</button>`;
    });
    const left = [...placed];
    const bank = order(p.id, p.bank).map(w => {
      const i = left.indexOf(w), used = i >= 0;
      if (used) left.splice(i, 1);
      return `<button type="button" class="xr-word${used ? ' used' : ''}" data-word="${esc(w)}" aria-pressed="false"${dis(p.id)}>${esc(w)}</button>`;
    });
    return `<div class="xr-bank" role="group" aria-label="Words to use">${bank.join('')}</div><p class="xr-gaptext">${text}</p>`;
  }
  function tableHTML(p) {
    return `<table class="xr-table"><thead><tr>${p.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>
      ${p.rows.map((row, r) => `<tr>${row.map((c, k) => {
        if (!M.isInputCell(c)) return `<td>${c}</td>`;
        const id = `${p.id}_r${r}c${k}`;
        return `<td data-qw="${id}"><input class="xr-cell${c.mono ? ' mono' : ''}" data-a="${id}" value="${esc(A[id] || '')}" autocomplete="off" spellcheck="false"
          aria-label="${esc(p.head[k])}, row ${r + 1}"${dis(p.id)}></td>`;
      }).join('')}</tr>`).join('')}</tbody></table>`;
  }
  function openHTML(p) {
    const list = M.boxList(p), many = list.length > 1 || Array.isArray(p.boxes);
    return list.map((b, i) => {
      const id = `${p.id}_b${i}`;
      return `<div class="xr-space" data-qw="${id}">
        ${many ? `<label class="xr-space-label" for="${id}">${esc(b.label)}</label>` : `<label class="sr-only" for="${id}">Your answer</label>`}
        <textarea class="xr-lines" id="${id}" data-a="${id}" rows="${p.lines || 2 * (p.perBox || 1)}" spellcheck="true"${dis(p.id)}>${esc(A[id] || '')}</textarea>
        <div class="xr-margin" id="mg-${id}" aria-hidden="true"></div>
        <p class="xr-note" id="nt-${id}" hidden></p>
        <div class="xr-flag" id="fl-${id}" hidden></div></div>`;
    }).join('');
  }
  // You be the marker: for each piece of the answer, Mark / No mark, then the scheme line that decides it
  // (the line that earns it, or the line that refuses it), as an examiner annotates a script.
  function markerHTML(p) {
    const lines = p.scheme.map((s, i) => `<li value="${i + 1}"><span class="n" aria-hidden="true">${i + 1}</span><span>${s}</span></li>`).join('');
    return `<p class="xr-script-q">${p.q}</p>
      <div class="xr-script"><span class="xr-by">${esc(p.by)}'s answer</span>${p.answer}</div>
      <div class="xr-scheme"><h4>Mark scheme</h4><ol>${lines}</ol></div>
      <div class="xr-decide">${p.mps.map(m => {
        const name = `${p.id}_${m.id}`, ln = `${name}_line`;
        return `<div class="xr-dec" data-qw="${name}"><span class="q">${m.text}</span>
          <span class="xr-seg" role="radiogroup" aria-label="${esc(plain(m.text))}">
            <label><input type="radio" name="${name}" value="yes"${A[name] === 'yes' ? ' checked' : ''}${dis(p.id)}>${TICK.replace('class="tick"', 'width="16" height="16"')} Mark</label>
            <label><input type="radio" name="${name}" value="no"${A[name] === 'no' ? ' checked' : ''}${dis(p.id)}>${CROSS.replace('class="cross"', 'width="14" height="14"')} No mark</label>
          </span>
          <span class="xr-lineq" id="lq-${name}">Which line of the mark scheme decides it?</span>
          <span class="xr-seg xr-linepick" role="radiogroup" aria-labelledby="lq-${name}">${p.scheme.map((s, i) => `<label title="${esc(plain(s))}"><input type="radio" name="${ln}" value="${i + 1}" aria-label="Line ${i + 1}: ${esc(plain(s))}"${String(A[ln]) === String(i + 1) ? ' checked' : ''}${dis(p.id)}>${i + 1}</label>`).join('')}</span>
          <span class="xr-why" hidden>${p.why[m.id]}</span></div>`;
      }).join('')}</div>`;
  }
  function slipsHTML(p) {
    const fixing = A[`${p.id}_stage`] === 'fix';
    const sents = p.parts.map(s => `<button type="button" class="xr-sent" data-sent="${s.id}" data-qw="${s.id}" aria-pressed="${!!A[s.id]}"${fixing || locked(p.id) ? ' aria-disabled="true"' : ''}>${s.text}</button>`).join(' ');
    const fixes = !fixing ? '' : p.parts.filter(s => s.fix).map(s => `
      <fieldset class="xr-fix" data-qw="${s.id}_fix"><legend class="sr-only">Fix for: ${esc(plain(s.text))}</legend><p>${s.text}</p>
        ${order(s.id, s.fix.opts).map(([k, t]) => `<label><input class="xr-box" type="radio" name="${s.id}_fix" value="${esc(k)}"${A[`${s.id}_fix`] === k ? ' checked' : ''}${dis(p.id)}><span>${t}</span></label>`).join('')}
      </fieldset>`).join('');
    return `<p class="xr-script-q">${p.q}</p>
      <div class="xr-script"><span class="xr-by">${esc(p.by)}'s answer${fixing ? '' : ': click each sentence that is wrong'}</span>${sents}</div>${fixes}`;
  }
  // Match a point to its reason: the gap-fill mechanics, one gap per point, reasons plus decoys in the bank.
  function pairsHTML(p) {
    const ids = p.pairs.map((_, g) => `${p.id}_g${g}`);
    const left = ids.map(id => A[id]).filter(Boolean);
    const bank = order(p.id, [...p.pairs.map(x => x.reason), ...(p.decoys || [])]).map(w => {
      const i = left.indexOf(w), used = i >= 0;
      if (used) left.splice(i, 1);
      return `<button type="button" class="xr-word xr-reason${used ? ' used' : ''}" data-word="${esc(w)}" aria-pressed="false"${dis(p.id)}>${esc(w)}</button>`;
    });
    const rows = p.pairs.map((x, g) => `<li class="xr-pair"><span class="pt">${x.point}</span>
      <button type="button" class="xr-gap xr-slot" data-gap="${ids[g]}" data-qw="${ids[g]}" aria-label="Reason for: ${esc(plain(x.point))}: ${esc(A[ids[g]] || 'empty')}"${dis(p.id)}>${esc(A[ids[g]] || p.pick || 'Pick a reason')}</button></li>`).join('');
    return `<ol class="xr-pairs">${rows}</ol><div class="xr-bank xr-reasons" role="group" aria-label="Reasons to use">${bank.join('')}</div>`;
  }
  const KIND_HTML = { tick: tickHTML, grid: gridHTML, gaps: gapsHTML, pairs: pairsHTML, table: tableHTML, short: openHTML, explain: openHTML, marker: markerHTML, slips: slipsHTML };

  function partStem(p) {
    if (p.kind === 'marker') return `<span class="cmd" tabindex="0" data-tag="Exam technique" data-def="Read the answer against the mark scheme, exactly as an examiner would.">Mark</span> ${esc(p.by)}'s answer. Decide whether each part of it earns a mark.`;
    if (p.kind === 'slips') return A[`${p.id}_stage`] === 'fix'
      ? `All the slips found. Now pick the right version of each one.`
      : `${esc(p.by)}'s answer has some slips. Find each wrong sentence, then fix it.`;
    return stemHTML(p.stem);
  }
  function partHTML(p) {
    const max = M.maxMarks(p);
    return `<div class="xr-part q-card" id="part-${p.id}">
      <div class="xr-label">${esc(p.label || '')}</div>
      <div class="xr-body">
        <h3 class="xr-stem"><span class="s">${partStem(p)}</span>
          <span class="xr-marks"><span class="xr-got" id="got-${p.id}" role="img"></span><span aria-label="${max} mark${max === 1 ? '' : 's'}">[${max}]</span></span></h3>
        <div class="xr-answer" id="ans-${p.id}">${KIND_HTML[p.kind](p)}</div>
        <div class="xr-actions"><button type="button" class="xr-check" id="check-${p.id}" data-check="${p.id}">Check answer</button></div>
        <p class="xr-fb" id="fb-${p.id}" role="status" aria-live="polite"></p>
        <div id="ms-${p.id}"></div>
        ${p.card ? cardHTML(p) : `<div class="xr-needed" id="nd-${p.id}" hidden></div>`}
      </div></div>`;
  }
  // A warm-up part's knowledge card: shown once the part has been checked, so students try first.
  function cardHTML(p) {
    const c = p.card;
    return `<aside class="xr-card" id="card-${p.id}" aria-label="Knowledge card: ${esc(c.title)}" hidden>
      <h4><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>${esc(c.title)}</h4>
      <div class="xr-cardbody">${c.body}</div>
      ${c.trap ? `<p class="xr-trap"><b>Exam trap</b> ${c.trap}${M.trapSeen(c.trapSrc)}</p>` : ''}</aside>`;
  }
  const showCard = pid => { const c = document.getElementById('card-' + pid); if (c) c.hidden = false; };
  function redrawPart(pid) {
    const ans = document.getElementById('ans-' + pid);
    ans.innerHTML = KIND_HTML[byId[pid].kind](byId[pid]);
    document.querySelector(`#part-${pid} .xr-stem .s`).innerHTML = partStem(byId[pid]);
    glossify(ans);
  }

  // ── Page frame: header, a tab per chunk, panels ───────────────────────────────
  const numbered = QUESTIONS.filter(q => !M.isWarm(q));
  const qNum = q => numbered.indexOf(q) + 1;
  const qMarks = q => M.totalMarks(q.parts);
  const KIND_LABEL = { exam: 'Exam question', technique: 'Exam technique', recall: 'Quick recall', warmup: 'Warm-up' };
  const BULB = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>';
  document.getElementById('xr-code').textContent = `${PAPER.code} · ${PAPER.spec || PAPER.area}`;
  // The spec area's colour (spec-colours.css) and a big badge with its number, so the teacher sees the topic at a glance.
  const area = M.specOf(PAPER.area);
  if (area.spec) {
    document.body.dataset.spec = area.spec;
    if (area.spec2) document.body.dataset.spec2 = area.spec2;
    const name = getComputedStyle(document.body).getPropertyValue('--sp-name').trim().replace(/^['"]|['"]$/g, '');
    const badge = document.createElement('span');
    badge.className = 'xr-specbadge';
    badge.innerHTML = area.spec === 'skills' ? '<small>Skills</small>'
      : `${esc(area.spec)}${area.spec2 ? ' + ' + esc(area.spec2) : ''}${name && !area.spec2 ? `<small>${esc(name)}</small>` : ''}`;
    document.getElementById('xr-code').before(badge);
  }
  document.getElementById('xr-title').innerHTML = `${esc(PAPER.title)}<small>J277 revision · aim for full marks first time</small>`;
  const tabBar = document.getElementById('tab-bar');
  const chunkMarks = c => M.totalMarks(M.coreParts(sheetsIn(c.id)));
  tabBar.innerHTML = CH.map((c, i) => `<button type="button" class="xr-tab" role="tab" id="tab-${i}" aria-controls="panel-${i}" aria-selected="${i === 0}" data-idx="${i}">
      <span class="n">${i + 1}</span><span class="t"><b>${esc(c.title)}</b><span>[${chunkMarks(c)}]</span></span></button>`).join('')
    + `<button type="button" class="xr-tab" role="tab" id="tab-r" aria-controls="panel-r" aria-selected="false" data-idx="r">
      <span class="n">★</span><span class="t"><b>Exam Rush</b><span>extension</span></span></button>`
    + `<button type="button" class="xr-tab" role="tab" id="tab-c" aria-controls="panel-c" aria-selected="false" data-idx="c">
      <span class="n">✓</span><span class="t"><b>Spec check</b><span>your RAG</span></span></button>`;
  function sheetHTML(q) {
    const warm = M.isWarm(q), c = chunkById[q.chunk];
    const head = warm
      ? `<div class="xr-qhead"><span class="xr-qnum warm">${BULB}</span>
          <div><span class="xr-kind warmup">Warm-up · learn it, then use it</span><h2>${esc(c.title)}: what you need</h2></div>
          <span class="xr-qtotal">[${qMarks(q)} marks]</span></div>`
      : `<div class="xr-qhead"><span class="xr-qnum">${qNum(q)}</span>
          <div><span class="xr-kind ${q.style}">${KIND_LABEL[q.style]}${q.level === 'challenge' ? ' · ★ extension' : ''}</span><h2>${esc(q.title)}</h2></div>
          <span class="xr-qtotal">[${qMarks(q)} marks]</span></div>`;
    const body = `${q.context ? `<div class="xr-context">${q.context}</div>` : ''}${q.parts.map(partHTML).join('')}
        <div class="xr-actions xr-gold-row" hidden><button type="button" class="xr-btn2" data-gold="${q.id}">↺ Try for Gold</button>
          <span class="xr-note">Every part again, for full marks first time. Your best marks are kept.</span></div>`;
    return warm
      ? `<article class="xr-sheet xr-warm" data-sheet="${q.id}">${head}
          <div class="xr-fold" hidden><p><b>Warm-up done.</b> The cards are folded away: answer the exam questions from memory, as in the exam.</p>
            <button type="button" class="xr-btn2" data-open-cards="${q.chunk}" hidden>Open the cards</button></div>
          <div class="xr-warmbody"><p class="xr-intro">Try each one first. When you check it, a knowledge card shows what the exam questions need.</p>${body}</div></article>`
      : `<article class="xr-sheet" data-sheet="${q.id}">${head}${body}</article>`;
  }
  const main = document.getElementById('main');
  main.innerHTML = CH.map((c, i) => {
    const warm = sheetsIn(c.id).filter(M.isWarm), exam = examIn(c.id);
    const from = (c.combines || []).map(id => chunkById[id]?.title).filter(Boolean);
    return `<section class="xr-panel${i === 0 ? ' active' : ''}" id="panel-${i}" role="tabpanel" aria-labelledby="tab-${i}" tabindex="-1" data-chunk="${c.id}">
      <div class="xr-lockslot"></div>
      <div class="xr-chunkbody">
        ${from.length ? `<p class="xr-combines">These questions need ${from.map(t => `<b>${esc(t)}</b>`).join(', ').replace(/, (?=[^,]*$)/, ' and ')} at once.</p>` : ''}
        ${warm.map(sheetHTML).join('')}
        ${warm.length ? `<div class="xr-wait" hidden>${LOCK}<p>Finish the warm-up to open the exam question${exam.length === 1 ? '' : 's'}.</p></div>` : ''}
        ${exam.map(sheetHTML).join('')}
      </div></section>`;
  }).join('')
    + `<section class="xr-panel" id="panel-r" role="tabpanel" aria-labelledby="tab-r" tabindex="-1">
        <div class="xr-sheet xr-lock" id="rush-lock"><h2>Exam Rush opens when you finish</h2>
          <p>Get full marks on every question (the ★ one doesn't count), then come back for quick-fire exam questions against the clock.</p></div>
        <article class="xr-sheet" id="rush-host" hidden></article></section>`
    + `<section class="xr-panel" id="panel-c" role="tabpanel" aria-labelledby="tab-c" tabindex="-1"><article class="xr-sheet xr-check-sheet" id="checklist"></article></section>`;

  function showTab(idx) {
    if (String(idx) !== 'r') rush?.leave();
    document.querySelectorAll('.xr-tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.idx === String(idx))));
    document.querySelectorAll('.xr-panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + idx));
    if (idx === 'c') renderChecklist();
    if (idx === 'r') openRush();
    window.scrollTo({ top: 0 });
  }
  tabBar.addEventListener('click', e => { const t = e.target.closest('.xr-tab'); if (t) showTab(t.dataset.idx); });
  tabBar.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const tabs = [...tabBar.querySelectorAll('.xr-tab')], i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    next.focus();
    showTab(next.dataset.idx);
  });

  // ── Answering ─────────────────────────────────────────────────────────────────
  const clearMarks = el => el?.classList.remove('is-correct', 'is-wrong', 'is-part', 'is-unrec');
  document.addEventListener('change', e => {
    const t = e.target;
    if (!t.matches?.('.xr-main input[type=radio], .xr-main input[type=checkbox]')) return;
    const p = byId[t.name];
    if (p?.kind === 'tick' && Array.isArray(p.a)) A[t.name] = [...document.querySelectorAll(`input[name="${t.name}"]:checked`)].map(x => x.value);
    else A[t.name] = t.value;
    clearMarks(t.closest('[data-qw], .xr-opt'));
    if (p?.kind === 'tick') document.querySelectorAll(`#ans-${p.id} .xr-opt`).forEach(o => { clearMarks(o); o.querySelector('.xr-why')?.setAttribute('hidden', ''); });
    save();
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (!t.dataset?.a) return;
    A[t.dataset.a] = t.value;
    clearMarks(t.closest('[data-qw]'));
    save();
  });

  // Gap fill: pick a word, then a gap (or a gap, then a word). A filled gap clicked again gives its word back.
  let held = null;
  function placeWord(pid, gapId, word) {
    A[gapId] = word;
    save();
    held = null;
    redrawPart(pid);
    document.querySelector(`[data-gap="${gapId}"]`)?.focus();
  }
  // Drag and drop as well (mouse or touch): drag a word onto a gap, or a filled gap's word to another gap.
  // A drag only starts after a 6px move, so a plain click still picks the word up.
  let drag = null, justDragged = false;
  const gapAt = (x, y, pid) => document.elementFromPoint(x, y)?.closest(`#ans-${pid} .xr-gap:not(:disabled)`) || null;
  const endDrag = () => {
    if (!drag) return;
    drag.ghost?.remove();
    drag.src.classList.remove('dragging');
    document.querySelectorAll('.xr-gap.over').forEach(x => x.classList.remove('over'));
    drag = null;
  };
  document.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const src = e.target.closest('.xr-word:not(.used), .xr-gap');
    if (!src || src.disabled) return;
    const pid = src.closest('.xr-part')?.id.slice(5);
    const word = src.classList.contains('xr-word') ? src.dataset.word : A[src.dataset.gap];
    if (!pid || !word) return;
    drag = { pid, word, src, from: src.classList.contains('xr-gap') ? src.dataset.gap : null, x: e.clientX, y: e.clientY, ghost: null };
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      drag.ghost = Object.assign(document.createElement('div'), { className: 'xr-word xr-ghost', textContent: drag.word });
      drag.ghost.setAttribute('aria-hidden', 'true');
      document.body.append(drag.ghost);
      drag.src.classList.add('dragging');
    }
    e.preventDefault();
    drag.ghost.style.transform = `translate(${e.clientX + 8}px, ${e.clientY + 8}px)`;
    const over = gapAt(e.clientX, e.clientY, drag.pid);
    document.querySelectorAll('.xr-gap.over').forEach(x => x !== over && x.classList.remove('over'));
    over?.classList.add('over');
  });
  document.addEventListener('pointerup', e => {
    if (!drag?.ghost) { drag = null; return; }
    const { pid, word, from } = drag, gap = gapAt(e.clientX, e.clientY, pid);
    endDrag();
    justDragged = true;
    setTimeout(() => { justDragged = false; }, 0);
    if (!gap || gap.dataset.gap === from) return;
    if (from) delete A[from];
    placeWord(pid, gap.dataset.gap, word);
  });
  document.addEventListener('pointercancel', endDrag);

  document.addEventListener('click', e => {
    if (justDragged) return;
    const w = e.target.closest('.xr-word'), g = e.target.closest('.xr-gap'), s = e.target.closest('.xr-sent');
    if (w && !w.disabled) {
      const pid = w.closest('.xr-part').id.slice(5);
      const target = document.querySelector(`#ans-${pid} .xr-gap.target`);
      if (target) return placeWord(pid, target.dataset.gap, w.dataset.word);
      const on = w.getAttribute('aria-pressed') !== 'true';
      document.querySelectorAll(`#ans-${pid} .xr-word`).forEach(x => x.setAttribute('aria-pressed', 'false'));
      w.setAttribute('aria-pressed', String(on));
      held = on ? { pid, word: w.dataset.word } : null;
    } else if (g && !g.disabled) {
      const pid = g.closest('.xr-part').id.slice(5), id = g.dataset.gap;
      if (held?.pid === pid) return placeWord(pid, id, held.word);
      if (A[id]) { delete A[id]; save(); redrawPart(pid); document.querySelector(`[data-gap="${id}"]`)?.focus(); return; }
      document.querySelectorAll(`#ans-${pid} .xr-gap`).forEach(x => x.classList.toggle('target', x === g && !x.classList.contains('target')));
    } else if (s && s.getAttribute('aria-disabled') !== 'true') {
      const id = s.dataset.sent;
      A[id] = !A[id];
      if (!A[id]) delete A[id];
      s.setAttribute('aria-pressed', String(!!A[id]));
      clearMarks(s);
      save();
    }
  });

  // ── Checking ──────────────────────────────────────────────────────────────────
  const coolLeft = pid => Math.max(0, Math.ceil(((state.coolUntil[pid] || 0) - Date.now()) / 1000));
  function startCooldown(pid) {
    const btn = document.getElementById('check-' + pid);
    const tick = () => {
      const s = coolLeft(pid);
      if (locked(pid)) return;
      btn.disabled = s > 0;
      btn.textContent = s > 0 ? `Read the notes… ${s}s` : 'Check again';
      if (s > 0) setTimeout(tick, 250);
    };
    tick();
  }
  function penalise(pid) {
    state.coolUntil[pid] = Date.now() + M.COOLDOWN_SECONDS * 1000;
    save();
    startCooldown(pid);
    return M.COOLDOWN_SECONDS;
  }
  function say(pid, text, cls) {
    const fb = document.getElementById('fb-' + pid);
    fb.className = 'xr-fb';
    void fb.offsetWidth;
    fb.className = 'xr-fb ' + cls + (cls === 'bad' ? ' shake' : '');
    fb.textContent = text;
  }
  function showGot(pid, marks, max) {
    const got = document.getElementById('got-' + pid);
    got.textContent = marks;
    got.className = 'xr-got show ' + (marks >= max ? 'full' : marks ? 'part' : 'zero');
    got.setAttribute('aria-label', `${marks} of ${max} marks`);
  }
  // Records a check's marks: best always, and first / mastery on the first check of an attempt.
  function record(pid, marks) {
    state.best[pid] = Math.max(state.best[pid] || 0, marks);
    if (!state.stale[pid]) {
      if (state.first[pid] === undefined) state.first[pid] = marks;
      state.mastery[pid] = Math.max(state.mastery[pid] || 0, marks);
      state.stale[pid] = true;
    }
    state.checks[pid] = (state.checks[pid] || 0) + 1;
  }

  function highlight(pid, res) {
    const box = document.getElementById('part-' + pid);
    for (const [id, ok] of Object.entries(res)) {
      box.querySelectorAll(`[data-qw="${id}"]`).forEach(el => { el.classList.remove('is-correct', 'is-wrong', 'is-part'); el.classList.add(ok ? 'is-correct' : 'is-wrong'); });
    }
  }
  function showTickResult(p) {
    const right = [].concat(p.a);
    document.querySelectorAll(`#ans-${p.id} .xr-opt`).forEach(o => {
      const chosen = o.querySelector('input').checked;
      clearMarks(o);
      if (!chosen) return;
      o.classList.add(right.includes(o.dataset.opt) ? 'is-correct' : 'is-wrong');
      o.querySelector('.xr-why')?.removeAttribute('hidden');
    });
  }
  function showOpenResult(p, r) {
    for (const [id, b0] of Object.entries(r.boxes)) {
      // Not recognised, then checked by the examiner and not given: a cross, with the examiner's reason.
      const ruled = b0.unrec && state.flags[id]?.t === String(A[id] || '') && state.flags[id].verdict === 'no';
      const b = ruled ? { ...b0, unrec: false, ann: null, why: '' } : b0;
      const space = document.querySelector(`[data-qw="${id}"]`), mg = document.getElementById('mg-' + id), nt = document.getElementById('nt-' + id);
      space.classList.remove('is-correct', 'is-wrong', 'is-part', 'is-unrec');
      space.classList.add(b.marks >= b.max ? 'is-correct' : b.marks ? 'is-part' : b.unrec ? 'is-unrec' : 'is-wrong');
      mg.innerHTML = TICK.repeat(b.marks) + (b.flag?.length ? `<span class="xr-ann flag" title="${ANN.FLAG}">FLAG</span>` : '')
        + (b.ann ? `<span class="xr-ann" title="${esc(ANN[b.ann] || b.ann)}">${esc(b.ann)}</span>` : '') + (!b.marks && !b.ann ? CROSS : '');
      const words = `${b.marks} of ${b.max} mark${b.max === 1 ? '' : 's'}${b.ann ? `, ${ANN[b.ann] || b.ann}` : ''}`;
      const ask = b.unrec && !(flagUrl() && M.flaggable(p)) ? ' If you think it does, ask your teacher.' : b.unrec && autoDue(p.id, id, String(A[id] || '')) ? ' An examiner is checking it.' : '';
      nt.innerHTML = `<span class="sr-only">${words}. </span>${b.why ? esc(b.why + ask) : ''}`;
      nt.hidden = !b.why;
      space.setAttribute('aria-label', words);
      paintFlag(p, id, b);
    }
  }
  // The mark scheme under an open answer: the points earned straight away, every point once the
  // part has full marks or after a second check.
  function showScheme(p, r) {
    const full = locked(p.id) || (state.checks[p.id] || 0) >= 2;
    const got = new Set(Object.values(r?.boxes || {}).flatMap(b => b.credit));
    const rows = p.mps.map((m, n) => {
      const has = got.has(m.id);
      if (!full && !has) return '';
      const exps = (m.exp || []).map((x, k) => `<div class="exp">${got.has(`${m.id}.${k}`) ? '✓ ' : ''}${msText(x.text)}</div>`).join('');
      return `<tr class="${has ? 'got' : ''}"><td class="mp">MP${n + 1}${has ? ' ✓' : ''}</td><td>${msText(m.text)}${exps}</td></tr>`;
    }).join('');
    // An open list ("e.g."): the points above are examples, and any valid answer of the kind earns.
    const opens = [...new Map(M.boxList(p).map(b => M.openFor(p, b)).filter(Boolean).map(o => [o.category, o])).values()];
    const other = opens.map(o => `<tr class="eg${got.has(M.OTHER) ? ' got' : ''}"><td class="mp">e.g.${got.has(M.OTHER) ? ' ✓' : ''}</td><td>Any other valid ${esc(o.category)}${o.fit ? `: ${esc(o.fit)}` : ''}</td></tr>`).join('');
    const hidden = p.mps.filter(m => !got.has(m.id)).length;
    // The scheme's own refusals only: our hints ('ours') show in the margin note, never as mark scheme.
    const guide = (p.refuse || []).filter(x => x.src && x.src !== 'ours')
      .map(x => `<tr><td class="mp guide">${esc(x.ann || 'Not accepted')}</td><td>${esc(x.why)}</td></tr>`).join('');
    const texts = p.mps.flatMap(m => [m.text, ...(m.exp || []).map(x => x.text)]);
    const conv = [texts.some(t => M.boldRuns(t).length) && '<b>Bold</b>: that idea must be in your answer, in any words.',
      texts.some(t => M.exactRules(t).length) && '<u>Underlined</u>: those exact words must be in your answer.'].filter(Boolean);
    const per = p.kind === 'explain' ? `1 mark for each point, 1 more for its expansion, to max ${M.maxMarks(p)}.` : `1 mark for each point, to max ${M.maxMarks(p)}.`;
    document.getElementById('ms-' + p.id).innerHTML = `<details class="xr-ms" open><summary>Mark scheme <small>${esc(per)}</small></summary>
      <table><thead><tr><th>Point</th><th>Answer</th></tr></thead><tbody>${rows}
      ${!full && hidden ? `<tr class="hid"><td></td><td>${hidden} more mark point${hidden === 1 ? '' : 's'}: shown after your next check.</td></tr>` : ''}${other}
      ${full ? guide : ''}</tbody></table>${conv.length ? `<p class="xr-conv">${conv.join(' ')}</p>` : ''}</details>`;
  }

  function checkPart(pid) {
    const p = byId[pid];
    if (locked(pid) || coolLeft(pid)) return;
    if (window.Classroom?.verifyAuth?.() === false) return;
    const notYet = M.partBlocker(p, A);
    if (notYet) return say(pid, notYet, 'info');
    const r = M.markPart(p, A), max = r.max;
    if (M.flaggable(p) && !state.stale[pid]) state.firstText[pid] = Object.fromEntries(M.boxList(p).map((_, i) => [`${pid}_b${i}`, String(A[`${pid}_b${i}`] || '')]));

    if (p.kind === 'slips' && A[`${pid}_stage`] !== 'fix') return checkFlags(p, r);
    if (p.kind === 'slips') {
      // The first go at the fixes completes the attempt's first-time marks: flags + fixes.
      if (!state.stale[pid + ':fix']) {
        const firstTotal = Number(A[`${pid}_s1`] || 0) + (r.marks - p.parts.filter(s => s.fix).length);
        if (state.first[pid] === undefined) state.first[pid] = firstTotal;
        state.mastery[pid] = Math.max(state.mastery[pid] || 0, firstTotal);
        state.stale[pid + ':fix'] = true;
      }
      state.best[pid] = Math.max(state.best[pid] || 0, r.marks);
      state.checks[pid] = (state.checks[pid] || 0) + 1;
    } else record(pid, r.marks);

    const blind = M.BLIND_KINDS.has(p.kind) && r.marks < max && M.tooManyWrong(r.res);
    if (blind) document.querySelectorAll(`#part-${pid} .is-correct, #part-${pid} .is-wrong`).forEach(clearMarks);
    else if (p.kind === 'tick') showTickResult(p);
    else if (p.kind === 'short' || p.kind === 'explain') { showOpenResult(p, r); }
    else highlight(pid, r.res);
    if (p.kind === 'marker') document.querySelectorAll(`#ans-${pid} .xr-dec`).forEach(d => { if (d.classList.contains('is-correct')) d.querySelector('.xr-why').hidden = false; });
    showGot(pid, r.marks, max);

    if (r.marks >= max) {
      state.full[pid] = true;
      const firstTime = (state.checks[pid] || 0) === 1 && (p.kind !== 'slips' || state.mastery[pid] >= max);
      say(pid, `Full marks: ${max} / ${max}.${firstTime ? ' First time, as in the exam.' : ''}`, 'ok');
      lockPart(pid);
    } else {
      const secs = penalise(pid);
      const hint = blind ? `Too many wrong to show which: read each one again.`
        : p.kind === 'short' || p.kind === 'explain' ? 'Read the notes in the margin and the mark scheme, then improve your answer.'
        : p.kind === 'marker' ? 'Look again at the ones in red against the mark scheme.'
        : 'Change the ones in red.';
      say(pid, `${r.marks} of ${max} marks. ${hint} You can check again in ${secs} seconds.`, 'bad');
    }
    if (p.kind === 'short' || p.kind === 'explain') showScheme(p, r);
    if (p.card) showCard(pid); else showNeeded(pid);
    save();
    afterCheck();
    if (p.kind === 'short' || p.kind === 'explain') autoCheck(p, r);
  }

  // ── "I think this deserves a mark" (off while FLAG_URL is empty) ─────────────────
  // After a check, an answer space that lost marks offers a flag: the web app asks an AI examiner to
  // compare the words with the mark scheme. A "yes" gives the mark at once (best marks, and gold if
  // the words are the ones checked first time; never the First go mark). Like a cricket review: a flag
  // the examiner upholds is kept, one it doesn't is lost; FLAGS_PER_AREA to lose in each area (tab),
  // and FLAGS_MAX_PER_AREA in all, upheld or not.
  const flagUrl = () => globalThis.XR_FLAG_URL || FLAG_URL;
  const areaOf = pid => qOf[pid]?.chunk || 'all';
  const count = (k, pid) => (state[k] || {})[areaOf(pid)] || 0;
  const flagsLeft = pid => Math.max(0, Math.min(FLAGS_PER_AREA - count('flagsLost', pid), FLAGS_MAX_PER_AREA - count('flagsTried', pid)));
  const setCount = (k, pid, n) => { state[k] = { ...(state[k] || {}), [areaOf(pid)]: n }; };
  const autoFailed = new Set();   // box + words whose automatic check couldn't run (this visit)
  const autoDue = (pid, id, text) => autoLeft(pid) > 0 && !autoFailed.has(id + '\n' + text);
  const autoLeft = pid => Math.max(0, AUTO_CHECKS_PER_AREA - count('autoTried', pid));
  // Open lists ("e.g."): an answer the rules don't recognise goes to the examiner straight away, using
  // no flag (AUTO_CHECKS_PER_AREA a section). Its words are judged once; a "no" turns it into a cross.
  async function autoCheck(p, r) {
    if (!flagUrl() || !M.flaggable(p)) return;
    for (const [id, b] of Object.entries(r.boxes)) {
      const text = String(A[id] || '');
      if (!b.unrec || state.flags[id]?.t === text || !autoDue(p.id, id, text)) continue;
      await sendFlag(id, true);
    }
  }
  const lessonFolder = () => decodeURIComponent(location.pathname).split('/').slice(-2, -1)[0];
  function paintFlag(p, boxId, b) {
    const el = document.getElementById('fl-' + boxId);
    if (!el) return;
    const text = String(A[boxId] || ''), seen = state.flags[boxId];
    const judged = seen && seen.t === text;
    const left = flagsLeft(p.id);
    const can = !!flagUrl() && M.flaggable(p) && !locked(p.id) && b.marks < b.max && text.trim() && !judged && left > 0
      && !(b.unrec && autoDue(p.id, boxId, text));
    if (judged && seen.verdict === 'no') {
      el.hidden = false;
      el.innerHTML = `<p class="xr-flag-no"><b>Examiner:</b> no mark for these words. ${flagWhy(p, seen, text)}</p>`;
    } else if (can) {
      el.hidden = false;
      el.innerHTML = `<button type="button" class="xr-btn2 xr-flag-btn" data-flag="${boxId}">I think this deserves a mark</button>
        <span class="xr-note">${left} flag${left === 1 ? '' : 's'} left in ${esc(chunkById[areaOf(p.id)]?.title || 'this section')}. An examiner checks your words against the mark scheme. Like a cricket review: if the examiner agrees, you keep your flag (up to ${FLAGS_MAX_PER_AREA} flags in a section).</span>`;
    } else { el.hidden = true; el.innerHTML = ''; }
  }
  // Why a flag wasn't upheld, built by the page from fixed parts: the reason code's own sentence,
  // the student's own words (only if they really are in the answer) and the mark point it needed
  // (only once the scheme shows every point). No words written by the AI are shown.
  function flagWhy(p, seen, text) {
    const phrase = FLAG_ISSUES[seen.issue] || FLAG_ISSUES.none;
    const q = String(seen.quote || '').trim();
    const quoted = q && text.toLowerCase().includes(q.toLowerCase()) ? `“${esc(q)}” ` : 'Your answer ';
    const [mid, k] = String(seen.missing || '').split('.');
    const m = p.mps.find(x => x.id === mid), mp = m && (k === undefined ? m.text : m.exp?.[Number(k)]?.text);
    const full = locked(p.id) || (state.checks[p.id] || 0) >= 2;
    const need = !mp ? '' : full ? ` The mark scheme needs: ${msText(mp)}.` : ' The point it needs shows in the mark scheme after your next check.';
    return `${quoted}${phrase}.${need}`;
  }
  async function sendFlag(boxId, auto = false) {
    const pid = boxId.replace(/_b\d+$/, ''), p = byId[pid], box = Number(boxId.match(/_b(\d+)$/)[1]);
    const el = document.getElementById('fl-' + boxId), text = String(A[boxId] || '');
    if (!p || !el || (auto ? autoLeft(pid) : flagsLeft(pid)) <= 0) return;
    el.hidden = false;
    el.innerHTML = `<p class="xr-flag-wait" role="status">${auto ? 'Not on our list, so an examiner is checking it…' : 'Asking an examiner…'}</p>`;
    const r0 = M.markPart(p, A), have = r0.boxes[boxId]?.credit || [];
    const res = window.Classroom?.askMarkFlag
      ? await window.Classroom.askMarkFlag(flagUrl(), { lesson: lessonFolder(), part: pid, box, answer: text, have, ...(auto ? { auto: true } : {}) })
      : { ok: false, error: 'signed-out' };
    if (res?.ok && (res.verdict === 'yes' || res.verdict === 'no')) {
      if (auto) setCount('autoTried', pid, typeof res.auto === 'number' ? res.auto : count('autoTried', pid) + 1);
      else {
        const lost = count('flagsLost', pid), tried = count('flagsTried', pid);
        setCount('flagsLost', pid, typeof res.lost === 'number' ? res.lost : res.verdict === 'yes' ? lost : lost + 1);
        setCount('flagsTried', pid, typeof res.used === 'number' ? res.used : tried + 1);
      }
      state.flags[boxId] = { t: text, verdict: res.verdict, issue: String(res.issue || ''), missing: String(res.missing || ''), quote: String(res.quote || '').slice(0, 120) };
      if (res.verdict === 'yes' && Array.isArray(res.credit) && res.credit.length) {
        A[boxId + '_fl'] = { t: text, c: res.credit.map(String) };
        const r = M.markPart(p, A);
        state.best[pid] = Math.max(state.best[pid] || 0, r.marks);
        // Gold: the words checked first time this attempt, with the examiner's marks.
        const first = state.firstText[pid];
        if (first && first[boxId] === text) {
          const asFirst = { ...first, [boxId + '_fl']: A[boxId + '_fl'] };
          for (const k of Object.keys(A)) if (k.startsWith(pid + '_b') && k.endsWith('_fl') && first[k.slice(0, -3)] === A[k].t) asFirst[k] = A[k];
          state.mastery[pid] = Math.max(state.mastery[pid] || 0, M.markPart(p, asFirst).marks);
        }
        showGot(pid, r.marks, r.max);
        if (r.marks >= r.max) { state.full[pid] = true; lockPart(pid); say(pid, `Full marks: ${r.max} / ${r.max}. An examiner agreed with your answer.`, 'ok'); }
        else say(pid, `${r.marks} of ${r.max} marks. An examiner agreed with your answer: +${r.marks - r0.marks}.`, 'info');
        showOpenResult(p, r);
        showScheme(p, r);
        if (r.marks >= r.max) showNeeded(pid);
        save();
        afterCheck();
      } else {
        save();
        showOpenResult(p, r0);
      }
      return;
    }
    if (auto) {
      // An automatic check that couldn't run: the answer stays "not recognised", with the flag button.
      if (res?.error === 'limit') { setCount('autoTried', pid, AUTO_CHECKS_PER_AREA); save(); }
      autoFailed.add(boxId + '\n' + text);
      showOpenResult(p, r0);
      return;
    }
    if (res?.error === 'limit') { setCount('flagsLost', pid, FLAGS_PER_AREA); save(); }
    const why = res?.error === 'limit' ? 'You have no flags left in this section.'
      : res?.error === 'signed-out' || res?.error === 'no-token' ? 'Open this page from Google Classroom to use a flag.'
      : 'The examiner can\'t check right now. Your flag hasn\'t been used: try again later.';
    el.innerHTML = `<p class="xr-flag-no" role="status">${why}</p>`;
    setTimeout(() => showOpenResult(p, r0), 6000);
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-flag]'); if (b) { b.disabled = true; sendFlag(b.dataset.flag); } });

  // After a lost mark: links to the warm-up cards that teach what this part needs.
  function showNeeded(pid) {
    const nd = document.getElementById('nd-' + pid);
    if (!nd) return;
    const feeders = M.feedersOf(QUESTIONS, pid).filter(w => w.card);
    nd.hidden = !feeders.length || locked(pid) || !state.checks[pid];
    if (nd.hidden) return;
    nd.innerHTML = `<span>You needed:</span> ${feeders.map(w => `<button type="button" class="xr-btn2" data-need="${w.id}">${BULB_SM}${esc(w.card.title)}</button>`).join(' ')}`;
  }
  const BULB_SM = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>';

  // Spot the slips, stage 1: only flagged sentences are coloured; the message says how many are still hiding.
  function checkFlags(p, r) {
    const pid = p.id, flagged = p.parts.filter(s => A[s.id]);
    const found = flagged.filter(s => s.fix).length, wrong = flagged.length - found, slips = p.parts.filter(s => s.fix).length;
    if (A[`${pid}_s1`] === undefined) A[`${pid}_s1`] = String(r.marks);
    state.best[pid] = Math.max(state.best[pid] || 0, r.marks);
    if (found === slips && !wrong) {
      A[`${pid}_stage`] = 'fix';
      save();
      redrawPart(pid);
      highlight(pid, r.res);
      say(pid, `All ${slips} slips found. Now pick the right version of each one, then check.`, 'ok');
      afterCheck();
      return;
    }
    const hide = wrong * 2 > flagged.length;
    if (hide) document.querySelectorAll(`#part-${pid} .xr-sent`).forEach(clearMarks); else highlight(pid, r.res);
    const bits = [];
    if (hide) bits.push(`only ${found} of the ${flagged.length} you flagged ${found === 1 ? 'is a slip' : 'are slips'}`);
    else {
      if (found) bits.push(`${found} in green ${found === 1 ? 'is a slip' : 'are slips'}`);
      if (wrong) bits.push(`${wrong} in red ${wrong === 1 ? 'is' : 'are'} right, so un-flag ${wrong === 1 ? 'it' : 'them'}`);
    }
    if (slips - found) bits.push(`${slips - found} ${slips - found === 1 ? 'slip is' : 'slips are'} still hiding`);
    const secs = penalise(pid);
    say(pid, `${bits.join('; ')}. You can check again in ${secs} seconds.`.replace(/^./, c => c.toUpperCase()), 'bad');
    save();
    afterCheck();
  }

  function lockPart(pid) {
    const btn = document.getElementById('check-' + pid);
    btn.textContent = 'Full marks';
    btn.classList.add('done');
    btn.disabled = true;
    document.querySelectorAll(`#ans-${pid} input, #ans-${pid} textarea, #ans-${pid} button`).forEach(x => { x.disabled = true; });
    document.querySelectorAll(`#ans-${pid} .xr-sent`).forEach(x => x.setAttribute('aria-disabled', 'true'));
  }

  // ── Score, Classroom, progress ────────────────────────────────────────────────
  const core = M.coreQuestions(QUESTIONS);
  function submitScore() {
    const pct = M.calcScore(QUESTIONS, state.best, state.mastery);
    window.ActivityUI?.setScore(pct);
    window.Classroom?.setLive?.({ task: `${core.filter(q => M.questionDone(q, state.best)).length}/${core.length}` }, title);
    window.Classroom?.submitGrade(pct, title);
  }
  function paintProgress() {
    const em = M.examMark(QUESTIONS, state.first);
    document.getElementById('xr-exam').textContent = `${em.got} / ${em.of}`;
    document.getElementById('progress-fill').style.width = M.calcScore(QUESTIONS, state.best, state.mastery) + '%';
    const everyDone = M.allDone(QUESTIONS, state.best);
    CH.forEach((c, i) => {
      const qs = M.coreQuestions(sheetsIn(c.id));
      const tab = document.getElementById('tab-' + i);
      const done = qs.length > 0 && qs.every(q => M.questionDone(q, state.best)), gold = done && qs.every(q => M.questionGold(q, state.mastery));
      const marks = M.totalMarks(qs.flatMap(q => q.parts)), got = qs.flatMap(q => q.parts).reduce((s, p) => s + Math.min(state.best[p.id] || 0, M.maxMarks(p)), 0);
      tab.classList.toggle('done', done);
      tab.classList.toggle('gold', gold);
      tab.querySelector('.t span').textContent = done ? (gold ? 'gold' : 'done') : got ? `${got} / ${marks}` : `[${marks}]`;
    });
    for (const q of QUESTIONS) {
      const done = M.questionDone(q, state.best), gold = done && M.questionGold(q, state.mastery);
      document.querySelector(`[data-sheet="${q.id}"] .xr-gold-row`).hidden = !(everyDone && done && !gold && q.level !== 'challenge');
    }
    paintChunks();
    paintRush();
  }

  // ── Exam Rush: the early-finisher game, once every core question has full marks ─────────
  let rush = null, rushLoading = false;
  const rushOpen = () => teacher || M.allDone(QUESTIONS, state.best);
  function paintRush() {
    const open = rushOpen();
    document.getElementById('tab-r').classList.toggle('locked', !open);
    document.getElementById('tab-r').querySelector('.n').innerHTML = open ? '★' : LOCK;
    document.getElementById('rush-lock').hidden = open;
    document.getElementById('rush-host').hidden = !open;
  }
  async function openRush() {
    paintRush();
    if (!rushOpen() || rush || rushLoading) return;
    rushLoading = true;
    try {
      const { mountExamRush } = await import('./exam-rush.js');
      rush = await mountExamRush(document.getElementById('rush-host'), { DATA: { PAPER, SPEC, CHUNKS: CH, RUSH }, storageKey, title });
    } catch (err) { window.ErrorReporter?.report('exam-rush', err); }
    rushLoading = false;
  }

  // ── Chunks: warm-up first, then its exam questions with the cards folded away ──
  // A chunk's exam questions open when its warm-up (and the warm-ups of any chunks it combines) are
  // done. While exam questions that rely on a warm-up are still to do, its cards fold away so the
  // first go is from memory; after a first check they may be opened again ("Open the cards" or a
  // "You needed" link), until the next chunk that relies on them comes along.
  let teacher = false;
  const warmDone = cid => M.warmupDone(QUESTIONS, cid, state.best);
  const ready = c => warmDone(c.id) && (c.combines || []).every(warmDone);
  const examDone = cid => M.coreQuestions(examIn(cid)).every(q => M.questionDone(q, state.best));
  const triedIn = cid => examIn(cid).some(q => q.parts.some(p => state.checks[p.id]));
  // The chunk whose exam questions rely on chunk cid's cards now, or null.
  function pendingFor(cid) {
    if (!examDone(cid)) return cid;
    return CH.find(c => (c.combines || []).includes(cid) && ready(c) && !examDone(c.id))?.id || null;
  }
  function paintChunks() {
    for (const c of CH) {
      const panel = document.querySelector(`.xr-panel[data-chunk="${c.id}"]`);
      const open = teacher || ready(c);
      examIn(c.id).forEach(q => { document.querySelector(`[data-sheet="${q.id}"]`).hidden = !open; });
      const wait = panel.querySelector('.xr-wait');
      if (wait) {
        wait.hidden = open;
        const need = (c.combines || []).filter(id => !warmDone(id)).map(id => chunkById[id].title);
        wait.querySelector('p').textContent = !warmDone(c.id) ? `Finish the warm-up to open the exam question${examIn(c.id).length === 1 ? '' : 's'}.`
          : `Finish the warm-up${need.length > 1 ? 's' : ''} in ${need.join(', ')} first.`;
      }
      const sheet = panel.querySelector('.xr-warm');
      if (!sheet) continue;
      const pend = warmDone(c.id) ? pendingFor(c.id) : null;
      const folded = !teacher && !!pend && state.cardsOpen[c.id] !== pend;
      sheet.classList.toggle('folded', folded);
      sheet.querySelector('.xr-warmbody').hidden = folded;
      sheet.querySelector('.xr-fold').hidden = !folded;
      const btn = sheet.querySelector('[data-open-cards]');
      btn.hidden = !(pend && triedIn(pend));
      sheet.querySelector('.xr-fold p').innerHTML = !pend ? '' : btn.hidden
        ? `<b>Warm-up done.</b> The cards are folded away: answer ${pend === c.id ? 'the exam questions below' : `<b>${esc(chunkById[pend].title)}</b>`} from memory, as in the exam.`
        : `<b>Warm-up done.</b> You've had your first go${pend === c.id ? '' : ` at <b>${esc(chunkById[pend].title)}</b>`}, so the cards can come back out.`;
    }
  }
  // A "You needed" link appears only after a check, so it may open the cards (force).
  function openCards(cid, force) {
    const pend = pendingFor(cid);
    if (!pend || !(force || triedIn(pend))) return false;
    state.cardsOpen[cid] = pend;
    save();
    paintChunks();
    return true;
  }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open-cards]'), n = e.target.closest('[data-need]');
    if (o) { openCards(o.dataset.openCards); return; }
    if (!n) return;
    const w = byId[n.dataset.need], cid = qOf[w.id].chunk;
    openCards(cid, true);
    showTab(CH.findIndex(c => c.id === cid));
    const card = document.getElementById('card-' + w.id);
    if (card && !card.closest('[hidden]')) {
      card.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
    }
  });
  function afterCheck() {
    submitScore();
    paintProgress();
    if (M.allDone(QUESTIONS, state.best) && !state.celebrated) {
      state.celebrated = true;
      save();
      showAllDone();
      window.ActivityUI?.launchCelebration({ percent: M.calcScore(QUESTIONS, state.best, state.mastery) });
    }
  }
  function showAllDone() {
    const tier = M.allGold(QUESTIONS, state.mastery) ? 'gold' : 'green';
    const banner = document.getElementById('done-banner');
    banner.textContent = (tier === 'gold' ? 'Full marks first time on every question.' : 'Every question at full marks. Go for gold: Try for Gold on any question that wasn\'t first time.') + ' ★ Exam Rush is open.';
    banner.classList.remove('gold', 'green');
    banner.classList.add('show', tier);
    document.getElementById('glow-overlay').className = `show ${tier}`;
  }

  // Try for Gold: the sheet's parts (a warm-up's cards hide again) start a new attempt. Best marks stay, so the score never drops.
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-gold]');
    if (!b) return;
    const q = QUESTIONS.find(x => x.id === b.dataset.gold);
    for (const p of q.parts) {
      for (const k of Object.keys(A)) if (k === p.id || k.startsWith(p.id + '_') || (p.kind === 'slips' && p.parts.some(s => k === s.id || k.startsWith(s.id + '_')))) delete A[k];
      if (p.kind === 'grid') p.rows.forEach(r => delete A[r.id]);
      delete state.full[p.id]; delete state.stale[p.id]; delete state.stale[p.id + ':fix']; delete state.checks[p.id]; delete state.coolUntil[p.id];
      const btn = document.getElementById('check-' + p.id);
      btn.disabled = false; btn.classList.remove('done'); btn.textContent = 'Check answer';
      document.getElementById('got-' + p.id).className = 'xr-got';
      document.getElementById('fb-' + p.id).className = 'xr-fb';
      document.getElementById('fb-' + p.id).textContent = '';
      document.getElementById('ms-' + p.id).innerHTML = '';
      const card = document.getElementById('card-' + p.id), nd = document.getElementById('nd-' + p.id);
      if (card) card.hidden = true;
      if (nd) nd.hidden = true;
      redrawPart(p.id);
    }
    document.getElementById('done-banner').classList.remove('show', 'gold', 'green');
    document.getElementById('glow-overlay').className = '';
    window.ActivityUI?.resetCelebration?.();
    state.celebrated = false;
    save();
    paintProgress();
    window.scrollTo({ top: 0 });
  });

  // ── Spec checklist (the last tab): first-time marks per organiser topic ────────
  const RAG_TEXT = { green: 'Secure', amber: 'Nearly', red: 'Revise', none: 'Not tried' };
  function renderChecklist() {
    const em = M.examMark(QUESTIONS, state.first), rows = M.specSummary(QUESTIONS, state.first, SPEC);
    const pct = em.of ? Math.round(em.got / em.of * 100) : 0;
    document.getElementById('checklist').innerHTML = `
      <div class="xr-qhead"><span class="xr-qnum">✓</span><div><span class="xr-kind exam">Your spec check</span><h2>How did you do first time?</h2></div></div>
      <div class="xr-bigmark"><span class="v">${em.got} / ${em.of}</span><span class="k">marks on your first go (${pct}%). This is what the questions would have scored in the exam.</span></div>
      <table class="xr-spec"><thead><tr><th>Spec ${esc(PAPER.spec || PAPER.area)}</th><th>First time</th><th></th><th>Status</th></tr></thead><tbody>
      ${rows.map(r => `<tr class="${r.rag}"><td>${esc(r.title)}</td><td class="num">${r.tried ? `${r.got} / ${r.of}` : '–'}</td>
        <td><div class="xr-bar" aria-hidden="true"><i style="width:${r.of ? Math.round(r.got / r.of * 100) : 0}%"></i></div></td>
        <td><span class="xr-rag ${r.rag}">${RAG_TEXT[r.rag]}</span></td></tr>`).join('')}
      </tbody></table>
      <p class="xr-note">Secure: 80% or more first time. Nearly: 50% or more. Anything marked Revise goes on your revision list: use the knowledge organiser for that topic.</p>`;
  }

  // ── Lesson parts and unlock words (a chunk may be in a later part: part: 2) ──
  const partOf = c => c.part || 1;
  const maxPart = Math.max(1, ...CH.map(partOf));
  const partOpen = n => n <= 1 || state.unlocked.includes(n);
  function applyLocks() {
    CH.forEach((c, i) => {
      const n = partOf(c), shut = !partOpen(n), panel = document.getElementById('panel-' + i);
      const tab = document.getElementById('tab-' + i);
      tab.classList.toggle('locked', shut);
      tab.querySelector('.n').innerHTML = shut ? LOCK : String(i + 1);
      panel.querySelector('.xr-chunkbody').hidden = shut;
      const slot = panel.querySelector('.xr-lockslot');
      if (!shut) { slot.innerHTML = ''; return; }
      const waits = CH.map((x, j) => j).filter(j => partOf(CH[j]) < n && examIn(CH[j].id).some(q => q.level === 'challenge'));
      slot.innerHTML = `<div class="xr-sheet xr-lock"><h2>Part ${n} is locked</h2>
        <p>Your teacher goes through Part ${n - 1} first, then puts the unlock word on the board.</p>
        <form data-unlock="${n}"><label class="sr-only" for="unlock-${i}">Unlock word</label>
          <input id="unlock-${i}" autocomplete="off" spellcheck="false" placeholder="Unlock word"><button class="xr-check">Unlock</button></form>
        <p class="msg" role="status"></p>
        ${waits.length ? `<div class="wait">While you wait: ${waits.map(j => `<button type="button" class="xr-btn2" data-goto="${j}">★ ${esc(CH[j].title)}</button>`).join(' ')}</div>` : ''}</div>`;
    });
  }
  function unlockUpTo(n) {
    for (let k = 2; k <= n; k++) if (!state.unlocked.includes(k)) state.unlocked.push(k);
    save();
    applyLocks();
  }
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-unlock]');
    if (!f) return;
    e.preventDefault();
    const want = Number(f.dataset.unlock), got = M.unlockedBy(f.querySelector('input').value, UNLOCK);
    if (got >= want) { unlockUpTo(got); window.ActivityUI?.showToast(`Part ${want} unlocked`); }
    else f.parentElement.querySelector('.msg').textContent = got ? `That word opens Part ${got}. Wait for the word for Part ${want}.` : 'That isn\'t the word. Check the board.';
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-goto]'); if (b) showTab(b.dataset.goto); });
  document.addEventListener('classroom:teacher', () => { teacher = true; unlockUpTo(maxPart); paintChunks(); paintRush(); });

  // ── Start ─────────────────────────────────────────────────────────────────────
  document.addEventListener('click', e => { const b = e.target.closest('[data-check]'); if (b) checkPart(b.dataset.check); });
  glossify(main);
  for (const p of parts) {
    if (state.full[p.id]) {
      lockPart(p.id);
      showGot(p.id, M.maxMarks(p), M.maxMarks(p));
      say(p.id, `Full marks: ${M.maxMarks(p)} / ${M.maxMarks(p)}.`, 'ok');
      if (p.kind === 'short' || p.kind === 'explain') { const r = M.markPart(p, A); showOpenResult(p, r); showScheme(p, r); }
      else if (p.kind === 'tick') showTickResult(p);
      else highlight(p.id, M.markPart(p, A).res);
    } else if (coolLeft(p.id)) startCooldown(p.id);
    if (p.card && state.checks[p.id]) showCard(p.id);
    if (!p.card) showNeeded(p.id);
  }
  const started = Math.max(1, ...CH.filter(c => sheetsIn(c.id).some(q => q.parts.some(p => state.checks[p.id]))).map(partOf));
  teacher = !!window.Classroom?.isTeacher;
  unlockUpTo(teacher ? maxPart : started);
  paintProgress();
  if (state.celebrated) showAllDone();
  window.ActivityUI?.setScore(M.calcScore(QUESTIONS, state.best, state.mastery));
  return { state };
}
