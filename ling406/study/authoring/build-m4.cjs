// Builds the Module IV (cumulative final) study authoring files from Modules I, II and III.
//   node ling406/study/authoring/build-m4.cjs
// Module IV keeps every Module III study item. From Modules I and II it keeps the items whose slides are on the
// Midterm 1 or Midterm 2 review deck, moved onto the review-deck slides (module4/authoring/maps.cjs).
// Items written only for Module IV live in m4/own.json and are never overwritten by this script:
//   meta (lead, range), demos (connections across modules), focus, review (extra predicted questions), midterm2page54 (Q&A).
// Everything else in m4/ is generated. Edit the source module, then run this script again.
const fs = require('fs'), path = require('path');
const A = __dirname, OUT = path.join(A, 'm4');
const M = require('../../module4/authoring/maps.cjs');
const PAGES = require('../../modern/authoring/pages.json');
const load = (m, f) => JSON.parse(fs.readFileSync(path.join(A, m, f), 'utf8'));
const write = (f, d) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), JSON.stringify(d, null, 1) + '\n'); };
const own = load('m4', 'own.json');
const refsOf = (m, refs) => m === 'm3' ? refs || [] : M.mapRefsAll(m, refs);
// An item is on the final review when one of its slides is a final review page or a midterm slide the final review repeats.
const onFinal = refs => refs.some(r => /^m3-review-/.test(r) || M.repeated.has(r));
// Contrasts of Modules I and II whose kept slide covers only one of their two sides.
const DROP_CONTRASTS = new Set(['Children versus adults learning a second language']);
const MID = 'On a midterm review', DECK = { m1: 'Midterm 1 review deck', m2: 'Midterm 2 review deck' };
// One name per deck in every source line: the final review session, the Midterm 1 review deck, the Midterm 2 review deck.
const deckName = (m, s) => m === 'm3' ? String(s || '').replace(/(?:final )?review deck/gi, x => /^[FR]/.test(x) ? 'Final review session' : 'final review session')
  : String(s || '').replace(/(?:Midterm (?:II|I|1|2) )?review deck|Midterm (?:II|I|1|2) review(?! deck)/gi, DECK[m]);
const m4ids = new Set(Object.values(PAGES.m4).flatMap(c => c.pages.map(p => p.id)));

const topics = [], topicQuestions = [], bytopic = {}, reviewItems = [], gReview = [], experiments = [], vExp = [], contrasts = [], cv = [], hard = [], vHard = [];
const focus = [...(own.focus || [])], demos = [...(own.demos || [])], guide = [], flags = [], wording = {};
const inTopic = new Set();
let guideAt = 0;
for (const m of ['m3', 'm1', 'm2']) {
  const D = { m1: M.D1, m2: M.D2, m3: M.D3 }[m];
  const T = load(m, 'topics.json'), BT = load(m, 'bytopic.json'), R = load(m, 'review.json'), E = load(m, 'experiments.json'), C = load(m, 'contrasts.json'), H = load(m, 'hard.json');
  const V = load(m, 'versions.json'), CV = load(m, 'contrast-versions.json'), G = load(m, 'guide-extra.json'), meta = load(m, 'meta.json');
  T.forEach((t, ti) => {
    const blocks = t.blocks.map(b => ({ ...b, refs: refsOf(m, b.refs) })).filter(b => b.refs.length);
    const qs = t.questions.map((q, qi) => ({ q: { ...q, refs: refsOf(m, q.refs), tier: m === 'm3' ? q.tier : onFinal(refsOf(m, q.refs)) ? 'On the review deck' : MID }, p: G.topicQuestions?.[ti]?.[qi] })).filter(x => x.q.refs.length);
    // A topic the final review session repeats is kept even with one question left.
    if (!blocks.length || qs.length < (qs.some(x => x.q.tier === 'On the review deck') ? 1 : 2)) return;
    topics.push({ ...t, title: m === 'm3' ? t.title : `${t.title} · ${m === 'm1' ? 'Module I' : 'Module II'}`, tier: m === 'm3' ? t.tier : qs.some(x => x.q.tier === 'On the review deck') ? 'On the review deck' : MID, blocks, questions: qs.map(x => x.q) });
    topicQuestions.push(qs.map(x => x.p || null));
    const list = []; for (const r of refsOf(m, BT[t.id] || [])) if (!inTopic.has(r)) { inTopic.add(r); list.push(r); }
    bytopic[t.id] = list;
  });
  R.items.forEach((it, i) => {
    const refs = refsOf(m, it.refs); if (!refs.length) return;
    reviewItems.push({ ...it, refs, source: deckName(m, it.source) });
    gReview.push(G.review?.[i] || null);
  });
  const keep = (list, extra, outList, outExtra) => list.forEach((x, i) => { const refs = refsOf(m, x.refs); if (!refs.length) return; outList.push({ ...x, refs }); outExtra.push(extra?.[i] || null); });
  keep(E, V.experiments, experiments, vExp); keep(H, V.hard, hard, vHard);
  // Contrasts: a Module I or II contrast is most likely on the final only when the final review session repeats its slides.
  C.forEach((c, i) => { const refs = refsOf(m, c.refs); if (!refs.length || DROP_CONTRASTS.has(c.title)) return; contrasts.push({ ...c, refs }); cv.push(CV[i] ? { ...CV[i], likelihood: m === 'm3' ? CV[i].likelihood : onFinal(refs) ? 'first' : 'next' } : null); });
  for (const f of G.focus || []) { const refs = refsOf(m, f.refs); if (refs.length) focus.push({ ...f, refs, from: deckName(m, f.from) }); }
  for (const d of G.demos || []) { const refs = refsOf(m, d.refs); if (refs.length >= 2) demos.push({ ...d, refs }); }
  // What to know by the end: the same order build_data.cjs gives D.guide (Module III, then the kept Module I and II groups).
  const kept = m === 'm3' ? D.guide.map((g, i) => i) : D.guide.map((g, i) => M.mapRefs(m, g.sections).length ? i : -1).filter(i => i >= 0);
  for (const g of G.guide || []) { const at = kept.indexOf(g.i); if (at < 0) continue; const questions = (g.questions || []).map(q => ({ ...q, refs: refsOf(m, q.refs) })).filter(q => q.refs.length); if (questions.length) guide.push({ i: guideAt + at, questions }); }
  guideAt += kept.length;
  for (const f of meta.flags || []) if (m === 'm3' || [...f.matchAll(/m1-[a-z0-9]+-p\d{3}/g)].some(x => m4ids.has(x[0])) || /review page 54/i.test(f)) flags.push(f);
  Object.assign(wording, load(m, 'wording.json'));
}
(own.review || []).forEach(it => { reviewItems.push(it); gReview.push(it.plainVersion ? { plain: it.plainVersion } : null); });
reviewItems.forEach((it, i) => { it.n = i + 1; delete it.plainVersion; });
// Every midterm review page not placed under a topic above goes under the topic of the nearest earlier page of its deck.
for (const col of ['midterm1', 'midterm2']) { let last = null; for (const p of PAGES.m4[col].pages) { const tid = Object.keys(bytopic).find(t => bytopic[t].includes(p.id)); if (tid) last = tid; else if (!p.empty && last) { bytopic[last].push(p.id); inTopic.add(p.id); } }
  const firstTopic = Object.keys(bytopic).find(t => bytopic[t].some(id => PAGES.m4[col].pages.some(p => p.id === id)));
  for (const p of PAGES.m4[col].pages) if (!p.empty && !inTopic.has(p.id) && firstTopic) { bytopic[firstTopic].unshift(p.id); inTopic.add(p.id); } }

