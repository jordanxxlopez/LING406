// Shared maps for Module IV (the cumulative final module). Module IV has no content of its own to keep in sync:
// every slide, note and question is taken from Modules I, II and III by these maps, so a fix in a source module
// reaches Module IV on the next build.
//   Collections: review (final review session), the five Module III decks, midterm1 (Midterm 1 review), midterm2 (Midterm 2 review)
//   Slide ids:   Module III ids and Module I review ids are kept. Module II review pages become m2-review-pNNN.
const fs = require('fs'), path = require('path'), vm = require('vm');
const L = path.resolve(__dirname, '../..');
function load(...files) { const w = {}; for (const f of files) vm.runInNewContext(fs.readFileSync(path.join(L, f), 'utf8'), { window: w }); return w; }
const W = load('data.js', 'module1/data.js', 'module3/data.js', 'transcripts-v3-data.js', 'transcripts-v10-data.js', 'transcripts-v12-data.js', 'transcripts-v14-data.js', 'transcripts-v18-data.js');
const D1 = W.LING406_MODULE1, D2 = W.LING406, D3 = W.LING406_MODULE3, T3 = W.LING406_TRANSCRIPTS_V3;
const pad = n => String(n).padStart(3, '0');
const m2id = page => `m2-review-p${pad(page)}`;
const COLLECTIONS = [
  { id: 'review', number: '01', from: 'm3', title: 'Final review session' },
  ...D3.modules.filter(m => m.id !== 'review').map((m, i) => ({ id: m.id, number: '0' + (i + 2), from: 'm3', title: 'Module III · ' + m.title })),
  { id: 'midterm1', number: '07', from: 'm1', title: 'Midterm 1 review · Module I' },
  { id: 'midterm2', number: '08', from: 'm2', title: 'Midterm 2 review · Module II' },
];
// Lecture slide -> the review-deck slide(s) of Module IV that show the same material.
const toM4 = { m1: new Map(), m2: new Map(), m3: new Map() };
const add = (m, from, to) => { const a = toM4[m].get(from) || []; if (!a.includes(to)) a.push(to); toM4[m].set(from, a); };
for (const s of D3.sections) add('m3', s.id, s.id);
for (const s of D1.sections) { if (s.module === 'review') add('m1', s.id, s.id); for (const p of s.reviewPages || []) add('m1', s.id, `m1-review-p${pad(p)}`); }
for (const [p, id] of Object.entries(D1.coverage.reviewMappings || {})) add('m1', id, `m1-review-p${pad(p)}`);
for (const r of T3.review) { add('m2', r.id, m2id(r.page)); if (r.id !== 'review-54') add('m2', r.lectureSection, m2id(r.page)); }
for (const s of D2.sections) for (const p of s.reviewPages || []) add('m2', s.id, m2id(p));
// Refs of a study item, moved onto Module IV slides. Refs with no Module IV slide are dropped.
const mapRefs = (m, refs) => [...new Set((refs || []).flatMap(r => toM4[m].get(r) || []))];
// The final review session repeats some Module I and II slides. A lecture slide whose text is the same as a final review page
// (word overlap of 0.8 or more) is also linked to that page, so study items about it are kept and rank with the final review.
const bag = t => new Set(String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(w => w.length > 1));
const overlap = (a, b) => { if (a.size < 8 || b.size < 8) return 0; let n = 0; for (const w of a) if (b.has(w)) n++; return n / (a.size + b.size - n); };
const finalPages = D3.sections.filter(s => s.module === 'review' && !D3.coverage.reviewMappings[String(s.page)]).map(s => [s.id, bag(s.sourceText)]);
const toFinal = { m1: new Map(), m2: new Map(), m3: new Map() };
for (const [m, D] of [['m1', D1], ['m2', D2]]) for (const s of D.sections) { const b = bag(s.sourceText), hits = finalPages.filter(([, f]) => overlap(b, f) >= 0.8).map(([id]) => id); if (hits.length) toFinal[m].set(s.id, hits); }
// Two pairs the board checked by hand (same slide, text extracted a little differently).
for (const [m, from, to] of [['m2', 'speech2-09', ['m3-review-p049', 'm3-review-p050']], ['m1', 'm1-lecture09-p022', ['m3-review-p047']]]) toFinal[m].set(from, [...new Set([...(toFinal[m].get(from) || []), ...to])]);
for (const r of T3.review) { const hits = toFinal.m2.get(r.lectureSection); if (hits && r.id !== 'review-54') toFinal.m2.set(r.id, hits); }
// Midterm review slides of Module IV that the final review session repeats.
const repeated = new Set();
for (const m of ['m1', 'm2']) for (const [from] of toFinal[m]) for (const id of toM4[m].get(from) || []) repeated.add(id);
const mapRefsAll = (m, refs) => [...new Set((refs || []).flatMap(r => [...(toM4[m].get(r) || []), ...(toFinal[m].get(r) || [])]))];
const collectionOf = m => ({ m1: 'midterm1', m2: 'midterm2' }[m]);
module.exports = { L, load, W, D1, D2, D3, T3, pad, m2id, COLLECTIONS, toM4, toFinal, repeated, mapRefs, mapRefsAll, collectionOf };
