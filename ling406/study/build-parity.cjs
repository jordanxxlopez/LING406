// Builds the LING285 / PSYC301 workspace-parity data for each LING406 module:
// Q&A, figures and writing prompts per collection, the extra versions of the experiment cards, contrasts and
// hard topics, plain wording, What to know questions, exam-focus questions and Demonstrations & connections.
//   node ling406/study/build-parity.cjs        (checks everything first, then writes data/<m>-parity.js)
// Study priority is computed, not hand-set, so it can be reproduced:
//   first = the item's slides are asked about on the module's review deck (review.json "Review" items) or marked core
//   next  = a Study this first question or an experiment card uses the slide
//   last  = everything else the module teaches
// Module IV (m4, the cumulative final) uses its own rule, written where it is computed below.
const fs = require('fs'), path = require('path'), vm = require('vm');
const S = __dirname, A = path.join(S, 'authoring'), OUT = path.join(S, 'data');
const PAGES = require('../modern/authoring/pages.json');
const { checkQA, checkModule } = require('./authoring/check-extra.cjs');
const REVISION = 'ling406-parity-1';
const FILES = { m1: ['module1/data.js', 'LING406_MODULE1'], m2: ['data.js', 'LING406'], m3: ['module3/data.js', 'LING406_MODULE3'], m4: ['module4/data.js', 'LING406_MODULE4'] };
const load = f => JSON.parse(fs.readFileSync(f, 'utf8'));

let bad = 0;
const PARTIAL = process.argv.includes('--partial'); // local testing only: missing files become empty, nothing is checked
for (const m of ['m1', 'm2', 'm3', 'm4']) {
  const w = {}; vm.runInNewContext(fs.readFileSync(path.join(S, '..', FILES[m][0]), 'utf8'), { window: w });
  const D = w[FILES[m][1]], secs = new Map(D.sections.map(s => [s.id, s]));
  const dir = path.join(A, m), cols = Object.keys(PAGES[m]).filter(c => !(m === 'm2' && c === 'review'));
  const errs = [];
  for (const c of cols) { const r = checkQA(m, c); if (r.errs.length) errs.push(`${c}: ${r.errs.length} errors (${r.errs[0]})`); }
  const mr = checkModule(m); if (mr.errs.length) errs.push(`module: ${mr.errs.length} errors (${mr.errs[0]})`);
  if (errs.length && !PARTIAL) { bad++; console.log(`skip ${m}\n  ` + errs.join('\n  ')); continue; }
  errs.length = 0;

  const review = load(path.join(dir, 'review.json')), topics = load(path.join(dir, 'topics.json')), exps = load(path.join(dir, 'experiments.json'));
  const first = new Set(), next = new Set();
  for (const it of review.items || []) if (it.kind === 'Review') (it.refs || []).forEach(r => first.add(r));
  for (const s of D.sections) if (s.core || (s.reviewPages || []).length) first.add(s.id);
  for (const t of topics) for (const q of t.questions || []) (q.refs || []).forEach(r => next.add(r));
  for (const e of exps) (e.refs || []).forEach(r => next.add(r));
  if (m === 'm4') {
    // Module IV (cumulative final): first = the final review session asks about it (its own pages, the Module III slides they come from, and the midterm review slides it repeats). next = other must-know Module III material and
    // the must-know pages of the two midterm review decks. last = everything else.
    first.clear(); next.clear();
    for (const it of review.items || []) if (it.kind === 'Review') (it.refs || []).filter(r => /^m3-/.test(r)).forEach(r => first.add(r));
    for (const s of D.sections) { if (s.origin === 'm3' && (s.module === 'review' || (s.reviewPages || []).length)) { if (secs.get(s.id) && !(s.analysis && s.analysis.role === 'noninstructional')) first.add(s.id); } else if (s.onFinalReview) first.add(s.id); else if (s.core) next.add(s.id); }
  }
  const prio = refs => refs.some(r => first.has(r)) ? 'first' : refs.some(r => next.has(r)) ? 'next' : 'last';
  const idOf = (c, p) => PAGES[m][c].pages.find(x => x.page === p).id;

  const out = { revision: REVISION, collections: [], qa: {}, figures: [], writing: [] };
  for (const c of cols) {
    const mod = D.modules.find(x => x.id === c) || { id: c, number: '', title: c };
    out.collections.push({ id: c, number: mod.number, title: mod.title });
    const qf = path.join(dir, 'qa', c + '.json'); let q; try { q = load(qf); if (PARTIAL && checkQA(m, c).errs.length) throw 0; } catch { if (!PARTIAL) throw new Error('bad ' + qf); q = { slides: [], together: [], figures: [], writing: [] }; }
    out.qa[c] = {
      slides: q.slides.map(s => { const ref = idOf(c, s.page); return { ref, q: s.q, a: s.a, deep: s.deep, exam: s.exam, plain: s.plain, priority: prio([ref]) }; }),
      together: (q.together || []).map(t => { const refs = t.pages.map(p => idOf(c, p)); return { refs, q: t.q, a: t.a, deep: t.deep, exam: t.exam, plain: t.plain, priority: prio(refs) }; }),
    };
    (q.figures || []).forEach(f => out.figures.push({ col: c, title: f.title, refs: f.pages.map(p => idOf(c, p)), what: f.what, pattern: f.pattern, means: f.means, plain: f.plain }));
    (q.writing || []).forEach((x, i) => { const refs = x.pages.map(p => idOf(c, p)); out.writing.push({ id: `${m}-${c}-w${i + 1}`, col: c, prompt: x.prompt, answer: x.answer, refs, priority: prio(refs) }); });
  }
  const opt = (f, d) => { try { return load(path.join(dir, f)); } catch { if (!PARTIAL) throw new Error('missing ' + f); return d; } };
  const v = opt('versions.json', {}), cv = opt('contrast-versions.json', []), g = opt('guide-extra.json', {});
  for (const list of [g.focus || [], g.demos || [], ...(g.guide || []).map(x => x.questions || [])]) for (const it of list) for (const r of it.refs || []) if (!secs.has(r)) errs.push(`unknown ref ${r}`);
  if (errs.length) { bad++; console.log(`skip ${m}: ${errs.slice(0, 5).join(', ')}`); continue; }
  Object.assign(out, { versions: v, contrastVersions: cv, guideExtra: g });
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, `${m}-parity.js`), `(window.LING406_PARITY=window.LING406_PARITY||{})[${JSON.stringify(m)}]=${JSON.stringify(out)};\n`);
  const n = Object.values(out.qa).reduce((a, x) => a + x.slides.length + x.together.length, 0);
  console.log(`built ${m}: ${n} Q&A, ${out.figures.length} figures, ${out.writing.length} writing prompts, ${(g.demos || []).length} demonstrations, ${(g.focus || []).length} focus questions`);
}
process.exit(bad ? 1 : 0);
