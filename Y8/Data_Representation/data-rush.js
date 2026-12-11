// ═══════════════ DATA RUSH: THE GAME ═══════════════
// The one extension game behind every Y8 Data Representation lesson (Carry Rush L2, Hex Rush L3, Logic Rush L4,
// Pixel Rush L5, Sound Rush L6). Not scored for Classroom: its best goes to the hub's Live view as a board.
// The questions, scoring, ranks and badges are in data-rush-questions.js; each lesson's checkers.js exports RUSH,
// its settings (name, storage key, blurb, ranks, levels), and its page mounts the game in its 🎮 tab:
//
//   const rushGame = mountRush($('rush-host'), { ...RUSH, activityTitle: ACTIVITY_TITLE, chip: $('best-chip'), onRunEnd });
//   rushGame.refresh(locked)   // after the locks change: hides the game while locked, else shows the menu
//   rushGame.leave()           // on leaving the tab: a run in play ends, back to the menu
//
// How a question is answered depends on its type (answerMode): typed in a box, a button per answer
// (gate names, bigger/smaller), or the sum's columns, filled right to left with carries (binary adding).
// The styles are added to the page once, all under .rush, so a page needs none of its own.
import {
  ASK, GAME_LIVES, LAYOUTS, addColumns, answerMode, checkTyped, choices, formatHint, gameBadges, gameLevel,
  gamePoints, gameQuestion, gameTypes, isAdd, itemAnswer, itemRows, itemShown, itemWorking, multiplier,
  rankFor, rankList, runBadges, textType, toBinary, typeWidth, gateColumn, PX_PAL, pxDark, pxCodeOf,
} from './data-rush-questions.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => n.toLocaleString('en-GB');
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ═══════════════ DRAWING ═══════════════
// cols: [{ head, cls, cell(rowIndex) }]
function tableHtml(heads, rows, cols) {
  const th = heads.map(h => `<th>${h}</th>`).join('') + cols.map((c, k) => `<th class="${k === 0 ? 'sep ' : ''}${c.cls || ''}">${c.head}</th>`).join('');
  const body = rows.map((r, k) => `<tr>${r.map(v => `<td>${v}</td>`).join('')}${cols.map((c, j) =>
    `<td class="${j === 0 ? 'sep' : ''}">${c.cell(k)}</td>`).join('')}</tr>`).join('');
  return `<table class="tt"><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table>`;
}
// One sample's (or pixel's) code in its own box.
const pxCode = (code, name) => `<span class="pxc"><small>${name}</small><b>${code}</b></span>`;
const letters = from => Array.from({ length: 26 }, (_, k) => String.fromCharCode(from + k));
const asciiTable = () => `<div class="asc"><span class="pl">ASCII table</span><div class="asc-row">${
  letters(65).map(c => `<span><b>${c}</b>${c.charCodeAt(0)}</span>`).join('')}</div></div>`;

// Gate symbols, each in a box 84 × 60 centred on (0, 0): input wires on the left, output on the right (as in Lesson 4).
const GATE_SVG = {
  AND: `<line class="gstub" x1="-42" y1="-15" x2="-28" y2="-15"/><line class="gstub" x1="-42" y1="15" x2="-28" y2="15"/>
        <path class="gbody" d="M-28,-24 H2 A24,24 0 0 1 2,24 H-28 Z"/><line class="gstub" x1="26" y1="0" x2="42" y2="0"/>`,
  OR:  `<line class="gstub" x1="-42" y1="-15" x2="-24" y2="-15"/><line class="gstub" x1="-42" y1="15" x2="-24" y2="15"/>
        <path class="gbody" d="M-30,-24 Q2,-24 26,0 Q2,24 -30,24 Q-16,0 -30,-24 Z"/><line class="gstub" x1="26" y1="0" x2="42" y2="0"/>`,
  NOT: `<line class="gstub" x1="-42" y1="0" x2="-26" y2="0"/>
        <path class="gbody" d="M-26,-22 L14,0 L-26,22 Z"/><circle class="gbody" cx="20" cy="0" r="6"/><line class="gstub" x1="26" y1="0" x2="42" y2="0"/>`,
};
const symbolSvg = (g, cls = '') => `<svg class="gsym ${cls}" viewBox="-44 -30 88 60" role="img" aria-label="A logic gate symbol">${GATE_SVG[g]}</svg>`;
// Positions in a 640-wide drawing; an input letter sits 34 to the left of its gate. Symbols only, no names.
const CIRC_GEO = {
  notIn:  { H: 185, g: { g1: [190, 60], g2: [410, 100] } },
  notOut: { H: 170, g: { g1: [230, 85], g2: [430, 85] } },
  three:  { H: 195, g: { g1: [210, 70], g2: [430, 112] } },
};
function circuitSvg(id, build) {
  const L = LAYOUTS[id], G = CIRC_GEO[id], GW = 42, BULB_X = 592;
  const inYs = (y, n) => (n === 1 ? [y] : [y - 15, y + 15]);
  let svg = '';
  for (const [g, ins] of Object.entries(L.slots)) {
    const [x, y] = G.g[g], ys = inYs(y, ins.length);
    ins.forEach((src, k) => {
      if (/^g\d$/.test(src)) {
        const [sx, sy] = G.g[src];
        const x1 = sx + GW, x2 = x - GW, mid = Math.round((x1 + x2) / 2) + (k ? 14 : -6);
        svg += `<path class="wire" d="M${x1},${sy} H${mid} V${ys[k]} H${x2}"/><text class="plabel" x="${mid + 12}" y="${(sy + ys[k]) / 2}">P</text>`;
      } else {
        // The two inputs of a gate are spread apart, so their circles don't touch; the wire bends in.
        const tx = x - GW - 34, ty = ins.length === 1 ? ys[k] : ys[k] + (k ? 12 : -12);
        svg += `<path class="wire" d="M${tx},${ty} H${x - GW - 12} V${ys[k]} H${x - GW}"/>
          <g class="term"><circle cx="${tx}" cy="${ty}" r="12"/><text x="${tx}" y="${ty}">${src}</text></g>`;
      }
    });
    svg += `<g transform="translate(${x},${y})">${GATE_SVG[build[g]]}</g>`;
  }
  const [ox, oy] = G.g[L.out];
  svg += `<path class="wire" d="M${ox + GW},${oy} H${BULB_X - 20}"/>
    <g class="bulb"><circle cx="${BULB_X}" cy="${oy}" r="19"/><text x="${BULB_X}" y="${oy}">Q</text></g>`;
  return `<div class="circ-scroll"><div class="circ"><svg viewBox="0 0 640 ${G.H}" role="img" aria-label="A logic circuit of two gates">${svg}</svg></div></div>`;
}