const fs4 = {}; require('vm').runInNewContext(fs.readFileSync(path.join(M.L, 'module4/data.js'), 'utf8'), { window: fs4 });
const qids = new Set(fs4.LING406_MODULE4.questions.map(q => q.id));
write('meta.json', { module: 'm4', exam: 'Final', ...own.meta, flags });
write('topics.json', topics); write('bytopic.json', bytopic);
write('review.json', { title: 'Cumulative final review guide', lead: own.meta.reviewLead, items: reviewItems });
write('experiments.json', experiments); write('contrasts.json', contrasts); write('hard.json', hard);
write('versions.json', { experiments: vExp, hard: vHard }); write('contrast-versions.json', cv);
write('guide-extra.json', { review: gReview, topicQuestions, guide, focus, demos });
write('wording.json', Object.fromEntries(Object.entries(wording).filter(([id]) => qids.has(id))));

// Q&A, figures and writing prompts per collection. Module III and Midterm 1 files are used as they are.
for (const c of M.COLLECTIONS) {
  if (c.from === 'm3') { write(`qa/${c.id}.json`, load('m3', `qa/${c.id}.json`)); continue; }
  if (c.from === 'm1') { write('qa/midterm1.json', load('m1', 'qa/review.json')); continue; }
  const S2 = new Map(M.D2.sections.map(s => [s.id, s])), out = { slides: [], together: [], figures: [], writing: [] }, cache = {};
  const qa = col => cache[col] || (cache[col] = load('m2', `qa/${col}.json`));
  const pageOf = new Map(); // lecture collection + page -> review page
  for (const r of M.T3.review) {
    if (r.id === 'review-54') { out.slides.push({ page: 54, ...own.midterm2page54 }); continue; }
    const lec = S2.get(r.lectureSection); pageOf.set(lec.module + ':' + lec.page, r.page);
    const hit = qa(lec.module).slides.find(s => s.page === lec.page);
    if (hit) out.slides.push({ ...hit, page: r.page });
  }
  for (const col of M.D2.modules.map(x => x.id)) {
    const q = qa(col), map = pages => pages.map(p => pageOf.get(col + ':' + p)).filter(Boolean);
    for (const t of q.together || []) { const pages = map(t.pages); if (pages.length === t.pages.length) out.together.push({ ...t, pages }); }
    for (const f of q.figures || []) { const pages = map(f.pages); if (pages.length) out.figures.push({ ...f, pages }); }
    for (const x of q.writing || []) { const pages = map(x.pages); if (pages.length === x.pages.length) out.writing.push({ ...x, pages }); }
  }
  write('qa/midterm2.json', out);
}
console.log(`m4: ${topics.length} topics, ${reviewItems.length} review items, ${experiments.length} experiments, ${contrasts.length} contrasts, ${hard.length} hard topics, ${focus.length} focus, ${demos.length} demos, ${guide.length} guide groups, ${flags.length} flags`);
console.log('midterm pages without a topic:', ['midterm1', 'midterm2'].flatMap(c => PAGES.m4[c].pages.filter(p => !p.empty && !inTopic.has(p.id)).map(p => p.id)).join(' ') || 'none');
