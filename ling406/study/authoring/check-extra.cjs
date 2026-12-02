// Checks the workspace-parity content (Q&A, figures, writing prompts per collection; module versions,
// demonstrations and guide questions per module) against the wording rules and the page list.
//   node ling406/study/authoring/check-extra.cjs qa <m1|m2|m3> <collection>
//   node ling406/study/authoring/check-extra.cjs module <m1|m2|m3>
//   node ling406/study/authoring/check-extra.cjs all
const fs = require('fs'), path = require('path');
const A = __dirname, PAGES = require('../../modern/authoring/pages.json');
const BANNED = /\b(?:coworkers?|co-workers?|et al|need not|lawful|this shows|that shows|shows that|shows how|illustrates?|illustrating|demonstrates?|demonstrating|the key point|key takeaway|takeaway|as you can see|let.s|let us|remember that|note that|notice that|the slides?|this slide|slides|the lecture|this lecture|lectures?|the professor|the instructor|in class|this course|the figure|this figure|the graph|this graph|the next topic|in other words|basically|simply put|e\.g|i\.e|etc|vs|thus|hence|whereby|mediated(?! priming)|downstream|fares worse|blame|squeez\w*|does not prove|does not establish|turns to|this topic|covered here)\b/i;
const PICTURE = /\b(?:the|a|this|that|their|its|his|her|bigger|whole|full|overall|clear|clearer) (?:\w+ )?picture\b(?! (?:of|naming|books?|cards?|stimul\w+|task|description))|\bpictured\b/i;
const PUNCT = /[:;=—–→←⇒↔×]|\s-\s|--|->|<-/;
const LABEL = /^\s*(?:\*\*)?[A-Z][\w ]{1,30}(?:\*\*)?:\s/;
const words = s => s.replace(/\*\*/g, '').trim().split(/\s+/).filter(Boolean);
const sentences = s => s.replace(/\*\*/g, '').replace(/\b(Dr|Mr|Ms|Mrs|St)\./g, '$1').split(/(?<=[.?!]["”’)]?)\s+(?=["“‘(\/\[]?[A-Z0-9])/).map(x => x.trim()).filter(Boolean);

function prose(where, t, errs, opt = {}) {
  if (typeof t !== 'string' || !t.trim()) { errs.push(`${where}: empty`); return; }
  if ((t.match(/\*\*/g) || []).length % 2) errs.push(`${where}: unbalanced **`);
  const plain = t.replace(/\*\*/g, '');
  let m;
  if ((m = BANNED.exec(plain))) errs.push(`${where}: banned wording "${m[0]}"`);
  if ((m = PICTURE.exec(plain))) errs.push(`${where}: "picture" as a noun`);
  if (!opt.question && (m = PUNCT.exec(plain))) errs.push(`${where}: banned punctuation "${m[0]}" near "${plain.slice(Math.max(0, m.index - 25), m.index + 20)}"`);
  if (LABEL.test(t)) errs.push(`${where}: "Label: sentence" form`);
  for (const s of sentences(plain.replace(/"([^"]*)"|“([^”]*)”/g, (x, a, c) => ((a ?? c).trim().split(/\s+/).length >= 3 ? 'QUOTED' : x)))) {
    const n = words(s).length;
    if (n > (opt.max || 40)) errs.push(`${where}: sentence over ${opt.max || 40} words (${n}): "${s.slice(0, 60)}…"`);
  }
}
const pageSet = (m, col) => { const spec = PAGES[m][col]; return spec ? new Map(spec.pages.map(p => [p.page, p])) : null; };
const load = f => JSON.parse(fs.readFileSync(f, 'utf8'));

function checkQA(m, col) {
  const errs = [], warn = [], file = path.join(A, m, 'qa', col + '.json'), pages = pageSet(m, col);
  if (!pages) return { errs: [`unknown collection ${m}/${col}`], warn };
  if (!fs.existsSync(file)) return { errs: [`missing ${file}`], warn };
  let d; try { d = load(file); } catch (e) { return { errs: [`bad JSON: ${e.message}`], warn }; }
  const seen = new Set();
  const refsOK = (where, refs) => { if (!Array.isArray(refs) || !refs.length) errs.push(`${where}: needs page numbers in "pages"`); else for (const p of refs) { const pg = pages.get(p); if (!pg) errs.push(`${where}: no page ${p}`); else if (pg.empty) errs.push(`${where}: page ${p} is a title or logistics page`); } };
  for (const [i, s] of (d.slides || []).entries()) {
    const w = `slides[${i}] p${s.page}`;
    const pg = pages.get(s.page);
    if (!pg) { errs.push(`${w}: no such page`); continue; }
    if (pg.empty) errs.push(`${w}: page is empty by rule`);
    seen.add(s.page);
    prose(w + '.q', s.q, errs, { question: true });
    for (const k of ['a', 'deep', 'exam', 'plain']) prose(`${w}.${k}`, s[k], errs);
    if (s.a && words(s.a).length > 90) warn.push(`${w}.a: long short answer (${words(s.a).length} words)`);
    if (s.deep && s.a && words(s.deep).length < words(s.a).length) warn.push(`${w}.deep shorter than .a`);
    if (s.plain && !/This is because/.test(s.plain)) warn.push(`${w}.plain: no "This is because"`);
  }
  for (const [p, pg] of pages) if (!pg.empty && !seen.has(p)) errs.push(`p${p}: taught page has no Q&A`);
  if (!(d.together || []).length) errs.push('together: needs 2 to 5 putting-it-together questions');
  for (const [i, t] of (d.together || []).entries()) { const w = `together[${i}]`; prose(w + '.q', t.q, errs, { question: true }); for (const k of ['a', 'deep', 'exam', 'plain']) prose(`${w}.${k}`, t[k], errs); refsOK(w, t.pages); }
  for (const [i, f] of (d.figures || []).entries()) { const w = `figures[${i}]`; prose(w + '.title', f.title, errs, { question: true }); for (const k of ['what', 'pattern', 'means', 'plain']) prose(`${w}.${k}`, f[k], errs); refsOK(w, f.pages); }
  if (!(d.writing || []).length) errs.push('writing: needs 3 to 6 prompts');
  for (const [i, x] of (d.writing || []).entries()) { const w = `writing[${i}]`; prose(w + '.prompt', x.prompt, errs, { question: true }); prose(w + '.answer', x.answer, errs); refsOK(w, x.pages); }
  return { errs, warn, counts: `${(d.slides || []).length} slides, ${(d.together || []).length} together, ${(d.figures || []).length} figures, ${(d.writing || []).length} writing` };
}

function checkModule(m) {
  const errs = [], warn = [], dir = path.join(A, m);
  const base = n => load(path.join(dir, n + '.json'));
  const vfile = path.join(dir, 'versions.json');
  const parts = [];
  if (fs.existsSync(vfile)) {
    const v = load(vfile), ex = base('experiments'), co = base('contrasts'), hd = base('hard');
    if ((v.experiments || []).length !== ex.length) errs.push(`versions.experiments has ${(v.experiments || []).length}, experiments.json has ${ex.length}`);
    (v.experiments || []).forEach((e, i) => ['v20', 'plain'].forEach(k => ['asked', 'did', 'found', 'means'].forEach(f => prose(`experiments[${i}].${k}.${f}`, e?.[k]?.[f], errs))));
    if ((v.hard || []).length !== hd.length) errs.push(`versions.hard has ${(v.hard || []).length}, hard.json has ${hd.length}`);
    (v.hard || []).forEach((h, i) => ['short', 'plain'].forEach(k => prose(`hard[${i}].${k}`, h?.[k], errs)));
    parts.push('versions (experiments, hard)');
  } else errs.push('missing versions.json');
  const cfile = path.join(dir, 'contrast-versions.json');
  if (fs.existsSync(cfile)) {
    const v = load(cfile), co = base('contrasts');
    if ((v || []).length !== co.length) errs.push(`contrast-versions has ${(v || []).length}, contrasts.json has ${co.length}`);
    (v || []).forEach((c, i) => {
      ['v20', 'v21', 'plain'].forEach(k => prose(`contrasts[${i}].${k}`, c?.[k], errs));
      for (const f of ['definition', 'differ', 'example', 'watch']) prose(`contrasts[${i}].labeled.${f}`, c?.labeled?.[f], errs);
      if (!['first', 'next', 'last'].includes(c?.likelihood)) errs.push(`contrasts[${i}].likelihood must be first, next or last`);
    });
    parts.push('contrast versions');
  } else errs.push('missing contrast-versions.json');
  const gfile = path.join(dir, 'guide-extra.json');
  if (fs.existsSync(gfile)) {
    const g = load(gfile);
    (g.review || []).forEach((r, i) => { prose(`review[${i}].plain.q`, r?.plain?.q, errs, { question: true }); prose(`review[${i}].plain.a`, r?.plain?.a, errs); });
    (g.topicQuestions || []).forEach((t, i) => (t || []).forEach((q, j) => { prose(`topicQuestions[${i}][${j}].q`, q?.q, errs, { question: true }); prose(`topicQuestions[${i}][${j}].a`, q?.a, errs); }));
    (g.guide || []).forEach((t, i) => (t.questions || []).forEach((q, j) => { prose(`guide[${i}].q${j}.q`, q.q, errs, { question: true }); prose(`guide[${i}].q${j}.a`, q.a, errs); prose(`guide[${i}].q${j}.plain`, q.plain, errs); if (!Array.isArray(q.refs) || !q.refs.length) errs.push(`guide[${i}].q${j}: refs`); }));
    (g.focus || []).forEach((q, i) => { prose(`focus[${i}].q`, q.q, errs, { question: true }); prose(`focus[${i}].a`, q.a, errs); if (!Array.isArray(q.refs) || !q.refs.length) errs.push(`focus[${i}]: refs`); });
    (g.demos || []).forEach((d, i) => { prose(`demos[${i}].title`, d.title, errs, { question: true }); prose(`demos[${i}].text`, d.text, errs); prose(`demos[${i}].plain`, d.plain, errs); if (!Array.isArray(d.refs) || d.refs.length < 2) errs.push(`demos[${i}]: needs at least two refs`); });
    parts.push('guide extra');
  } else errs.push('missing guide-extra.json');
  return { errs, warn, counts: parts.join(', ') };
}

module.exports = { checkQA, checkModule };
if (require.main === module) {
const [cmd, m, col] = process.argv.slice(2);
const report = (name, r) => { r.warn.forEach(w => console.log('warn  ' + w)); r.errs.forEach(e => console.log('ERROR ' + e)); console.log(`${r.errs.length ? 'FAIL' : 'PASS'} ${name}: ${r.counts || ''}${r.errs.length ? ` · ${r.errs.length} errors` : ''}`); return !r.errs.length; };
if (cmd === 'qa') process.exit(report(`${m}/qa/${col}`, checkQA(m, col)) ? 0 : 1);
else if (cmd === 'module') process.exit(report(`${m}/module`, checkModule(m)) ? 0 : 1);
else if (cmd === 'all') {
  let ok = true;
  for (const mm of ['m1', 'm2', 'm3']) {
    for (const c of Object.keys(PAGES[mm])) if (!(mm === 'm2' && c === 'review')) ok = report(`${mm}/qa/${c}`, checkQA(mm, c)) && ok;
    ok = report(`${mm}/module`, checkModule(mm)) && ok;
  }
  process.exit(ok ? 0 : 1);
} else { console.log('usage: check-extra.cjs qa <m> <collection> | module <m> | all'); process.exit(2); }
}