// Pictures (Pixel Rush), drawn as in Lesson 5: each pixel shows its colour's letter, and the key gives each colour's code.
const pxKey = q => `<ul class="pkey" aria-label="Key">${q.key.map(k =>
  `<li>${pxCell(k.col)}${PX_PAL[k.col][0]} <b>${k.code}</b></li>`).join('')}</ul>`;
const pxCell = c => `<i class="${pxDark(c) ? 'dk' : ''}" style="background:${PX_PAL[c][1]}">${c}</i>`;
// mark: the row with ▶ (or -1 for none). The ▶ column is left out when no row is marked.
const pxPic = (grid, mark = -1, label = 'A picture') => `<div class="ppic" role="img" aria-label="${label}">${grid.map((r, y) =>
  `<div class="pr ${y === mark ? 'on' : ''}">${mark >= 0 ? `<span class="pm">${y === mark ? '▶' : ''}</span>` : ''}<span class="pc">${r.map(pxCell).join('')}</span></div>`).join('')}</div>`;
// The picture's codes, row by row, each pixel's code in its own box.
const pxCodes = q => `<div class="pcodes">${q.grid.map(r => `<div class="pr"><span class="pc">${r.map(c =>
  `<b>${pxCodeOf(q, c)}</b>`).join('')}</span></div>`).join('')}</div>`;

// What a question shows (a sum is drawn in its columns instead: sumHtml).
function showHtml(q) {
  const t = q.type, rows = itemRows(q);
  if (isAdd(t)) return '';
  if (t === 'txt') return `${itemShown(q)}<div class="asc-wrap">${asciiTable()}</div>`;
  if (t === 'sym') return symbolSvg(q.g, 'rush-sym');
  if (t === 'cod') return q.codes.map(c => pxCode(c, '1 pixel')).join('');
  if (t === 'smp') return pxCode(itemShown(q), '1 sample');
  if (t === 'pix') return `<div class="rush-pix">${pxKey(q)}${pxPic(q.grid, q.row, `A picture, ${q.grid.length} by ${q.grid[0].length} pixels, row ${q.row + 1} marked`)}</div>`;
  if (t === 'pdec') return `<div class="rush-pix">${pxKey(q)}${pxCodes(q)}</div>`;
  if (t === 'circ') {
    // Symbols only: the student names each gate from its shape, then traces it.
    return `<div class="rush-circ">${circuitSvg(q.layout, q.build)}`
      + tableHtml(LAYOUTS[q.layout].inputs, rows, [{ head: 'Q', cls: 'outh', cell: () => '?' }]) + '</div>';
  }
  if (!rows) return esc(itemShown(q));
  const heads = t === 'col2' ? LAYOUTS[q.layout].inputs : rows[0].length === 1 ? ['A'] : ['A', 'B'];
  const given = t === 'name' ? gateColumn(q.g) : null;
  return `<div class="rush-expr">${given ? 'Q = ? gate' : `Q = ${esc(itemShown(q))}`}</div>`
    + tableHtml(heads, rows, [{ head: 'Q', cls: 'outh', cell: k => (given ? given[k] : '?') }]);
}
const BIG = ['rgb3', 'eff', 'lev', 'dep'];

