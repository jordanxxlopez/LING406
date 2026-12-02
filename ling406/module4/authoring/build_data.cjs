// Builds ling406/module4/data.js (window.LING406_MODULE4) from Modules I, II and III.
//   node ling406/module4/authoring/build_data.cjs
// Slides keep their source order inside each deck. Slide images and source files are linked from the module
// that owns them, so nothing is copied. Teaching editions on Midterm 2 pages come from the Module II versions
// named in EDITION_FROM_M2, because Module II has its own version numbering.
const fs = require('fs'), path = require('path');
const { L, W, D1, D2, D3, T3, m2id, COLLECTIONS, toM4, repeated } = require('./maps.cjs');
const EDITION_FROM_M2 = { psyc20: 'V18', 'original-c-v2': 'V10', 'd-v2': 'V14', 'original-c-v3': 'V12' };
const TEST = { review: 10, reading1: 10, reading2: 10, morphology: 10, thought: 10, modalities: 10, midterm1: 20, midterm2: 20 };

const sections = [], sources = {}, S2 = new Map(D2.sections.map(s => [s.id, s]));
for (const [k, s] of Object.entries(D3.sources)) sources[k] = { ...s, file: '../module3/' + s.file, pdf: '../module3/' + (s.pdf || s.file) };
sources.midterm1 = { ...D1.sources.review, file: '../module1/' + D1.sources.review.file, pdf: '../module1/' + D1.sources.review.pdf };
sources.midterm2 = { ...D2.sources.review, format: 'pdf', file: '../' + D2.sources.review.file, pdf: '../' + D2.sources.review.file, previewStatus: 'ready' };

for (const s of D3.sections) sections.push({ ...s, image: '../module3/' + s.image, origin: 'm3' });
for (const s of D1.sections.filter(s => s.module === 'review')) sections.push({ ...s, module: 'midterm1', source: 'midterm1', image: '../module1/' + s.image, reviewPages: [], origin: 'm1' });
const m2script = (T, r) => W['LING406_TRANSCRIPTS_' + T].scripts[r.id] || [];
for (const r of T3.review) {
  const lec = S2.get(r.lectureSection) || {}, taught = m2script('V18', r).length > 0;
  sections.push({ id: m2id(r.page), noteId: m2id(r.page), module: 'midterm2', source: 'midterm2', page: r.page, title: r.title, sourceText: r.sourceText || '',
    image: `../assets/slides/review/${String(r.page).padStart(2, '0')}.webp`, core: taught, reviewPages: [],
    paragraphs: taught ? (lec.paragraphs || []) : [], analysis: { status: taught ? 'authored' : 'noninstructional', role: taught ? 'instructional' : 'noninstructional' }, origin: 'm2', originId: r.id });
}
const ids = new Set(sections.map(s => s.id));
for (const s of sections) if (repeated.has(s.id)) s.onFinalReview = true; // a midterm review slide the final review session repeats
if (ids.size !== sections.length) throw new Error('duplicate slide ids');
const modules = COLLECTIONS.map(c => ({ id: c.id, number: c.number, title: c.title, source: c.id, sections: sections.filter(s => s.module === c.id).map(s => s.id) }));

const editions = D3.editions.map(e => {
  const e1 = D1.editions.find(x => x.id === e.id), scripts = {};
  for (const s of sections) {
    if (s.origin === 'm3') scripts[s.id] = e.scripts[s.id];
    else if (s.origin === 'm1') scripts[s.id] = e1.scripts[s.id];
    else { const blocks = m2script(EDITION_FROM_M2[e.id], { id: s.originId }); scripts[s.id] = { status: blocks.length ? 'ready' : 'noninstructional', blocks }; }
    if (!scripts[s.id]) throw new Error(`no ${e.id} script for ${s.id}`);
  }
  return { id: e.id, label: e.label, scripts };
});

const first = (m, id) => (toM4[m].get(id) || [])[0];
const questions = [...D3.questions.map(q => ({ ...q, origin: 'm3' }))], written = [...D3.written.map(q => ({ ...q, origin: 'm3' }))];
for (const [m, D, col] of [['m1', D1, 'midterm1'], ['m2', D2, 'midterm2']]) {
  for (const q of D.questions) { const sec = first(m, q.section); if (sec) questions.push({ ...q, module: col, section: sec, origin: m }); }
  for (const q of D.written) { const sec = first(m, q.section); if (sec) written.push({ ...q, id: m === 'm2' ? 'm2-' + q.id : q.id, module: col, section: sec, origin: m }); }
}
const groups = key => [...D3[key].map(g => ({ ...g })), ...[['m1', D1, 'midterm1'], ['m2', D2, 'midterm2']].flatMap(([m, D, col]) =>
  D[key].map(g => ({ title: g.title, module: col, sections: [...new Set(g.sections.flatMap(id => toM4[m].get(id) || []))] })).filter(g => g.sections.length))];
const guide = groups('guide'), experiments = groups('experiments');
const media = [
  { section: 'm3-reading1-p004', title: 'Finnish spelling and pronunciation', url: 'http://tasteoffinnish.fi/lesson1-1/', kind: 'Original linked lesson', type: 'link' },
  { section: 'm3-modalities-p004', title: 'Sign language in action', url: 'https://www.youtube.com/watch?v=8J_UfLH8isU', kind: 'Original linked video', type: 'link' },
  { section: 'm3-modalities-p012', title: 'Tic-tac gesture comparison', url: 'https://www.youtube.com/watch?v=YsZu_wZa-j8', kind: 'Original linked video', type: 'link' },
];
const count = o => sections.filter(s => s.origin === o).length;
const data = { status: 'ready', revision: 'LING406 Module IV · cumulative final · December 2026', modules, sections, sources, editions, questions, written, guide, experiments, media, testAllocation: TEST,
  coverage: { sourcePages: sections.length, fromModuleIII: count('m3'), fromModuleI: count('m1'), fromModuleII: count('m2'), questions: questions.length, writtenPrompts: written.length, guideTopics: guide.length, experimentGroups: experiments.length,
    editionsOnMidterm2: EDITION_FROM_M2, reviewMappings: D3.coverage.reviewMappings } };
for (const q of [...questions, ...written]) if (!ids.has(q.section)) throw new Error('question off the module: ' + q.id);
if (new Set(questions.map(q => q.id)).size !== questions.length) throw new Error('duplicate question ids');
for (const g of [...guide, ...experiments]) for (const id of g.sections) if (!ids.has(id)) throw new Error('group off the module: ' + g.title);
fs.writeFileSync(path.join(L, 'module4/data.js'), 'window.LING406_MODULE4 = ' + JSON.stringify(data) + ';\n');
fs.writeFileSync(path.join(L, 'module4/coverage-report.json'), JSON.stringify({ revision: data.revision, ...data.coverage, midtermSlidesRepeatedOnFinalReview: [...repeated].sort(), collections: modules.map(m => ({ id: m.id, title: m.title, slides: m.sections.length, questions: questions.filter(q => q.module === m.id).length })) }, null, 1) + '\n');
const per = {}; questions.forEach(q => per[q.module] = (per[q.module] || 0) + 1);
console.log(`Module IV: ${modules.length} collections, ${sections.length} slides (III ${count('m3')}, I ${count('m1')}, II ${count('m2')}), ${questions.length} questions`, JSON.stringify(per), `${written.length} written, ${guide.length} guide topics, ${experiments.length} experiment groups`);
