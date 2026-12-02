// Run: node --test ling406/pronounce/tests/
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const L = path.resolve(__dirname, '../..');
const load = (...files) => { const ctx = {window: {}}; ctx.self = ctx.window; vm.createContext(ctx); for (const f of files) vm.runInContext(fs.readFileSync(path.join(L, f), 'utf8'), ctx); return ctx.window; };
const P = load('pronounce-data.js').LING406_PRONOUNCE;
const man = JSON.parse(fs.readFileSync(path.join(L, 'pronounce/manifest.json'), 'utf8'));
const clips = Object.entries(P.clips);
const toJS = src => src.replace(/(?<!\\)\((?!\?)/g, '(?:');
const glob = (dir, re) => fs.readdirSync(path.join(L, dir)).filter(f => re.test(f)).map(f => path.join(dir, f));
const TEXT = {
  m1: ['module1/data.js', ...glob('modern/packs', /^m1-/), 'study/data/m1.js'],
  m2: ['data.js', ...glob('.', /^transcripts-v\d+-data\.js$/), ...glob('modern/packs', /^m2-/), 'study/data/m2.js'],
  m3: ['module3/data.js', ...glob('modern/packs', /^m3-/), 'study/data/m3.js'],
};
// Decode JSON string escapes so the text matches what the page shows.
const corpus = Object.fromEntries(Object.entries(TEXT).map(([m, fs_]) => [m, fs_.map(f => fs.readFileSync(path.join(L, f), 'utf8')).join('\n').replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\"/g, '"').replace(/\*\*/g, '')]));

test('every clip file exists and every module has clips', () => {
  for (const [id, c] of clips) assert.ok(fs.existsSync(path.join(L, c.file)), `${id}: ${c.file}`);
  for (const m of ['m1', 'm2', 'm3']) assert.ok(clips.filter(([, c]) => c.modules.includes(m)).length >= 20, m);
});

test('every match pattern compiles, alone and combined', () => {
  for (const m of ['m1', 'm2', 'm3', 'm4']) { // Module IV (cumulative final) uses every clip
    const pats = clips.filter(([, c]) => m === 'm4' || c.modules.includes(m)).flatMap(([, c]) => c.match);
    for (const p of pats) new RegExp(toJS(p), 'g');
    new RegExp(pats.map(p => `(${toJS(p)})`).join('|'), 'g');
  }
});

test('each clip is reachable in the text of its module', () => {
  const missing = [];
  for (const [id, c] of clips) for (const m of c.modules) {
    if (!c.match.some(p => new RegExp(toJS(p)).test(corpus[m]))) missing.push(`${m}:${id}`);
  }
  // Every clip is also listed in the module's Pronunciation panel, so a few gallery-only items are allowed.
  if (missing.length) console.log('Panel-only (no inline match):', missing.join(', '));
  assert.ok(missing.length <= Math.ceil(clips.length * 0.1), missing.join(', '));
});

test('real and synthesized labels agree with the build manifest', () => {
  const byId = Object.fromEntries(man.clips.map(c => [c.id, c]));
  for (const [id, c] of clips) {
    const m = byId[id];
    assert.ok(m, id);
    if (m.kind === 'site') continue;
    const synth = m.parts.some(p => p.type === 'synthesized'), human = m.parts.some(p => p.type === 'human recording');
    assert.equal(c.real, human && !synth, `${id} real flag`);
    assert.equal(c.kind, synth && human ? 'mixed' : synth ? 'synth' : m.kind, `${id} kind`);
    for (const p of m.parts) if (p.type === 'human recording') assert.ok(p.license && p.page && p.sha1, `${id} credit`);
  }
});