// ═══════════════ STYLES ═══════════════
const CSS = `
.rush { border: 2px solid var(--gold); border-radius: 14px; padding: 22px; color: #fff;
  background: radial-gradient(ellipse at top, rgba(251,191,36,.16), transparent 60%), var(--surface); }
.rush h2 { font-family: var(--font-head); color: var(--gold); letter-spacing: 3px; font-size: 1.3rem; margin-bottom: 8px; }
.rush p { line-height: 1.5; }
.rush .muted { color: #B8CCE0; }
.rush .rush-screen { display: none; }
.rush .rush-screen.on { display: block; animation: ac-fade-in .25s; }
.rush .rush-path { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0 12px; font-size: .8rem; }
.rush .rush-path span { border: 1px solid rgba(255,255,255,.25); border-radius: 6px; padding: 3px 8px; color: #D5E3F0; }
.rush .rush-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 12px 0 16px; }
.rush .rush-stat { background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.15); border-radius: 8px; padding: 8px 10px; text-align: center; }
.rush .rush-stat .v { font: 700 1.25rem var(--font-head); }
.rush .rush-stat .k { font-size: .68rem; color: #B8CCE0; text-transform: uppercase; letter-spacing: .08em; }
.rush .rush-start { font-size: 1.05rem; padding: 10px 22px; margin: 2px 0 16px; }
.rush .rush-sub { font-family: var(--font-head); font-weight: 700; margin: 6px 0 8px; }
.rush .badges { display: flex; flex-wrap: wrap; gap: 8px; }
.rush .badge { border: 1px solid rgba(255,255,255,.25); border-radius: 20px; padding: 5px 11px; font-size: .8rem; color: #B8CCE0; opacity: .55; }
.rush .badge.got { opacity: 1; color: #fff; border-color: var(--gold); background: rgba(251,191,36,.15); }
.rush .badge.new { animation: ac-pulse-gold 1.2s 2; }
.rush .rush-rules { font-size: .8rem; color: #B8CCE0; margin-top: 14px; }

.rush .hud { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; font-family: var(--font-head); margin-bottom: 12px; }
.rush .hud .score { font-size: 1.6rem; color: var(--gold); font-weight: 700; }
.rush .hud .mult { padding: 3px 10px; border-radius: 12px; background: rgba(255,255,255,.12); }
.rush .hud .mult.hot { background: var(--gold); color: #111; animation: ac-pulse-gold 1s infinite; }
.rush .hud .lvl { font-size: .75rem; letter-spacing: 2px; padding: 3px 10px; border-radius: 12px; border: 1px solid #B8CCE0; color: #B8CCE0; }
.rush .hud .lives { font-size: 1.15rem; letter-spacing: 3px; }
.rush .hud .hud-best { font-size: .8rem; color: #B8CCE0; }
.rush .rush-card { background: #fff; color: var(--surface); border-radius: 12px; padding: 16px 18px; }
.rush .tbar { height: 8px; border-radius: 4px; background: #D5E3F0; overflow: hidden; margin-bottom: 12px; }
.rush .tbar > div { height: 100%; width: 100%; background: var(--gold); }
.rush .tbar > div.low { background: var(--red); }
.rush .rush-ask { font-family: var(--font-head); font-weight: 700; font-size: 1.05rem; margin-bottom: 8px; }
.rush .rush-show { font: 700 2.2rem var(--font-mono); letter-spacing: .08em; color: var(--accent-dark); margin: 4px 0 12px; }
.rush .rush-show:empty { display: none; }
.rush .rush-show.lg { font-size: 1.5rem; letter-spacing: .02em; }
.rush .rush-expr { font-size: 1.3rem; margin-bottom: 4px; }
.rush .asc-wrap { letter-spacing: 0; }
.rush .rush-answer { display: none; }
.rush .rush-answer.on { display: flex; }
.rush .answer-line { align-items: center; gap: 10px; flex-wrap: wrap; font-weight: 600; margin-top: 8px; }
.rush .rush-in { height: 44px; width: 220px; padding: 0 10px; border: 2px solid #B9CCE0; border-radius: 8px; background: #fff;
  font: 700 1.15rem var(--font-mono); letter-spacing: .08em; color: var(--surface); text-transform: uppercase; }
.rush .rush-in:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-light); }
.rush .is-right.rush-in { border-color: var(--green); background: var(--green-bg); }
.rush .is-wrong.rush-in { border-color: var(--red); background: var(--red-bg); }

/* Pictures: a key, then the picture (row ▶ marked) or its codes; picture buttons for 'which picture?' */
.rush .rush-pix { display: flex; flex-wrap: wrap; gap: 10px 26px; align-items: flex-start; letter-spacing: 0; }
.rush .pkey { flex-basis: 100%; display: flex; flex-wrap: wrap; gap: 6px 16px; margin: 0; padding: 6px 12px; border-radius: 10px;
  background: #F3F6FB; list-style: none; font: 600 .95rem var(--font-body); color: var(--text); }
.rush .pkey li { display: inline-flex; align-items: center; gap: 7px; }
.rush .pkey li i { border-radius: 5px; border: 1.5px solid #64748B; }
.rush .pkey b { font: 700 1.1rem var(--font-mono); color: var(--accent-dark); }
.rush .ppic { display: inline-flex; flex-direction: column; vertical-align: middle; --px: 34px; }
.rush .ppic .pr, .rush .pcodes .pr { display: flex; align-items: center; height: var(--px); }
.rush .ppic .pc { display: flex; border-left: 2px solid var(--surface); border-right: 2px solid var(--surface); }
.rush .ppic .pr:first-child .pc { border-top: 2px solid var(--surface); }
.rush .ppic .pr:last-child .pc { border-bottom: 2px solid var(--surface); }
.rush .ppic i { width: var(--px); height: var(--px); display: inline-flex; align-items: center; justify-content: center;
  border: 1px solid rgba(15,35,60,.22); font: 700 .75rem var(--font-mono); font-style: normal; color: #334155; }
.rush .pkey i { width: 26px; height: 26px; display: inline-flex; align-items: center; justify-content: center; font: 700 .75rem var(--font-mono); font-style: normal; color: #334155; }
.rush .ppic i.dk, .rush .pkey i.dk { color: #fff; }
.rush .ppic .pm { width: 24px; font-size: 1.1rem; color: var(--accent-dark); }
.rush .ppic .pr.on .pc { outline: 3px solid var(--gold); outline-offset: 1px; position: relative; z-index: 1; }
.rush .pcodes { --px: 34px; }
.rush .pcodes .pc { display: flex; gap: 6px; }
.rush .pcodes b { min-width: 34px; padding: 2px 6px; border: 2px solid var(--accent); border-radius: 6px; background: #fff; text-align: center;
  font: 700 1.1rem var(--font-mono); color: var(--accent-dark); }
.rush .rush-choice.pick { display: inline-flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 14px; }
.rush .rush-choice.pick .ppic { --px: 26px; }
.rush .missed .ppic { --px: 14px; margin-right: 4px; }
.rush .missed .ppic i { font-size: 0; }
.rush .missed .ppic .pm { width: 12px; font-size: .7rem; color: var(--gold); }

/* Buttons, one per answer (gate names, bigger/smaller) */
.rush .rush-choices { gap: 10px; flex-wrap: wrap; margin-top: 8px; }
.rush .rush-choice { min-width: 120px; min-height: 52px; padding: 6px 18px; border: 2px solid var(--surface); border-radius: 10px;
  background: #F3F7FB; color: var(--surface); font: 700 1.15rem var(--font-mono); cursor: pointer; }
.rush .rush-choice small { display: block; font: 600 .7rem var(--font-body); color: var(--muted); }
.rush .rush-choice:hover:not(:disabled) { border-color: var(--accent); background: #fff; }
.rush .rush-choice:focus-visible { outline: 3px solid var(--accent-light); }
.rush .rush-choice:disabled { cursor: default; }
.rush .rush-choice.is-right { border-color: var(--green); background: var(--green-bg); }
.rush .rush-choice.is-wrong { border-color: var(--red); background: var(--red-bg); }

/* A sum laid out in columns: an extra column on the left (for a final carry), then one per bit */
.rush .bgrid { display: grid; gap: 6px; align-items: center; justify-content: start; margin: 0 0 10px; }
.rush .bgrid .rl { min-width: 64px; font-size: .8rem; font-weight: 700; color: var(--muted); text-transform: uppercase;
  letter-spacing: .05em; padding-right: 6px; text-align: right; }
.rush .bgrid .rl.op { font-family: var(--font-mono); font-size: 1.3rem; color: var(--surface); }
.rush .sum-line { grid-column: 2 / -1; height: 3px; background: var(--surface); border-radius: 2px; }
.rush .cell { height: 46px; width: 100%; display: flex; align-items: center; justify-content: center; border-radius: 8px;
  font: 700 1.15rem var(--font-mono); text-align: center; }
.rush .cell.bit { background: #F3F7FB; border: 2px solid #D5E3F0; color: var(--surface); }
.rush .cell.none { background: transparent; }
.rush .cell.carry { height: 34px; font-size: 1rem; color: var(--accent-dark); }
.rush .cell.carry.lit { background: #EEF0FF; border: 2px solid var(--accent); }
.rush button.rans, .rush button.rc { width: 100%; border: 2px dashed #8FA9C4; border-radius: 8px; background: #fff;
  color: var(--surface); cursor: pointer; font-family: var(--font-mono); font-weight: 700; }
.rush button.rans { height: 46px; font-size: 1.15rem; }
.rush button.rc { height: 34px; font-size: 1rem; color: var(--accent-dark); }
.rush button.rans.set, .rush button.rc.set { border-style: solid; border-color: var(--accent); }
.rush button.rans.extra { border-color: #C9D6E4; }
.rush button.rans.cur { border-style: solid; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-light); }
.rush button.rans.is-right { border: 2px solid var(--green); background: var(--green-bg); }
.rush button.rans.is-wrong { border: 2px solid var(--red); background: var(--red-bg); }
.rush button.rans:disabled, .rush button.rc:disabled { cursor: default; }
.rush .rush-how { font-size: .82rem; color: var(--muted); margin: 0; }
.rush .keypad { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
.rush .keypad button { min-width: 54px; height: 44px; font: 700 1.1rem var(--font-mono); border-radius: 8px; border: 2px solid var(--surface);
  background: #F3F7FB; color: var(--surface); cursor: pointer; }
.rush .keypad button.go { background: var(--accent); border-color: var(--accent-dark); color: #fff; font-family: var(--font-body); padding: 0 16px; }
.rush .rush-sumwrap { display: none; }
.rush .rush-sumwrap.on { display: block; }

/* Tables, codes, the ASCII table, gate symbols and circuits */
.rush table.tt { border-collapse: separate; border-spacing: 0; margin: 6px 0 4px; font-family: var(--font-mono); letter-spacing: 0; }
.rush table.tt th, .rush table.tt td { padding: 2px 12px; text-align: center; border-bottom: 1px solid #E2EAF3; }
.rush table.tt th { font-family: var(--font-body); font-size: .85rem; color: var(--muted); font-weight: 700; border-bottom: 2px solid #B9CCE0; }
.rush table.tt td { font-size: 1rem; font-weight: 700; color: var(--surface); }
.rush table.tt .sep { border-left: 2px solid #B9CCE0; }
.rush table.tt th.outh { color: var(--accent-dark); }
.rush .pxc { display: inline-flex; flex-direction: column; align-items: center; border: 2.5px solid var(--accent); border-radius: 8px; overflow: hidden;
  background: #fff; margin: 4px 8px 4px 0; vertical-align: middle; }
.rush .pxc small { align-self: stretch; text-align: center; background: var(--accent); color: #fff; font: 700 .75rem var(--font-body); letter-spacing: 0; padding: 2px 8px; }
.rush .pxc b { font: 700 1.5rem var(--font-mono); letter-spacing: .1em; color: var(--accent-dark); padding: 4px 12px; }
.rush .asc { border: 1.5px solid #D5E3F0; border-radius: 10px; background: #F8FAFD; padding: 8px 10px; margin: 6px 0 0; }
.rush .asc .pl { font: 700 .78rem var(--font-body); color: var(--muted); text-transform: uppercase; letter-spacing: .05em; }
.rush .asc-row { display: flex; flex-wrap: wrap; gap: 2px; margin-top: 5px; }
.rush .asc-row span { display: inline-flex; flex-direction: column; align-items: center; min-width: 27px; padding: 2px 1px; border-radius: 5px;
  background: #fff; border: 1px solid #E2EAF3; font: 400 .78rem var(--font-body); color: var(--text); }
.rush .asc-row b { font: 700 1rem var(--font-mono); color: var(--accent-dark); }
.rush svg.gsym { display: block; overflow: visible; }
.rush .gbody { fill: #fff; stroke: var(--surface); stroke-width: 3; stroke-linejoin: round; }
.rush .gstub { stroke: var(--surface); stroke-width: 3; }
.rush .rush-show svg.rush-sym { width: 180px; height: 122px; margin: 6px 0 2px; }
.rush .rush-circ { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 18px; letter-spacing: 0; }
.rush .rush-circ .circ-scroll { flex: 1 1 400px; min-width: 0; overflow-x: auto; }
.rush .rush-circ .circ { width: 100%; max-width: 680px; min-width: 400px; }
.rush .rush-circ .circ > svg { display: block; width: 100%; height: auto; overflow: visible; }
.rush .rush-circ .wire { fill: none; stroke: #8FA9C4; stroke-width: 3; stroke-linejoin: round; }
.rush .rush-circ .term circle, .rush .rush-circ .bulb circle { fill: #fff; stroke: var(--surface); stroke-width: 2.5; }
.rush .rush-circ .term text, .rush .rush-circ .bulb text, .rush .rush-circ .plabel { font-family: var(--font-mono); font-weight: 700; text-anchor: middle; dominant-baseline: central; }
.rush .rush-circ .term text, .rush .rush-circ .bulb text { font-size: 14px; fill: var(--surface); }
.rush .rush-circ .plabel { font-size: 15px; fill: var(--accent-dark); }

.rush .verdict { min-height: 3.2em; margin-top: 12px; font-weight: 600; line-height: 1.5; }
.rush .verdict .pts { font-family: var(--font-head); color: var(--gold); }
.rush .verdict .why { display: block; font-weight: 400; color: #D5E3F0; font-size: .9rem; }
.rush .final { text-align: center; }
.rush .final .big { font: 700 3rem var(--font-head); color: var(--gold); }
.rush .final .rank { font-size: 1.2rem; font-weight: 700; margin: 4px 0; }
.rush .final .pb { color: var(--accent-light); font-weight: 700; min-height: 1.4em; }
.rush .final .row { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 10px; }
.rush .ladder { list-style: none; margin: 14px auto; max-width: 340px; text-align: left; font-size: .85rem; padding: 0; }
.rush .ladder li { display: flex; justify-content: space-between; padding: 4px 10px; border-radius: 6px; color: #B8CCE0; }
.rush .ladder li.me { background: rgba(251,191,36,.18); color: #fff; font-weight: 700; }
.rush .missed { text-align: left; max-width: 640px; margin: 10px auto; font-size: .86rem; }
.rush .missed li { margin: 6px 0 6px 18px; line-height: 1.45; }
.rush .missed svg.gsym { display: inline-block; width: 54px; height: 36px; vertical-align: middle; margin-right: 4px; }
.rush .missed .gstub, .rush .missed .gbody { stroke: #fff; }
.rush .missed .gbody { fill: none; }
@media (max-width: 560px) {
  .rush { padding: 14px 10px; }
  .rush .rush-stats { grid-template-columns: 1fr 1fr; }
  .rush .rush-show { font-size: 1.6rem; }
  .rush .bgrid { gap: 3px; }
  .rush .ppic, .rush .pcodes { --px: 28px; }
  .rush .pcodes b { min-width: 28px; padding: 1px 3px; font-size: .95rem; }
  .rush .rush-choice.pick .ppic { --px: 20px; }
  .rush .rush-choice.pick { min-width: 0; padding: 8px; }
  .rush .bgrid .rl { min-width: 0; font-size: .62rem; padding-right: 2px; letter-spacing: 0; }
  .rush .cell, .rush button.rans, .rush button.rc { font-size: .95rem; height: 40px; border-radius: 6px; }
}
`;
function addStyles() {
  if (document.getElementById('data-rush-css')) return;
  const s = document.createElement('style');
  s.id = 'data-rush-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}

// The sum's columns. Answer boxes sit under the columns: box 0 is the extra column on the left (for a final carry),
// boxes 1..W line up with the bits. Carry boxes are the student's own working: they are never marked.
const colPx = width => (width === 8 ? 58 : 64);
function sumHtml(q, g, solved = false) {
  const W = typeWidth(q.type), r = addColumns(q.a, q.b, W);
  const cell = (v, cls = 'bit') => `<div class="cell ${v === '' ? 'none' : cls}">${v}</div>`;
  const carryRow = solved
    ? r.carryIn.map(c => `<div class="cell carry ${c ? 'lit' : ''}">${c ? '1' : ''}</div>`).join('')
    : r.carryIn.map((_, k) => (k < W - 1
      ? `<button type="button" class="rc" data-c="${k}" aria-label="Carry above column ${k + 1}"></button>` : cell(''))).join('');
  const boxes = g.ans.map((v, j) =>
    `<button type="button" class="rans ${j === 0 ? 'extra' : ''}" data-a="${j}" ${solved ? 'disabled' : ''}
       aria-label="${j === 0 ? 'Extra column for a final carry' : `Answer column ${j}`}">${v}</button>`).join('');
  const right = itemAnswer(q).padStart(W + 1, ' ');
  return `<div class="bgrid" style="grid-template-columns:auto repeat(${W + 1}, minmax(0, ${colPx(W)}px))">
      <span class="rl">Carry</span>${cell('')}${carryRow}
      <span class="rl"></span>${cell('')}${[...r.A].map(c => cell(c)).join('')}
      <span class="rl op">+</span>${cell('')}${[...r.B].map(c => cell(c)).join('')}
      <div class="sum-line"></div>
      <span class="rl">${solved ? 'You' : 'Answer'}</span>${boxes}
      ${solved ? `<span class="rl">Answer</span>${[...right].map(c => (c === ' ' ? cell('') : `<div class="cell carry lit">${c}</div>`)).join('')}` : ''}
    </div>`;
}

// The rules under the menu: only the ways of answering this game uses.
function rulesHtml(levels) {
  const types = gameTypes(levels);
  const has = f => types.some(f);
  const parts = ['Scoring: a right answer scores the level\'s points plus a speed bonus (the faster, the more), × your streak (×2 at 3 in a row, ×3 at 6, ×4 at 10).'];
  if (has(t => answerMode(t) === 'choice')) parts.push('Where there are buttons, click the answer (or press its number key).');
  if (has(t => t.startsWith('trio'))) parts.push('For three sums, type the three answers in order (like <b>101</b>).');
  if (has(t => t === 'pix')) parts.push('For a picture, type the code of each pixel in the marked row, left to right.');
  if (has(t => ['col', 'col2', 'circ'].includes(t))) parts.push('For a table, type the output for each row, top to bottom.');
  if (has(isAdd)) parts.push('For a sum, type <b>0</b> and <b>1</b> from the right, the way you work it; <b>C</b> marks a carry. A final carry goes in the box on the far left.');
  parts.push(`At Level ${levels.length} it speeds up. <b>Enter</b> checks.`);
  return parts.join(' ');
}

// ═══════════════ THE GAME ═══════════════
// cfg: { name, key, blurb, ranks, levels, activityTitle, chip?: element, onRunEnd?(saved) }
export function mountRush(host, cfg) {
  addStyles();
  const { name, levels, ranks } = cfg;
  const badges = gameBadges(levels);
  const saved = { best: 0, bestStreak: 0, runs: 0, badges: {} };
  try {
    const s = JSON.parse(localStorage.getItem(cfg.key)) || {};
    for (const k of Object.keys(saved)) if (s[k] !== undefined) saved[k] = s[k];
  } catch (e) {}
  // Saved apart from the lesson, so "Try for Gold" never wipes a high score.
  const save = () => { try { localStorage.setItem(cfg.key, JSON.stringify(saved)); } catch (e) {} };

  const path = levels.some(l => l.path)
    ? `<div class="rush-path" aria-label="How a run builds up">${levels.map((l, k) => `<span>${k + 1} · ${esc(l.path)}</span>`).join('')}</div>` : '';
  host.innerHTML = `<div class="rush" id="rush">
    <div class="rush-screen on" id="rush-menu">
      <h2>⚡ ${esc(name.toUpperCase())}</h2>
      <p>${cfg.blurb} Answer each one before the timer runs out. Build a streak to multiply your score. Three wrong and you're out.</p>
      ${path}
      <div class="rush-stats">
        <div class="rush-stat"><div class="v" id="rush-best">0</div><div class="k">Best</div></div>
        <div class="rush-stat"><div class="v" id="rush-rank">Trainee</div><div class="k">Rank</div></div>
        <div class="rush-stat"><div class="v" id="rush-streak">0</div><div class="k">Best streak</div></div>
        <div class="rush-stat"><div class="v" id="rush-runs">0</div><div class="k">Runs played</div></div>
      </div>
      <button type="button" class="ac-btn rush-start" data-rush="start">▶ Start a run</button>
      <div class="rush-sub">🏅 Badges</div>
      <div class="badges" id="rush-badges"></div>
      <p class="rush-rules">${rulesHtml(levels)}</p>
    </div>
    <div class="rush-screen" id="rush-game">
      <div class="hud">
        <div class="score" id="hud-score">0</div>
        <div class="mult" id="hud-mult">×1</div>
        <div class="muted">Question <b id="hud-q">1</b> · Streak <b id="hud-streak">0</b></div>
        <div class="lvl" id="hud-lvl">LEVEL 1</div>
        <div class="lives" id="hud-lives"></div>
        <div class="hud-best" id="hud-best"></div>
      </div>
      <div class="rush-card">
        <div class="tbar"><div id="tbar"></div></div>
        <div class="rush-ask" id="rush-ask"></div>
        <div class="rush-show" id="rush-show"></div>
        <div class="rush-answer answer-line" id="rush-typed">
          <input class="rush-in" id="rush-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" data-title="${esc(name)} answer">
          <button type="button" class="ac-btn" id="rush-go">Go ⏎</button>
        </div>
        <div class="rush-answer rush-choices" id="rush-choices" role="group" aria-label="Choose your answer"></div>
        <div class="rush-sumwrap" id="rush-sumwrap">
          <div id="rush-sum"></div>
          <p class="rush-how">Type <b>0</b> or <b>1</b>: each one goes in the next column to the left. <b>C</b> (or a tap) marks a carry. <b>Enter</b> to check.</p>
          <div class="keypad" aria-hidden="true">
            <button type="button" data-key="0" tabindex="-1">0</button>
            <button type="button" data-key="1" tabindex="-1">1</button>
            <button type="button" data-key="carry" tabindex="-1">Carry</button>
            <button type="button" data-key="back" tabindex="-1">⌫</button>
            <button type="button" class="go" data-key="go" tabindex="-1">Go ⏎</button>
          </div>
        </div>
      </div>
      <div class="verdict" id="verdict" aria-live="polite"></div>
    </div>
    <div class="rush-screen" id="rush-over">
      <div class="final">
        <div class="muted">RUN OVER</div>
        <div class="big" id="over-score">0</div>
        <div class="rank" id="over-rank"></div>
        <div class="pb" id="over-pb"></div>
        <div class="rush-stats">
          <div class="rush-stat"><div class="v" id="over-qs">0</div><div class="k">Questions</div></div>
          <div class="rush-stat"><div class="v" id="over-acc">0%</div><div class="k">Right</div></div>
          <div class="rush-stat"><div class="v" id="over-streak">0</div><div class="k">Longest streak</div></div>
          <div class="rush-stat"><div class="v" id="over-next">—</div><div class="k">To next rank</div></div>
        </div>
        <div class="badges" id="over-badges" style="justify-content:center"></div>
        <ol class="ladder" id="over-ladder"></ol>
        <div id="over-missed"></div>
        <div class="row">
          <button type="button" class="ac-btn" data-rush="start">↻ Play again</button>
          <button type="button" class="ac-btn ac-btn-secondary" data-rush="menu">Menu</button>
        </div>
      </div>
    </div>
  </div>
  <input type="text" class="ev" id="ev-rush" readonly tabindex="-1" data-title="${esc(name)} (extension game): best scores">`;

  const root = host.querySelector('#rush');
  const $ = id => host.querySelector('#' + id);
  let game = null;

  const showScreen = id => root.querySelectorAll('.rush-screen').forEach(s => s.classList.toggle('on', s.id === id));
  function stop() {
    if (game) { cancelAnimationFrame(game.raf); clearTimeout(game.next); game.over = true; }
  }

  // The best stays in the page header on every tab, so the teacher can see it at a glance.
  function renderChip() {
    if (cfg.chip) {
      cfg.chip.classList.toggle('show', saved.runs > 0);
      cfg.chip.textContent = `🏆 ${name} best: ${fmt(saved.best)}`;
    }
    $('ev-rush').value = saved.runs
      ? `Best ${fmt(saved.best)} (${rankFor(ranks, saved.best)}), best streak ${saved.bestStreak}, ${saved.runs} run${saved.runs === 1 ? '' : 's'}` : '';
  }
  const badgeHtml = (fresh = []) => badges.map(([id, label, how]) =>
    `<span class="badge ${saved.badges[id] ? 'got' : ''} ${fresh.includes(id) ? 'new' : ''}" title="${esc(how)}">${label}</span>`).join('');

  function menu() {
    stop();
    $('rush-best').textContent = fmt(saved.best);
    $('rush-rank').textContent = rankFor(ranks, saved.best);
    $('rush-streak').textContent = saved.bestStreak;
    $('rush-runs').textContent = saved.runs;
    $('rush-badges').innerHTML = badgeHtml();
    showScreen('rush-menu');
  }

  // The hub's Live view ranks the game's best on its own board. Sent after every right answer too (the run's score
  // once it beats the best), so the board moves during a run; classroom.js uploads at most once every 20 s.
  function live(score = 0) {
    window.Classroom?.setLive?.({ board: Math.max(score, saved.best), boardLabel: name }, cfg.activityTitle);
  }

  function start() {
    stop();
    const seed = Math.random().toString(36).slice(2, 10);
    root.dataset.seed = seed;   // a new run every time; the tests read it to know the questions
    game = { seed, i: 0, score: 0, lives: GAME_LIVES, streak: 0, maxStreak: 0, right: 0, fast: 0, perfect: true, overflow: 0,
      missed: [], locked: false, over: false, raf: 0, next: 0 };
    showScreen('rush-game');
    next();
  }

  function hud() {
    $('hud-score').textContent = fmt(game.score);
    const m = multiplier(game.streak);
    $('hud-mult').textContent = '×' + m;
    $('hud-mult').classList.toggle('hot', m >= 2);
    $('hud-q').textContent = game.i + 1;
    $('hud-streak').textContent = game.streak;
    $('hud-lvl').textContent = gameLevel(levels, game.i).name.toUpperCase();
    $('hud-lives').textContent = '❤️'.repeat(game.lives) + '🖤'.repeat(GAME_LIVES - game.lives);
    $('hud-best').textContent = `Best: ${fmt(saved.best)}`;
  }

  // ── The three ways of answering ──
  function paintSum() {
    root.querySelectorAll('#rush-sum .rans').forEach(b => {
      const j = +b.dataset.a;
      b.textContent = game.ans[j];
      b.classList.toggle('set', game.ans[j] !== '');
      b.classList.toggle('cur', j === game.cur && !game.locked);
    });
    root.querySelectorAll('#rush-sum .rc').forEach(b => {
      const on = game.carries[+b.dataset.c];
      b.textContent = on ? '1' : '';
      b.classList.toggle('set', on);
    });
  }
  // One key in a sum: '0', '1', 'carry', 'back', 'left', 'right' or 'go'.
  function sumKey(key) {
    const W = typeWidth(game.q.type);
    if (key === 'go') return answer();
    if (key === '0' || key === '1') {
      game.ans[game.cur] = key;
      if (game.cur > 0) game.cur--;
    } else if (key === 'back') {
      if (game.ans[game.cur] === '' && game.cur < W) game.cur++;
      game.ans[game.cur] = '';
    } else if (key === 'carry') {
      const k = game.cur - 1;   // the carry sits above the column about to be written
      if (k >= 0 && k < W - 1) game.carries[k] = !game.carries[k];
    } else if (key === 'left') game.cur = Math.max(0, game.cur - 1);
    else if (key === 'right') game.cur = Math.min(W, game.cur + 1);
    $('verdict').innerHTML = '';
    paintSum();
  }

  function next() {
    const q = game.q = gameQuestion(levels, game.seed, game.i);
    const mode = game.mode = answerMode(q.type);
    game.limit = q.time;
    game.locked = false;
    const lvl = gameLevel(levels, game.i);
    if (game.i === lvl.from && lvl.intro) window.ActivityUI?.showToast('⬆ ' + lvl.intro);
    $('rush-ask').textContent = ASK[q.type];
    const show = $('rush-show');
    show.classList.toggle('lg', q.type.startsWith('trio') || BIG.includes(q.type));
    show.innerHTML = showHtml(q);
    $('rush-typed').classList.toggle('on', mode === 'typed');
    $('rush-choices').classList.toggle('on', mode === 'choice');
    $('rush-sumwrap').classList.toggle('on', mode === 'sum');
    if (mode === 'typed') {
      const input = $('rush-in');
      input.value = '';
      input.disabled = false;
      input.classList.remove('is-right', 'is-wrong');
      input.maxLength = itemAnswer(q).length + 4;
      input.inputMode = textType(q.type) ? 'text' : 'numeric';
      $('rush-go').disabled = false;
      input.focus();
    } else if (mode === 'choice') {
      $('rush-choices').innerHTML = choices(q).map(([v, label], k) =>
        `<button type="button" class="rush-choice ${q.type === 'pdec' ? 'pick' : ''}" data-choice="${v}">${
          q.type === 'pdec' ? pxPic(q.opts[k], -1, label) : ''}${esc(label)}<small>key ${k + 1}</small></button>`).join('');
    } else {
      const W = typeWidth(q.type);
      game.ans = new Array(W + 1).fill('');
      game.cur = W;
      game.carries = new Array(W).fill(false);
      $('rush-sum').innerHTML = sumHtml(q, game);
      paintSum();
    }
    $('verdict').innerHTML = '';
    hud();
    game.start = performance.now();
    const bar = $('tbar');
    const tick = () => {
      if (game.over || game.locked) return;
      const left = game.limit - (performance.now() - game.start) / 1000;
      bar.style.width = Math.max(0, left / game.limit * 100) + '%';
      bar.classList.toggle('low', left < 5);
      if (left <= 0) { answer(null, true); return; }
      game.raf = requestAnimationFrame(tick);
    };
    tick();
  }

  // Check the answer: a choice's value, the typed box, or the sum's columns.
  function answer(value = null, timedOut = false) {
    if (!game || game.locked || game.over) return;
    const q = game.q, mode = game.mode;
    let text = value;
    if (mode === 'typed') text = $('rush-in').value;
    if (mode === 'sum') {
      if (!timedOut && game.ans.slice(1).includes('')) { $('verdict').innerHTML = `<span class="why">${esc(formatHint(q))}</span>`; return; }
      text = game.ans.join('');
    }
    const verdict = timedOut ? 'wrong' : checkTyped(q, text);
    if (verdict === 'format') { $('verdict').innerHTML = `<span class="why">${esc(formatHint(q))}</span>`; return; }
    game.locked = true;
    cancelAnimationFrame(game.raf);
    const ok = verdict === 'ok';
    const used = (performance.now() - game.start) / 1000;
    markAnswer(ok, text);
    const v = $('verdict');
    if (ok) {
      game.streak++;
      game.right++;
      game.maxStreak = Math.max(game.maxStreak, game.streak);
      if (used < 5) game.fast++;
      if (isAdd(q.type) && itemAnswer(q).length > typeWidth(q.type)) game.overflow++;
      const pts = gamePoints(levels, game.i, game.limit - used, game.limit, game.streak);
      game.score += pts;
      live(game.score);
      v.innerHTML = `✅ Right! <span class="pts">+${fmt(pts)}</span>`;
    } else {
      game.streak = 0;
      game.lives--;
      if (game.i < 20) game.perfect = false;
      game.missed.push(q);
      v.innerHTML = `${timedOut ? '⏱ Too slow!' : '💥 Not quite.'} You lose a life. The answer is <b>${esc(answerText(q))}</b>.
        <span class="why">${esc(itemWorking(q))}</span>`;
    }
    hud();
    game.next = setTimeout(() => {
      if (game.lives <= 0) return over();
      game.i++;
      next();
    }, ok ? (reduceMotion() ? 500 : 900) : 4500);
  }
  const answerText = q => (q.type === 'eff' ? itemAnswer(q).toLowerCase() : q.type === 'pdec' ? `picture ${itemAnswer(q)}` : itemAnswer(q));

  function markAnswer(ok, text) {
    const q = game.q;
    if (game.mode === 'typed') {
      const input = $('rush-in');
      input.disabled = true;
      $('rush-go').disabled = true;
      input.classList.add(ok ? 'is-right' : 'is-wrong');
    } else if (game.mode === 'choice') {
      const want = itemAnswer(q);
      root.querySelectorAll('.rush-choice').forEach(b => {
        b.disabled = true;
        if (b.dataset.choice === want) b.classList.add('is-right');
        else if (b.dataset.choice === text) b.classList.add('is-wrong');
      });
    } else {
      // Mark each box: the extra column is right when it's empty or 0 without a final carry.
      if (!ok) $('rush-sum').innerHTML = sumHtml(q, game, true);
      const want = itemAnswer(q).padStart(typeWidth(q.type) + 1, '0');
      root.querySelectorAll('#rush-sum .rans').forEach(b => {
        const j = +b.dataset.a, right = (game.ans[j] || '0') === want[j];
        b.textContent = game.ans[j];
        b.disabled = true;
        b.classList.remove('cur');
        if (game.ans[j] !== '' || !right) b.classList.add(right ? 'is-right' : 'is-wrong');
      });
      root.querySelectorAll('#rush-sum .rc').forEach(b => { b.disabled = true; });
    }
  }

  function over() {
    stop();
    const g = game, played = g.i + 1;
    const earned = runBadges(levels, { played, maxStreak: g.maxStreak, fast: g.fast, perfect: g.perfect, overflow: g.overflow, score: g.score });
    const fresh = Object.keys(earned).filter(k => earned[k] && !saved.badges[k]);
    fresh.forEach(k => { saved.badges[k] = true; });
    saved.runs++;
    saved.bestStreak = Math.max(saved.bestStreak, g.maxStreak);
    let pb;
    if (g.score > saved.best) {
      pb = saved.best ? '🏆 New personal best!' : 'First score recorded!';
      saved.best = g.score;
    } else pb = `Personal best: ${fmt(saved.best)}`;
    save();
    renderChip();
    live();

    $('over-score').textContent = fmt(g.score);
    $('over-rank').textContent = rankFor(ranks, g.score);
    $('over-pb').textContent = pb;
    $('over-qs').textContent = played;
    $('over-acc').textContent = Math.round(g.right / played * 100) + '%';
    $('over-streak').textContent = g.maxStreak;
    const nextRank = rankList(ranks).find(([min]) => min > g.score);
    $('over-next').textContent = nextRank ? fmt(nextRank[0] - g.score) : 'MAX';
    $('over-badges').innerHTML = badgeHtml(fresh);
    const mine = rankFor(ranks, g.score);
    $('over-ladder').innerHTML = rankList(ranks).slice().reverse().map(([min, r]) =>
      `<li class="${r === mine ? 'me' : ''}"><span>${r}</span><span>${fmt(min)}+</span></li>`).join('');
    $('over-missed').innerHTML = g.missed.length
      ? `<div class="rush-sub">📚 Learn from the ones you missed</div><ul class="missed">${g.missed.slice(-4).map(q => {
          const shown = q.type === 'sym' ? symbolSvg(q.g)
            : q.type === 'pix' ? `${pxPic(q.grid, q.row)} Row ${q.row + 1} →`
            : q.type === 'pdec' ? `${pxPic(q.grid)} Codes →`
            : isAdd(q.type) ? `${esc(itemShown(q))} =` : `${esc(itemShown(q))} →`;
          return `<li><b>${shown} ${esc(answerText(q))}</b><br><span class="muted">${esc(itemWorking(q))}</span></li>`;
        }).join('')}</ul>`
      : '';
    showScreen('rush-over');
    if (fresh.length) window.ActivityUI?.showToast('🏅 New badge: ' + fresh.map(k => badges.find(b => b[0] === k)[1]).join(', '));
    cfg.onRunEnd?.(saved);
  }

  // ── Events ──
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-rush], [data-key], [data-choice], .rans, .rc');
    if (!b) return;
    if (b.dataset.rush === 'start') return start();
    if (b.dataset.rush === 'menu') return menu();
    if (!game || game.locked || game.over) return;
    if (b.dataset.choice) return answer(b.dataset.choice);
    if (b.dataset.key) return sumKey(b.dataset.key);
    // Tapping an answer box moves the cursor there; tapping a carry box marks or clears it.
    if (b.dataset.a !== undefined) game.cur = +b.dataset.a;
    else if (b.dataset.c !== undefined) game.carries[+b.dataset.c] = !game.carries[+b.dataset.c];
    paintSum();
  });
  $('rush-go').addEventListener('click', () => answer());
  $('rush-in').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); answer(); } });
  $('rush-in').addEventListener('input', () => { $('verdict').innerHTML = ''; });
  const SUM_KEYS = { 0: '0', 1: '1', c: 'carry', C: 'carry', Backspace: 'back', Delete: 'back', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'go' };
  document.addEventListener('keydown', e => {
    if (!game || game.over || game.locked || !$('rush-game').classList.contains('on') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest?.('input, textarea')) return;
    if (game.mode === 'sum' && SUM_KEYS[e.key]) { e.preventDefault(); sumKey(SUM_KEYS[e.key]); }
    if (game.mode === 'choice') {
      const opts = choices(game.q), k = +e.key - 1;
      if (Number.isInteger(k) && opts[k]) { e.preventDefault(); answer(opts[k][0]); }
    }
  });

  renderChip();
  menu();
  return {
    refresh(locked) {
      root.style.display = locked ? 'none' : '';
      if (locked) stop();
      else if (!game || game.over) menu();
      renderChip();
    },
    leave() { if (game && !game.over) menu(); },
    get runs() { return saved.runs; },
  };
}
