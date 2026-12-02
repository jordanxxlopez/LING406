// node --test ling406/modern/tests/   (from the repo root)
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const L = path.resolve(__dirname, '../..');
const MODS = [['m1', 'module1/index.html', '../'], ['m2', 'index.html', ''], ['m3', 'module3/index.html', '../'], ['m4', 'module4/index.html', '../']];

test('wire.py adds the workspace tags after study.js and study.css', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'l406-wire-'));
  const shell = '<html><head><link rel="stylesheet" href="style.css"></head><body><script src="app.js?v=1"></script></body></html>';
  for (const [m, page] of MODS) { fs.mkdirSync(path.dirname(path.join(tmp, page)), { recursive: true }); fs.writeFileSync(path.join(tmp, page), shell); fs.mkdirSync(path.join(tmp, 'study/data'), { recursive: true }); fs.writeFileSync(path.join(tmp, 'study/data', m + '.js'), ''); }
  fs.mkdirSync(path.join(tmp, 'workspace'), { recursive: true }); fs.writeFileSync(path.join(tmp, 'workspace/modern-workspace.js'), '');
  fs.mkdirSync(path.join(tmp, 'modern/authoring'), { recursive: true }); fs.copyFileSync(path.join(L, 'modern/authoring/wire.py'), path.join(tmp, 'modern/authoring/wire.py'));
  for (let run = 0; run < 2; run++) execFileSync('python3', [path.join(tmp, 'modern/authoring/wire.py')]);
  for (const [, page, pre] of MODS) {
    const html = fs.readFileSync(path.join(tmp, page), 'utf8');
    assert.equal(html.split('workspace/modern-workspace.js').length, 2, page + ' script once');
    assert.equal(html.split('workspace/modern-workspace.css').length, 2, page + ' css once');
    assert.ok(html.indexOf(`${pre}workspace/modern-workspace.js?v=workspace-1`) > html.indexOf(`${pre}study/study.js`), page + ' js order');
    assert.ok(html.indexOf(`${pre}workspace/modern-workspace.css?v=workspace-1`) > html.indexOf(`${pre}study/study.css`), page + ' css order');
  }
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('the three real pages load the workspace layer after study.js', () => {
  for (const [, page, pre] of MODS) {
    const html = fs.readFileSync(path.join(L, page), 'utf8');
    const k = html.indexOf(`${pre}study/study.js`), w = html.indexOf(`${pre}workspace/modern-workspace.js`);
    assert.ok(k > 0 && w > k, page);
    assert.ok(html.includes(`${pre}workspace/modern-workspace.css?v=`), page);
  }
});

// A tiny fake page: enough for the script to run, and to see whether it touched #content.
function run(viewName, stored) {
  const touched = [];
  const classList = { set: new Set(), add(...c) { c.forEach(x => this.set.add(x)); touched.push('add:' + c.join(',')); }, remove(...c) { c.forEach(x => this.set.delete(x)); }, toggle() {}, contains(c) { return this.set.has(c); } };
  const content = { classList, dataset: {}, children: [], childNodes: [], querySelector: () => null, querySelectorAll: () => [] };
  const document = { getElementById: id => id === 'content' ? content : null, querySelector: () => null, querySelectorAll: () => [], body: { classList: { toggle() {} } }, addEventListener() {} };
  const calls = [];
  const ctx = { document, localStorage: { getItem: () => stored, setItem() {} }, console, addEventListener() {}, scrollY: 0, scrollTo() {}, window: {} };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(`var view=${JSON.stringify(viewName)}; function render(){ calls.push('render') } function nav(){ calls.push('nav') }`, Object.assign(ctx, { calls }));
  vm.runInContext(fs.readFileSync(path.join(L, 'workspace/modern-workspace.js'), 'utf8'), ctx);
  vm.runInContext('render(); nav();', ctx);
  return { content, touched, calls };
}

test('modern-workspace.js does nothing for view=collection', () => {
  const r = run('collection', null);
  assert.deepEqual(r.touched, []);
  assert.equal(r.content.classList.set.size, 0);
  assert.deepEqual(Object.keys(r.content.dataset), []);
  assert.deepEqual(r.calls, ['render', 'nav'], 'the wrapped render and nav still run');
});

test('modern-workspace.js does nothing for home, or when switched off', () => {
  assert.deepEqual(run('home', null).touched, []);
  assert.deepEqual(run('guide', 'original').touched, []);
});

test('modern-workspace.js marks a workspace page when on (the default)', () => {
  const r = run('guide', null);
  assert.ok(r.content.classList.contains('l406-modern'));
  assert.equal(r.content.dataset.l406View, 'guide');
  assert.equal(r.content.dataset.l406Pattern, 'path');
});
