// LING406 modern workspace layer (LING285 modern / PSYC301 modern template).
// Loaded after each module's app.js, modern-versions.js and study.js. It wraps render() and nav(),
// edits no app.js, and only adds classes, template labels or moves existing nodes after a render. Every
// word, image, question and control stays in the page. The sidebar switch "Modern workspace" is on
// by default (localStorage 'ling406-workspace-layout' = 'modern' | 'original'); off gives the old look.
(() => {
  'use strict';
  if (typeof render !== 'function' || typeof nav !== 'function') return;
  const KEY = 'ling406-workspace-layout';
  let on = true;
  try { on = localStorage.getItem(KEY) !== 'original'; } catch {}
  const STUDY = ['study-first', 'study-review', 'study-ask', 'study-bytopic', 'study-cards', 'study-contrasts', 'study-hard'];
  const WORKSPACE = new Set([...STUDY, 'guide', 'core', 'experiments', 'videos', 'combined', 'test', 'quizzes', 'quiz', 'missed', 'sources', 'written']);
  const LIST = new Set(['test', 'quizzes', 'quiz', 'missed', 'written']);
  // Template eyebrow words (LING285 uses these generic labels) for pages that have no tag of their own.
  const EYEBROW = { quizzes: 'Lecture quizzes', missed: 'Your next review', sources: 'LING406 · Modern workspace', videos: 'LING406 · Modern workspace' };
  const MODULE_LABEL = { m1: 'Module I · Midterm 1', m2: 'Module II · Midterm 2', m3: 'Module III · Final', m4: 'Module IV · Cumulative final' };
  const PATH = typeof location !== 'undefined' ? location.pathname : '';
  const MOD = /\/module1\//.test(PATH) ? 'm1' : /\/module3\//.test(PATH) ? 'm3' : /\/module4\//.test(PATH) ? 'm4' : 'm2';
  const CLASSES = ['l406-modern'];
  const $c = () => document.getElementById('content');
  const cur = () => { try { return typeof view === 'string' ? view : ''; } catch { return ''; } };
  const el = (tag, cls, attrs = {}) => { const n = document.createElement(tag); if (cls) n.className = cls; for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
  const kids = (root, sel) => [...root.children].filter(n => n.matches(sel));
  // Opening or closing a slide section for layout must not write the app's saved open state.
  const quiet = (d, open) => { if (d.open === open) return; d.dataset.l406Quiet = '1'; d.open = open; };

  // ---------- generic helpers ----------
  function wrapBody(box, cls = 'l406-body') {
    const have = box.querySelector(':scope > .' + cls);
    if (have) return have;
    const body = el('div', cls);
    body.append(...[...box.childNodes].filter(n => !(n.nodeType === 1 && n.tagName === 'SUMMARY')));
    box.append(body);
    return body;
  }
  // A section/article whose first heading is its title becomes an open, collapsible topic card.
  function toTopic(box, headSel = ':scope > h2', cls = 'l406-topic', bodyCls = 'l406-body') {
    const d = el('details', cls + ' ' + [...box.classList].filter(c => c !== 'card').join(' '));
    for (const a of box.attributes) if (a.name !== 'class') d.setAttribute(a.name, a.value);
    d.open = true;
    const s = el('summary');
    const h = box.querySelector(headSel);
    if (h) s.append(h);
    d.append(s);
    const body = el('div', bodyCls);
    body.append(...box.childNodes);
    d.append(body);
    box.replaceWith(d);
    return d;
  }
  function toCard(card, headSel = ':scope > h2, :scope > h3') {
    card.classList.add('l406-card');
    const h = card.querySelector(headSel);
    if (h) { h.classList.add('l406-card-title'); if (card.firstElementChild !== h) card.prepend(h); }
    return card;
  }
  // Question in the summary, answer below, + / − marker.
  function questionBox(q, withFig = true) {
    if (q.dataset.l406Q) return;
    q.dataset.l406Q = '1';
    const det = q.querySelector(':scope > details.study-answer');
    if (!det) return;
    det.classList.add('l406-qa');
    const sum = det.querySelector(':scope > summary');
    const action = el('span', 'l406-answer-action');
    action.append(...sum.childNodes);
    const parts = [q.querySelector(':scope > .study-tier'), q.querySelector(':scope > .study-qtext'), withFig ? q.querySelector(':scope > .study-slide') : null].filter(Boolean);
    sum.append(...parts, action);
    const refs = q.querySelector(':scope > .study-refs');
    if (refs) det.append(refs);
  }
  function questionBand(body, fill) {
    const qs = kids(body, '.study-q');
    if (!qs.length) return null;
    const h = kids(body, 'h3').find(x => x.nextElementSibling === qs[0]);
    const band = el('div', 'l406-qband' + (fill ? ' l406-fill' : ''));
    const list = el('div', 'l406-qas');
    (h || qs[0]).before(band);
    if (h) { h.classList.add('l406-qband-title'); band.append(h); }
    qs.forEach(q => { questionBox(q); list.append(q); });
    band.append(list);
    return band;
  }
  function block(b) {
    b.classList.add('l406-split-block');
    const refs = b.querySelector(':scope > .study-notes > .study-refs');
    if (refs) { refs.classList.add('l406-refchips'); b.prepend(refs); }
  }
  // The template's notes disclosure ("I can explain and apply these ideas"), open by default.
  function knowBox(body) {
    const blocks = kids(body, '.study-block');
    if (!blocks.length) return;
    const know = el('details', 'l406-know');
    know.open = true;
    const s = el('summary');
    s.textContent = 'I can explain and apply these ideas';
    know.append(s);
    blocks[0].before(know);
    blocks.forEach(b => { block(b); know.append(b); });
  }
  function toolbar(after, extra = [], words = 'topics') {
    const bar = el('div', 'row l406-toolbar');
    bar.innerHTML = `<button type="button" data-l406-open="true">Expand ${words}</button><button type="button" data-l406-open="false">Collapse ${words}</button>`;
    extra.forEach(x => x && bar.append(x));
    after.after(bar);
    return bar;
  }
  function addOpenButtons(bar, words) {
    if (!bar || bar.querySelector('[data-l406-open]')) return;
    bar.insertAdjacentHTML('beforeend', `<button type="button" data-l406-open="true">Expand ${words}</button><button type="button" data-l406-open="false">Collapse ${words}</button>`);
  }
  const printOut = c => c.querySelector('.study-controls [data-action=print]');
  const refChips = root => root.querySelectorAll('.study-refs').forEach(r => r.classList.add('l406-refchips'));

  // ---------- header, bars and shared pieces on every workspace page ----------
  function frame(c, v) {
    const h1 = kids(c, 'h1')[0];
    if (h1) {
      let prev = h1.previousElementSibling;
      if (!(prev && prev.matches('span.tag')) && EYEBROW[v]) { prev = el('span', 'tag'); prev.textContent = EYEBROW[v]; h1.before(prev); }
      if (prev && prev.matches('span.tag')) prev.classList.add('l406-eyebrow');
      let n = h1.nextElementSibling;
      while (n && n.matches('.study-wording, [data-rate-summary]')) n = n.nextElementSibling;
      const lead = n && n.tagName === 'P' && !n.className ? n : null;
      if (lead) {
        lead.classList.add('lead');
        // h1 → lead → question wording / rating summary, as on the template.
        const after = [...c.querySelectorAll(':scope > .study-wording, :scope > [data-rate-summary]')];
        lead.after(...after);
      }
      const banner = el('div', 'l406-scope');
      const tag = el('span', 'tag');
      const active = document.querySelector('#courseNav .course-module.active, #courseNav [aria-current=page][data-module-link]');
      tag.textContent = (active && active.textContent.trim()) || MODULE_LABEL[MOD];
      banner.append(tag);
      const first = kids(c, '.l406-eyebrow')[0] || h1;
      first.before(banner);
    }
    kids(c, 'div.study-tools').forEach(t => {
      if (t.classList.contains('study-controls')) return;
      t.classList.add(t.querySelector('#noteSearch') ? 'l406-search' : 'l406-toolbar');
    });
    c.querySelectorAll('.study-controls:not(.study-wording)').forEach(t => t.classList.add('l406-bar'));
    c.querySelectorAll('.study-wording').forEach(t => t.classList.add('l406-wording'));
    c.querySelectorAll('label.small > input[data-ready]').forEach(i => i.parentElement.classList.add('l406-readiness'));
    c.querySelectorAll('.note-section').forEach(s => s.classList.add('l406-section'));
  }

  // ---------- page builders ----------
  const PAGES = {
    'study-first'(c) {
      const print = printOut(c);
      const anchor = c.querySelector('.study-toc') || c.querySelector('.study-flags') || c.querySelector('.study-controls');
      c.querySelectorAll('.study-flags').forEach(f => f.classList.add('l406-topic', 'l406-flags'));
      c.querySelectorAll('.study-toc').forEach(t => t.classList.add('l406-chips'));
      kids(c, 'section.study-topic').forEach(s => {
        const body = toTopic(s).querySelector(':scope > .l406-body');
        knowBox(body);
        questionBand(body, false);
      });
      if (anchor) toolbar(anchor, [print]);
    },
    'study-review'(c) {
      kids(c, '.study-item').forEach(it => {
        it.classList.add('l406-card');
        const q = it.querySelector(':scope > .study-q');
        const qt = q && q.querySelector(':scope > .study-qtext');
        if (qt) {
          const h = el('h2', 'l406-card-title study-qtext');
          h.append(...(qt.querySelector(':scope > strong') || qt).childNodes);
          qt.remove();
          it.prepend(h);
        }
        const meta = it.querySelector(':scope > p.small.muted');
        if (meta) {
          const t = el('span', 'tag l406-qmeta'); t.append(...meta.childNodes); meta.replaceWith(t);
          const tier = q && q.querySelector(':scope > .study-tier');
          if (tier) t.after(tier);
        }
        const det = q && q.querySelector(':scope > details.study-answer');
        if (det) det.classList.add('l406-qa');
        if (q) refChips(q);
      });
    },
    'study-ask'(c) {
      const print = printOut(c);
      const secs = kids(c, 'section.card');
      secs.forEach(s => {
        const body = toTopic(s).querySelector(':scope > .l406-body');
        const qs = kids(body, '.study-q');
        const figs = qs.map(q => q.querySelector(':scope > .study-slide')).filter(Boolean);
        const band = questionBand(body, false);
        qs.forEach(q => questionBox(q, false));
        if (band && figs.length) {
          const split = el('div', 'l406-split l406-ask-split'), text = el('div', 'l406-text'), vis = el('div', 'l406-visual'), row = el('div', 'study-figrow');
          band.before(split); text.append(band); figs.forEach(f => row.append(f)); vis.append(row); split.append(text, vis);
        }
      });
      const bar = c.querySelector('.study-controls');
      if (bar && secs.length) toolbar(bar, [print]);
    },
    'study-bytopic'(c) {
      const print = printOut(c);
      c.querySelectorAll('.study-version').forEach(v => v.classList.add('l406-focus'));
      const secs = kids(c, 'section.study-topic');
      const bar = c.querySelector('.study-controls');
      const jump = el('div', 'row l406-jump');
      secs.forEach(s => {
        const h = s.querySelector(':scope > h2');
        if (h && s.id) { const a = el('a', 'tag', { href: '#' + s.id }); a.textContent = [h.querySelector('.nav-num')?.textContent, [...h.childNodes].filter(n => !(n.nodeType === 1 && n.classList.contains('nav-num'))).map(n => n.textContent).join('').trim()].filter(Boolean).join(' · '); jump.append(a); }
        knowBox(toTopic(s).querySelector(':scope > .l406-body'));
      });
      if (bar && secs.length) { bar.after(jump); toolbar(jump, [print]); }
    },
    'study-cards'(c) {
      kids(c, 'article.study-card').forEach(a => { toCard(a); a.querySelectorAll(':scope > .study-block').forEach(b => b.classList.add('l406-split-block', 'l406-wide-media')); refChips(a); });
    },
    'study-contrasts'(c) {
      kids(c, 'article.study-contrast').forEach(a => {
        toCard(a);
        const sides = a.querySelector(':scope > .study-sides');
        if (sides) sides.classList.add('l406-compare');
        const why = sides && sides.nextElementSibling && sides.nextElementSibling.tagName === 'P' ? sides.nextElementSibling : null;
        const figs = a.querySelector(':scope > .study-figrow');
        if (figs && figs.children.length && sides) {
          const split = el('div', 'l406-split'), text = el('div', 'l406-text'), vis = el('div', 'l406-visual');
          sides.before(split); text.append(sides); if (why) text.append(why); vis.append(figs); split.append(text, vis);
        }
        const refs = a.querySelector(':scope > .study-refs');
        if (refs) refs.classList.add('l406-footer', 'l406-refchips');
      });
    },
    'study-hard'(c) {
      const print = printOut(c);
      const arts = kids(c, 'article.study-hard');
      arts.forEach(a => { const d = toTopic(a); d.querySelectorAll('.l406-body > .study-block').forEach(b => b.classList.add('l406-split-block', 'l406-wide-media')); refChips(d); });
      const bar = c.querySelector('.study-controls');
      if (bar && arts.length) toolbar(bar, [print]);
    },
    guide(c) {
      kids(c, 'details.guide').forEach(d => {
        d.classList.add('l406-topic');
        const body = wrapBody(d);
        body.querySelectorAll(':scope > .review-group').forEach(g => g.classList.add('l406-point'));
        body.querySelectorAll('button.tiny[data-open-section]').forEach(b => b.classList.add('l406-source'));
      });
    },
    core(c) {
      groups(c);
      addOpenButtons(kids(c, '.l406-toolbar')[0], 'sections');
      // Sections start closed on this page (display only: the app's saved open state is not written).
      c.querySelectorAll('.l406-section').forEach(s => quiet(s, false));
    },
    combined(c) { groups(c); },
    experiments(c) {
      kids(c, 'details.guide').forEach(d => { d.classList.add('l406-topic', 'l406-group'); wrapBody(d); d.open = true; });
      addOpenButtons(kids(c, '.l406-toolbar')[0], 'topics');
    },
    videos(c) {
      c.querySelectorAll('.study-video-item').forEach(a => toCard(a, ':scope > h3'));
      kids(c, 'div.grid').forEach(g => { g.classList.add('l406-cardgrid', 'l406-videogrid'); kids(g, '.card').forEach(a => toCard(a)); });
    },
    test(c) {
      kids(c, 'div.grid').forEach(g => g.classList.add('l406-path'));
    },
    quizzes(c) {
      kids(c, 'div.grid').forEach(g => { g.classList.add('l406-quizgrid'); kids(g, '.card').forEach(a => a.classList.add('l406-quizcard')); });
    },
    quiz(c) {
      const det = kids(c, 'details.guide');
      if (!c.querySelector('.options')) listRows(c, det);
      else det.forEach(d => { d.classList.add('l406-section', 'l406-navigator'); wrapBody(d); });
    },
    missed(c) {
      kids(c, 'details.guide').forEach(d => { d.classList.add('l406-topic', 'l406-missed'); wrapBody(d); });
    },
    sources(c) {
      kids(c, 'h2').forEach(h => {
        const box = el('details', 'l406-topic l406-sources');
        box.open = true;
        const run = [];
        for (let n = h.nextElementSibling; n && n.tagName !== 'H2'; n = n.nextElementSibling) run.push(n);
        h.before(box);
        const s = el('summary'); s.append(h); box.append(s);
        const body = el('div', 'l406-body'); body.append(...run); box.append(body);
        body.querySelectorAll(':scope > .grid').forEach(g => g.classList.add('l406-rows'));
      });
      c.querySelectorAll('.card').forEach(a => a.classList.add('l406-entry'));
    },
    written(c) {
      kids(c, 'article.card').forEach(a => {
        a.classList.add('l406-topic', 'l406-writing');
        a.querySelectorAll(':scope > p.question').forEach(p => p.classList.add('l406-prompt'));
        a.querySelectorAll(':scope > details.written-answer').forEach(d => d.classList.add('l406-qa'));
        wrapBody(a);
      });
    },
  };
  // Lecture groups on Must know and Combined notes become open collapsible cards; search-group stays.
  function groups(c) {
    kids(c, 'section.search-group').forEach(s => {
      const d = toTopic(s, ':scope > h2', 'l406-topic l406-group-card', 'l406-group-body');
      d.classList.add('search-group');
    });
  }
  function listRows(c, dets) {
    if (!dets.length) return;
    const list = el('div', 'l406-list');
    dets[0].before(list);
    dets.forEach(d => { d.classList.add('l406-qa', 'l406-row'); wrapBody(d, 'l406-qa-body'); list.append(d); });
  }

  // ---------- switch on / off ----------
  function strip(c) {
    c.classList.remove(...CLASSES);
    delete c.dataset.l406View;
    delete c.dataset.l406Pattern;
  }
  let observer = null;
  function sidebar() {
    document.body.classList.toggle('l406-ws-on', on);
    const wn = document.getElementById('workNav');
    if (!wn) return;
    wn.querySelectorAll('button[data-go]').forEach(b => {
      if (on && b.classList.contains('active')) b.setAttribute('aria-current', 'page'); else if (b.getAttribute('aria-current') === 'page') b.removeAttribute('aria-current');
    });
  }
  function decorate() {
    const c = $c();
    if (!c) return;
    const v = cur();
    sidebar();
    if (!on || !WORKSPACE.has(v) || c.querySelector(':scope > .reader-inline')) { strip(c); return; }
    c.classList.add(...CLASSES);
    c.dataset.l406View = v;
    c.dataset.l406Pattern = LIST.has(v) ? 'list' : 'path';
    try {
      frame(c, v);
      if (PAGES[v]) PAGES[v](c);
      const s = c.querySelector('#noteSearch');
      if (s && !s.value) s.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (err) { console.error('LING406 modern workspace', err); }
    if (observer) observer.takeRecords();
  }
  function switchControl() {
    if (document.getElementById('l406-workspace-switch')) return;
    const wn = document.getElementById('workNav');
    if (!wn) return;
    const label = el('label', 'l406-ws-switch', { id: 'l406-workspace-switch' });
    const input = el('input', '', { type: 'checkbox', role: 'switch' });
    input.checked = on;
    const text = el('span');
    text.textContent = 'Modern workspace';
    label.append(input, text);
    input.addEventListener('change', () => {
      on = input.checked;
      try { localStorage.setItem(KEY, on ? 'modern' : 'original'); } catch {}
      const y = scrollY; render(); scrollTo(0, y);
    });
    const head = wn.previousElementSibling;
    if (head && head.classList.contains('nav-label')) head.after(label); else wn.before(label);
  }

  const inner = { render, nav };
  render = function () {
    // The app sizes note boxes during its own render, so it must see the original styles.
    const c = $c(); if (c) strip(c);
    const out = inner.render.apply(this, arguments);
    switchControl();
    decorate();
    return out;
  };
  nav = function () {
    const out = inner.nav.apply(this, arguments);
    switchControl();
    sidebar();
    return out;
  };

  // The inline reader replaces #content without render(); drop the modern classes then.
  const c0 = $c();
  if (c0 && typeof MutationObserver === 'function') {
    observer = new MutationObserver(() => { const c = $c(); if (c && c.querySelector(':scope > .reader-inline')) strip(c); });
    observer.observe(c0, { childList: true });
  }
  // Layout-only opening/closing never reaches the app's saved open state.
  addEventListener('toggle', e => {
    const d = e.target;
    if (d && d.dataset && d.dataset.l406Quiet) { delete d.dataset.l406Quiet; e.stopImmediatePropagation(); }
  }, true);

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-l406-open]');
    if (b) { const open = b.dataset.l406Open === 'true'; document.querySelectorAll('#content.l406-modern :is(.l406-topic,.l406-section)').forEach(d => { if (d.tagName === 'DETAILS' && !d.classList.contains('l406-writing')) d.open = open; }); return; }
    // A slide inside a question summary zooms (study.js) without opening or closing the answer.
    if (e.target.closest('#content.l406-modern summary .study-slide img')) e.preventDefault();
  });
  let reopened = [];
  addEventListener('beforeprint', () => {
    reopened = [...document.querySelectorAll('#content.l406-modern details:not([open]):not(.note-section)')];
    reopened.forEach(d => { d.open = true; });
  });
  addEventListener('afterprint', () => { reopened.forEach(d => { d.open = false; }); reopened = []; });

  window.LingWorkspace = { key: KEY, isOn: () => on, views: [...WORKSPACE], decorate };
  switchControl();
  decorate();
})();
