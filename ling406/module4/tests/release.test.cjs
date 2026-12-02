// node --test ling406/module4/tests/   (from the repo root)
// Module IV is the cumulative final module. Every slide, note and question is taken from Modules I, II and III.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const L = path.resolve(__dirname, '../..');
const load = f => { const w = {}; vm.runInNewContext(fs.readFileSync(path.join(L, f), 'utf8'), { window: w }); return w; };
const D = load('module4/data.js').LING406_MODULE4, D1 = load('module1/data.js').LING406_MODULE1, D3 = load('module3/data.js').LING406_MODULE3, D2 = load('data.js').LING406;
const ids = new Set(D.sections.map(s => s.id));

test('data.js is what build_data.cjs writes from the current modules', () => {
  const before = fs.readFileSync(path.join(L, 'module4/data.js'), 'utf8');
  execFileSync('node', [path.join(L, 'module4/authoring/build_data.cjs')]);
  assert.equal(fs.readFileSync(path.join(L, 'module4/data.js'), 'utf8'), before, 'module4/data.js is stale, run build_data.cjs');
});
test('eight collections in order, every slide in source order with its image', () => {
  assert.deepEqual(D.modules.map(m => m.id), ['review', 'reading1', 'reading2', 'morphology', 'thought', 'modalities', 'midterm1', 'midterm2']);
  assert.equal(ids.size, D.sections.length);
  for (const m of D.modules) {
    const rows = m.sections.map(id => D.sections.find(s => s.id === id)), src = D.sources[m.source];
    assert.deepEqual(rows.map(s => s.page), Array.from({ length: src.pages }, (_, i) => i + 1), m.id);
    assert.ok(fs.existsSync(path.join(L, 'module4', src.file)), src.file);
    for (const s of rows) assert.ok(fs.existsSync(path.join(L, 'module4', s.image)), s.image);
  }
});
test('at least half of the module and of the weighted test is Module III material', () => {
  const third = D.sections.filter(s => s.origin === 'm3').length;
  assert.ok(third / D.sections.length >= 0.5);
  const size = id => Math.min(D.questions.filter(q => q.module === id).length, D.testAllocation[id]);
  const all = D.modules.reduce((n, m) => n + size(m.id), 0), early = size('midterm1') + size('midterm2');
  assert.ok((all - early) / all >= 0.5, `${all - early} of ${all}`);
});
test('Module III and Midterm 1 pages carry the same four editions as their own modules', () => {
  for (const e of D.editions) {
    const e3 = D3.editions.find(x => x.id === e.id), e1 = D1.editions.find(x => x.id === e.id);
    assert.equal(Object.keys(e.scripts).length, D.sections.length);
    for (const s of D.sections) {
      if (s.origin === 'm3') assert.deepEqual(e.scripts[s.id], e3.scripts[s.id], s.id);
      if (s.origin === 'm1') assert.deepEqual(e.scripts[s.id], e1.scripts[s.id], s.id);
      assert.equal(e.scripts[s.id].status === 'ready', e.scripts[s.id].blocks.length > 0, s.id);
    }
  }
});
test('questions, written prompts and groups point at slides of this module and keep their source wording', () => {
  const byId = new Map([...D1.questions, ...D2.questions, ...D3.questions].map(q => [q.id, q]));
  for (const q of D.questions) { assert.ok(ids.has(q.section), q.id); const o = byId.get(q.id); assert.ok(o, q.id); assert.equal(q.stem, o.stem); assert.deepEqual(q.choices, o.choices); assert.equal(q.correct, o.correct); }
  for (const q of D.written) assert.ok(ids.has(q.section), q.id);
  for (const g of [...D.guide, ...D.experiments]) for (const id of g.sections) assert.ok(ids.has(id), g.title);
});
test('the page, the reader script and the service worker are for Module IV', () => {
  const html = fs.readFileSync(path.join(L, 'module4/index.html'), 'utf8'), app = fs.readFileSync(path.join(L, 'module4/app.js'), 'utf8');
  assert.ok(html.includes('study/data/m4.js') && html.includes('study/data/m4-parity.js') && !/study\/data\/m[123]/.test(html));
  assert.ok(app.includes('window.LING406_MODULE4') && app.includes("'ling406-module4-study-studio-v1'") && !app.includes('LING406_MODULE1'));
  assert.ok(fs.readFileSync(path.join(L, 'module-navigation.js'), 'utf8').includes("'module4/'"));
});
test('the study authoring files are what build-m4.cjs writes', () => {
  const dir = path.join(L, 'study/authoring/m4'), snap = () => fs.readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.json')).sort().map(f => f + '\n' + fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  const before = snap(); execFileSync('node', [path.join(L, 'study/authoring/build-m4.cjs')]);
  assert.equal(snap(), before, 'study/authoring/m4 is stale, run build-m4.cjs');
});
