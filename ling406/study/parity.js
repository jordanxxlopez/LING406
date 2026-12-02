// LING406 workspace parity with the LING285 and PSYC301 modern workspaces.
// Adds Q&A, Demonstrations & connections, Sounds & videos, Figures and the Writing exam, gives every study page the
// drop-down versions those studios have (Version, Wording, Figures, Collection, View, Study priority, Likelihood,
// Order), and orders and names the sidebar the LING285 way ("Your workspace · Module II", "Study this first · Midterm 2").
// Loaded after study.js. It wraps nav() and render() again and edits no app.js, study.js or data file.
(() => {
  'use strict';
  const MOD = /\/module1\//.test(location.pathname) ? 'm1' : /\/module3\//.test(location.pathname) ? 'm3' : /\/module4\//.test(location.pathname) ? 'm4' : 'm2';
  const P = (window.LING406_PARITY || {})[MOD], ST = window.LingStudy;
  if (!P || !ST || typeof render !== 'function' || typeof nav !== 'function') return;
  const DATA = ST.data, META = DATA.meta || {}, EXAM = META.exam || 'Exam';
  const MODNAME = { m1: 'Module I', m2: 'Module II', m3: 'Module III', m4: 'Module IV' }[MOD];
  const KEY = 'ling406-parity-' + MOD;
  const pref = { col: 'all', figs: true, answers: false, firstVer: 'notes', guideVer: 'original', askVer: 'original', reviewVer: 'original', reviewWord: 'original',
    qaVer: 'slide', qaWord: 'original', qaView: 'both', qaPrio: 'all', qaOrder: 'slides', cardsVer: 'original', conVer: 'original', conLike: 'all', conOrder: 'collection',
    hardVer: 'original', demoWord: 'original', figWord: 'original', writeView: 'set', writeOrder: 'source', writeSeed: 1, coreWord: 'original' };
  try { Object.assign(pref, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch {} };
  const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = s => E(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const sec = id => (typeof sections !== 'undefined' && sections.get(id)) || null;
  const colOf = id => sec(id)?.module || '';
  const COLS = P.collections || [];
  const colLabel = c => { const x = COLS.find(y => y.id === c); return x ? `${x.number ? x.number + ' · ' : ''}${x.title}` : c; };
  const nums = COLS.map(c => c.number).filter(Boolean);
  const RANGE = nums.length ? `${String(nums[0]).split('–')[0]}–${String(nums[nums.length - 1]).split('–').pop()}` : '';
  const FOCUS = `${EXAM} focus (predicted, with answers)`;
  const PLAIN = 'Plain wording (easier to read, with answers)';

  // ---------- shared pieces ----------
  const refLabel = id => { const s = sec(id); return s ? `${E(colLabel(s.module))} · p${E(s.page)}` : E(id); };
  const refLinks = refs => (refs || []).length ? `<p class="study-refs small muted">${refs.map(id => `<button type="button" class="linkish" data-study-open="${E(id)}">${refLabel(id)}</button>`).join(' · ')}</p>` : '';
  const slide = (id, cls = '') => { const s = sec(id); return s && s.image ? `<figure class="study-slide ${cls}"><img src="${E(s.image)}" alt="${E(s.title || 'Source slide')}" loading="lazy"><figcaption class="small muted">${refLabel(id)} · ${E(s.title || '')}</figcaption></figure>` : ''; };
  const answer = (a, open, label = 'Answer') => `<details class="study-answer"${open ? ' open' : ''}><summary>${label}</summary><p>${R(a)}</p></details>`;
  const tag = (t, cls = 'review') => t ? `<span class="study-tier ${cls}">${E(t)}</span>` : '';
  const PRIO = { first: ['Study first', 'review'], next: ['Study next', 'possible'], last: ['Study last', 'possible'] };
  const prioTag = p => PRIO[p] ? tag(PRIO[p][0], PRIO[p][1]) : '';
  const question = (q, a, refs, t) => `<div class="study-q">${t || ''}<p class="study-qtext"><strong>${R(q)}</strong></p>${pref.figs && refs && refs[0] ? slide(refs[0], 'study-qfig') : ''}${answer(a, pref.answers)}${refLinks(refs)}</div>`;
  const sel = (key, label, opts) => `<label class="study-ctl">${E(label)} <select data-parity="${key}">${opts.map(([v, t]) => `<option value="${E(v)}"${String(pref[key]) === String(v) ? ' selected' : ''}>${E(t)}</option>`).join('')}</select></label>`;
  const figSel = () => sel('figs', 'Figures', [['true', 'Show the figure with each question'], ['false', 'Hide figures']]);
  const ansSel = () => sel('answers', 'Answers', [['false', 'Hidden until opened'], ['true', 'All shown']]);
  const wordSel = key => sel(key, 'Wording', [['original', 'Original'], ['plain', PLAIN]]);
  const colSel = (label = 'Collection') => sel('col', label, [['all', 'All collections'], ...COLS.map(c => [c.id, colLabel(c.id)])]);
  const bar = (...parts) => `<div class="row study-tools study-controls">${parts.join('')}<button type="button" data-action="print">Print</button></div>`;
  const head = (eyebrow, title, lead) => `<span class="tag">${E(eyebrow)}</span><h1>${E(title)}</h1>${lead ? `<p>${R(lead)}</p>` : ''}`;
  const inCol = refs => pref.col === 'all' || (refs || []).some(r => colOf(r) === pref.col);
  const empty = what => `<p class="card muted">No ${E(what)} in this collection. Choose All collections to see the rest.</p>`;
  const fromLine = t => String(t || '').replace(/^review deck\s*/i, 'From review page ').replace(/^From review page p(\d)/, 'From review page $1');
  const flags = () => (META.flags || []).length ? `<details class="card study-flags"><summary>About these answers</summary><ul>${META.flags.map(f => `<li>${R(f)}</li>`).join('')}</ul></details>` : '';

  // ---------- Q&A ----------
  const QA_VER = [['priority', 'By priority · reorganized (most likely first)'], ['slide', 'Slide by slide · original'], ['v3', 'Version 3 · every slide in order + connections'], ['v4', 'Version 4 · Version 3 questions, in-depth answers'], ['v5', 'Version 5 · Version 4 questions, exam-style answers']];
  const qaField = () => pref.qaWord === 'plain' ? 'plain' : pref.qaVer === 'v4' ? 'deep' : pref.qaVer === 'v5' ? 'exam' : 'a';
  function qaView() {
    const f = qaField(), rank = { first: 0, next: 1, last: 2 };
    const byPrio = pref.qaVer === 'priority' || pref.qaOrder === 'priority';
    const view = pref.qaVer === 'v3' ? 'both' : pref.qaVer === 'slide' && pref.qaView === 'both' ? 'both' : pref.qaView;
    const keep = x => pref.qaPrio === 'all' || x.priority === pref.qaPrio;
    let total = 0;
    const blocks = COLS.filter(c => pref.col === 'all' || pref.col === c.id).map(c => {
      const d = P.qa[c.id] || { slides: [], together: [] };
      let sl = d.slides.filter(keep), tg = d.together.filter(keep);
      if (byPrio) { sl = [...sl].sort((a, b) => rank[a.priority] - rank[b.priority]); tg = [...tg].sort((a, b) => rank[a.priority] - rank[b.priority]); }
      total += (view !== 'together' ? sl.length : 0) + (view !== 'slides' ? tg.length : 0);
      if (!(view !== 'together' && sl.length) && !(view !== 'slides' && tg.length)) return '';
      const one = x => `<div class="study-q">${prioTag(x.priority)}<p class="study-qtext"><strong>${R(x.q)}</strong></p>${pref.figs ? slide((x.refs || [x.ref])[0], 'study-qfig') : ''}${answer(x[f], pref.answers)}${refLinks(x.refs || [x.ref])}</div>`;
      return `<section class="card study-topic"><h2>${E(colLabel(c.id))}</h2>${view !== 'together' && sl.length ? `<details class="study-qa-group" open><summary class="study-qa-sum"><strong>Slide by slide, in the order of the slides <span class="muted">${sl.length}</span></strong></summary>${sl.map(one).join('')}</details>` : ''}${view !== 'slides' && tg.length ? `<details class="study-qa-group" open><summary class="study-qa-sum"><strong>Putting it together: how the ideas relate <span class="muted">${tg.length}</span></strong></summary>${tg.map(one).join('')}</details>` : ''}</section>`;
    }).join('');
    return head('Q&A', 'Q&A', 'One question for every taught slide, in slide order, then questions that connect the slides. Say the answer out loud, then open it.') +
      bar(sel('qaVer', 'Version', QA_VER), wordSel('qaWord'), figSel(), sel('qaView', 'View', [['both', 'Slide by slide + putting it together'], ['slides', 'Slide by slide'], ['together', 'Putting it together']]), colSel(), sel('qaPrio', 'Study priority', [['all', 'All questions'], ['first', 'Study first'], ['next', 'Study next']]), sel('qaOrder', 'Order', [['slides', 'Source order'], ['priority', 'Study priority']]), `<button type="button" data-parity-open="1">Show all answers</button><button type="button" data-parity-open="0">Hide all answers</button>`) +
      `<p class="small muted">${total} questions. ${MOD === 'm4' ? 'Study first means the final review session asks about it. Study next means it is other must-know Module III material or a must-know page of a midterm review deck.' : 'Study first means the review deck asks about the slide. Study next means a Study this first question or an experiment uses it.'}</p>` + flags() + blocks;
  }

  // ---------- Demonstrations & connections ----------
  function demosView() {
    const list = (P.guideExtra?.demos || []).filter(d => inCol(d.refs));
    const clips = window.LING406_PRONOUNCE?.clips || {};
    return head('CONNECTIONS', 'Demonstrations & connections', 'One idea that ties slides from different decks together. Read the connection, then look at each slide it links.') + bar(wordSel('demoWord'), colSel()) +
      (list.length ? list.map(d => `<article class="card study-card"><h2>${R(d.title)}</h2><div class="study-block"><div class="study-notes"><p>${R(pref.demoWord === 'plain' ? d.plain : d.text)}</p>${(d.audio || []).filter(id => clips[id]).map(id => `<p><button type="button" class="pron-play pron-${clips[id].real ? 'real' : 'synth'}" data-pron="${E(id)}" aria-label="Play ${E(clips[id].label)}">▶</button> ${E(clips[id].label)}</p>`).join('')}${refLinks(d.refs)}</div><div class="study-side">${(d.refs || []).slice(0, 2).map(id => slide(id)).join('')}</div></div></article>`).join('') : empty('demonstrations'));
  }

  // ---------- Sounds & videos ----------
  function soundsView() {
    const pr = window.LING406_PRONOUNCE?.clips || {}, mine = Object.entries(pr).filter(([, c]) => (MOD === 'm4' ? (c.modules || []).length : (c.modules || []).includes(MOD)));
    const real = mine.filter(([, c]) => c.real), synth = mine.filter(([, c]) => !c.real);
    const row = ([id, c]) => `<li class="pron-row"><button type="button" class="pron-play pron-${c.real ? 'real' : 'synth'}" data-pron="${E(id)}" aria-label="Play ${E(c.label)}"><span aria-hidden="true">▶</span></button><div><strong>${E(c.label)}</strong> <span class="small muted">${E(c.real ? 'Human recording' : 'Synthesized or partly synthesized')}</span><p class="small">You hear ${E(c.heard)}</p></div></li>`;
    const audio = window.LING406_AUDIO?.clips || {};
    const listen = MOD === 'm2' ? Object.entries(audio) : [];
    const vids = (window.LingVisual?.clips || []).filter(v => (v.sections || []).some(id => sec(id)));
    return head('LISTEN AND WATCH', 'Sounds & videos', 'Play the sounds and watch the experiment videos for this module. Each one says whether it is a human recording or a synthesized voice.') +
      `<section class="card"><h2>Pronunciation <span class="muted small">${mine.length} clips · ${real.length} human recordings</span></h2><p class="small"><a href="../pronounce/how-the-sounds-were-made.html" data-pron-howto>How the sounds were made</a></p><ul class="pron-list">${[...real, ...synth].map(row).join('')}</ul></section>` +
      (listen.length ? `<section class="card"><h2>Listening examples <span class="muted small">${listen.length}</span></h2><ul class="pron-list">${listen.map(([id, c]) => `<li class="pron-row"><audio controls preload="none" src="${E(c.file)}"></audio><div><strong>${E(c.title)}</strong> <span class="small muted">${E(c.kind || '')}</span>${c.spokenText ? `<p class="small">${E(c.spokenText)}</p>` : ''}</div></li>`).join('')}</ul></section>` : '') +
      (vids.length ? `<section class="card"><h2>Experiment videos <span class="muted small">${vids.length}</span></h2><div class="study-video-grid">${vids.map(v => `<figure class="card"><video controls preload="none" poster="${E(v.poster)}" src="${E(v.file)}"></video><figcaption><strong>${E(v.title)}</strong><p class="small">${E(v.caption || '')}</p><p class="small muted">${E(v.kind || '')}</p>${refLinks((v.sections || []).filter(id => sec(id)))}</figcaption></figure>`).join('')}</div></section>` : '');
  }

  // ---------- Figures ----------
  function figuresView() {
    const list = P.figures.filter(f => pref.col === 'all' || f.col === pref.col);
    return head('FIGURES', 'Figures', 'The graphs, tables, diagrams and models this module teaches from. Say what is plotted, what the pattern is and what it means.') + bar(wordSel('figWord'), colSel()) +
      (list.length ? COLS.filter(c => list.some(f => f.col === c.id)).map(c => `<section class="card"><h2>${E(colLabel(c.id))} <span class="muted small">${list.filter(f => f.col === c.id).length}</span></h2>${list.filter(f => f.col === c.id).map(f => `<article class="study-card"><h3>${R(f.title)}</h3><div class="study-block"><div class="study-notes">${pref.figWord === 'plain' ? `<p>${R(f.plain)}</p>` : `<p>${R(f.what)}</p><p>${R(f.pattern)}</p><p>${R(f.means)}</p>`}${refLinks(f.refs)}</div><div class="study-side">${slide(f.refs[0])}</div></div></article>`).join('')}</section>`).join('') : empty('figures'));
  }

  // ---------- Writing exam ----------
  function writingPool() {
    const own = P.writing || [];
    const old = (typeof D !== 'undefined' && Array.isArray(D.written) ? D.written : []).map(w => ({ id: w.id, col: w.module, prompt: w.prompt, answer: (w.answer || []).join(' '), refs: [w.section], priority: 'first', legacy: true }));
    return [...old, ...own];
  }
  function seeded(list, seed) { const a = [...list]; let s = seed * 9301 + 49297; for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function writingView() {
    let pool = writingPool().filter(w => pref.col === 'all' || w.col === pref.col);
    if (pref.writeView === 'set') pool = seeded(pool, pref.writeSeed).slice(0, 25);
    if (pref.writeOrder === 'priority') { const r = { first: 0, next: 1, last: 2 }; pool.sort((a, b) => r[a.priority] - r[b.priority]); }
    else { const order = new Map(COLS.map((c, i) => [c.id, i])); pool.sort((a, b) => (order.get(a.col) ?? 99) - (order.get(b.col) ?? 99)); }
    const rated = (window.LingParityRatings = window.LingParityRatings || {});
    return head('WRITING', `Writing exam · ${EXAM} style`, `Write each answer in full sentences before you open the model answer. ${pref.writeView === 'set' ? 'This is a 25-prompt set drawn from every collection.' : 'Every writing prompt for this module.'}`) +
      bar(figSel(), sel('writeView', 'View', [['set', 'Exam-style set of 25'], ['all', 'All writing prompts']]), colSel('Collection'), sel('writeOrder', 'Order', [['source', 'Source order'], ['priority', 'Study priority']]), pref.writeView === 'set' ? `<button type="button" data-parity-newset>Create another 25-question set</button>` : '') +
      `<p class="small muted">${pool.length} prompts shown from ${writingPool().length} in this module.</p>` +
      pool.map((w, i) => `<article class="card study-write"><span class="tag">${E(colLabel(w.col))}</span> ${prioTag(w.priority)}<p class="study-qtext"><strong>${i + 1}. ${R(w.prompt)}</strong></p>${pref.figs && w.refs[0] ? slide(w.refs[0], 'study-qfig') : ''}${typeof noteBox === 'function' ? noteBox('write:' + w.id, 'Your answer') : ''}${answer(w.answer, false, 'Model answer')}<div class="row study-rate">${[['got', 'I can explain it'], ['partly', 'Partly clear'], ['missed', 'Review again']].map(([k, t]) => `<button type="button" class="tiny${(pref.rate || {})[w.id] === k ? ' active' : ''}" data-parity-rate="${E(w.id)}" data-v="${k}">${t}</button>`).join('')}</div>${refLinks(w.refs)}</article>`).join('');
  }

  const NEW = { 'study-qa': qaView, 'study-demos': demosView, 'study-sounds': soundsView, 'study-figures': figuresView, 'study-writing': writingView };

  // ---------- versions for the existing study pages (rebuilt here so each control changes the content) ----------
  const V = P.versions || {}, CV = P.contrastVersions || [], G = P.guideExtra || {};
  function cardsView() {
    const ver = pref.cardsVer;
    const list = (DATA.experiments || []).map((e, i) => ({ e, v: ver === 'v20' ? V.experiments?.[i]?.v20 : ver === 'plain' ? V.experiments?.[i]?.plain : e })).filter(x => inCol(x.e.refs));
    return head('EXPERIMENTS', 'Experiment cards', 'Every study in this module, tied to its researchers and year as the slides give them.') +
      bar(sel('cardsVer', 'Version', [['original', 'Original'], ['v20', 'Written like the Version 20 transcripts'], ['plain', PLAIN]]), colSel(), figSel()) +
      (list.length ? list.map(({ e, v }) => `<article class="card study-card"><h2>${R(e.who)} · ${R(e.title)}</h2><div class="study-block"><div class="study-notes">${[['What they asked', v.asked], ['What people did', v.did], ['What happened', v.found], ['What it means', v.means]].map(([h, t]) => `<h3 class="small">${h}</h3><p>${R(t)}</p>`).join('')}${refLinks(e.refs)}</div><div class="study-side">${pref.figs ? slide(e.refs && e.refs[0]) : ''}</div></div></article>`).join('') : empty('experiments'));
  }
  function contrastsView() {
    const rank = { first: 0, next: 1, last: 2 }, LIKE = { first: 'Know first', next: 'Know next', last: 'Know last' };
    let list = (DATA.contrasts || []).map((c, i) => ({ c, v: CV[i] || {}, i })).filter(x => inCol(x.c.refs) && (pref.conLike === 'all' || x.v.likelihood === pref.conLike));
    const order = new Map(COLS.map((c, i) => [c.id, i])), colIdx = x => order.get(colOf((x.c.refs || [])[0])) ?? 99;
    list.sort(pref.conOrder === 'likely' ? (a, b) => (rank[a.v.likelihood] ?? 3) - (rank[b.v.likelihood] ?? 3) : (a, b) => colIdx(a) - colIdx(b) || (rank[a.v.likelihood] ?? 3) - (rank[b.v.likelihood] ?? 3));
    const body = ({ c, v }) => {
      if (pref.conVer === 'original') return `<div class="study-sides" style="--n:${(c.sides || []).length}">${(c.sides || []).map(s => `<div class="study-sidecol"><h3>${R(s.name)}</h3><ul>${(s.points || []).map(p => `<li>${R(p)}</li>`).join('')}</ul></div>`).join('')}</div><p>${R(c.why)}</p>`;
      if (pref.conVer === 'labeled') return `<dl class="study-labeled">${[['Definition', 'definition'], ['How they differ', 'differ'], ['Example', 'example'], ['Watch out', 'watch']].map(([h, k]) => `<dt>${h}</dt><dd>${R(v.labeled?.[k])}</dd>`).join('')}</dl>`;
      return `<p>${R(v[pref.conVer])}</p>`;
    };
    return head('CONTRASTS', 'Side-by-side contrasts', 'Ideas this module sets against each other, lined up point by point.') +
      bar(sel('conVer', 'Version', [['v20', 'Written like the Version 20 transcripts · explained in sentences'], ['labeled', 'Labeled · definition, how they differ, example, watch out'], ['v21', 'Version 21 · clearer sentences, slide terms kept'], ['original', 'Original · short version'], ['plain', PLAIN]]), colSel('Lecture'), sel('conLike', 'Likelihood', [['all', 'All contrasts'], ['first', 'Know first (most likely)'], ['next', 'Know next'], ['last', 'Know last (least likely)']]), sel('conOrder', 'Order', [['collection', 'By collection, most likely first'], ['likely', 'Most likely first, all collections']]), figSel()) +
      (list.length ? list.map(x => `<article class="card study-contrast"><h2>${R(x.c.title)} ${tag(LIKE[x.v.likelihood], x.v.likelihood === 'first' ? 'review' : 'possible')}</h2>${body(x)}${pref.figs ? `<div class="study-figrow">${(x.c.refs || []).slice(0, 2).map(id => slide(id)).join('')}</div>` : ''}${refLinks(x.c.refs)}</article>`).join('') : empty('contrasts'));
  }
  function hardView() {
    const list = (DATA.hard || []).map((h, i) => ({ h, v: V.hard?.[i] || {} })).filter(x => inCol(x.h.refs));
    return head('HARD TOPICS', 'Hard topics, explained', 'The ideas most often learned backwards, each one set straight.') +
      bar(sel('hardVer', 'Version', [['short', 'Short and connected'], ['original', 'Original'], ['plain', PLAIN]]), colSel('Lecture'), figSel()) +
      (list.length ? list.map(({ h, v }) => `<article class="card study-hard"><h2>${R(h.title)}</h2><p class="study-trap"><span class="study-tier possible">Easy to get backwards</span> ${R(h.trap)}</p><div class="study-block"><div class="study-notes"><p>${R(pref.hardVer === 'original' ? h.text : v[pref.hardVer] || h.text)}</p>${refLinks(h.refs)}</div><div class="study-side">${pref.figs ? slide(h.refs && h.refs[0]) : ''}</div></div></article>`).join('') : empty('hard topics'));
  }
  function reviewView() {
    const rv = DATA.review || {}, plain = pref.reviewWord === 'plain';
    let items = (rv.items || []).map((it, i) => ({ it, p: G.review?.[i]?.plain }));
    if (pref.reviewVer === 'focus') items = items.filter(x => x.it.kind === 'Predicted');
    const focus = pref.reviewVer === 'focus' ? (G.focus || []).map(f => `<div class="card study-item"><p class="small muted">${E(fromLine(f.from))}</p>${question(f.q, f.a, f.refs, tag('Predicted', 'possible'))}</div>`).join('') : '';
    return head('REVIEW GUIDE', `${rv.title || EXAM + ' review guide'}`, rv.lead) +
      bar(wordSel('reviewWord'), figSel(), sel('reviewVer', 'Version', [['original', 'Original'], ['focus', FOCUS]]), ansSel()) + flags() + focus +
      items.map(({ it, p }) => `<div class="card study-item"><p class="small muted">${E(it.n ? 'Question ' + it.n : '')}${it.source ? ' · ' + E(it.source) : ''}</p>${question(plain && p ? p.q : it.q, plain && p ? p.a : it.a, it.refs, tag(it.kind, it.kind === 'Predicted' ? 'possible' : 'review'))}</div>`).join('');
  }
  function askView() {
    const v = pref.askVer, rv = DATA.review || {};
    const keep = refs => inCol(refs);
    const review = (rv.items || []).map((it, i) => ({ it, p: G.review?.[i]?.plain })).filter(x => keep(x.it.refs) && (v !== 'focus' || x.it.kind === 'Predicted'));
    const groups = (DATA.topics || []).map((t, ti) => ({ t, qs: (t.questions || []).map((q, qi) => ({ q, p: G.topicQuestions?.[ti]?.[qi] })).filter(x => keep(x.q.refs)) })).filter(g => g.qs.length && v !== 'focus');
    const pick = (o, p) => v === 'plain' && p ? p : o;
    return head('PRACTICE', 'What you can be asked', 'Every question from the review guide and every topic question in one place. Answer it out loud first, then open the answer.') +
      bar(figSel(), sel('askVer', 'Version', [['original', 'Original'], ['focus', FOCUS], ['plain', PLAIN]]), colSel(), ansSel()) +
      (v === 'focus' ? `<section class="card"><h2>${E(FOCUS)}</h2>${(G.focus || []).filter(f => keep(f.refs)).map(f => question(f.q, f.a, f.refs, tag('Predicted', 'possible'))).join('')}</section>` : '') +
      (review.length ? `<section class="card"><h2>${E(rv.title || 'Review guide')}</h2>${review.map(({ it, p }) => { const x = pick(it, p); return question(x.q, x.a, it.refs, tag(it.kind, it.kind === 'Predicted' ? 'possible' : 'review')); }).join('')}</section>` : '') +
      groups.map(({ t, qs }) => `<section class="card"><h2>${E(t.title)}</h2>${qs.map(({ q, p }) => { const x = pick(q, p); return question(x.q, x.a, q.refs, tag(q.tier, q.tier === 'Possible' ? 'possible' : 'review')); }).join('')}</section>`).join('');
  }
  function studyFirstVersioned(html) {
    // The four Study this first layouts LING285 offers for a module, all from the same blocks and questions.
    const v = pref.firstVer, label = `${EXAM} · Study this first (Collections ${RANGE}, `;
    const ctl = `<div class="row study-tools study-controls">${sel('firstVer', 'Version', [['notes', label + 'with a My notes box under each block)'], ['slides', label + 'notes with the slides beside them)'], ['qfig', label + 'questions with figures)'], ['questions', label + 'standalone questions, no figures needed)']])}</div>`;
    const box = document.createElement('div'); box.innerHTML = html;
    if (v === 'slides') box.querySelectorAll('.study-notes [data-note], .study-notes .note-box, .study-notes label:has(textarea)').forEach(n => n.remove());
    if (v === 'qfig' || v === 'questions') {
      box.querySelectorAll('.study-block').forEach(n => n.remove());
      if (v === 'questions') box.querySelectorAll('.study-qfig').forEach(n => n.remove());
    }
    const h1 = box.querySelector('h1'); if (h1) h1.insertAdjacentHTML('afterend', ctl);
    return box.innerHTML;
  }
  const OWN = { 'study-cards': cardsView, 'study-contrasts': contrastsView, 'study-hard': hardView, 'study-review': reviewView, 'study-ask': askView };

  // ---------- What to know by the end (the app's guide view) ----------
  function decorateGuide() {
    const c = document.querySelector('#content'); if (!c || c.querySelector('[data-parity-guide]')) return;
    const h = c.querySelector('h1');
    h && h.insertAdjacentHTML('afterend', `<div class="row study-tools study-controls" data-parity-guide>${figSel()}${sel('guideVer', 'Version', [['original', 'Original'], ['focus', FOCUS], ['plain', PLAIN]])}<button type="button" data-quiz="core">Practice this module</button></div>`);
    if (pref.guideVer === 'focus' && h) c.querySelector('[data-parity-guide]').insertAdjacentHTML('afterend', `<section class="card"><h2>${E(FOCUS)}</h2>${(G.focus || []).map(f => question(f.q, f.a, f.refs, tag('Predicted', 'possible'))).join('')}</section>`);
    const topics = [...c.querySelectorAll('details.guide')];
    (G.guide || []).forEach(g => {
      const el = topics[g.i]; if (!el) return;
      let qs = g.questions || []; if (pref.guideVer === 'focus') qs = qs.filter(q => q.focus);
      if (!qs.length) return;
      el.insertAdjacentHTML('beforeend', `<div class="study-guide-qs"><h3>What you can be asked</h3>${qs.map(q => question(q.q, pref.guideVer === 'plain' ? q.plain : q.a, q.refs, q.focus ? tag('Review focus') : '')).join('')}</div>`);
    });
  }
  // Must know: the Plain wording choice shows the Simpler notes (the plain-wording transcript version).
  function decorateCore() {
    const c = document.querySelector('#content'); if (!c || c.querySelector('[data-parity-core]')) return;
    const h = c.querySelector('h1');
    h && h.insertAdjacentHTML('afterend', `<div class="row study-tools study-controls" data-parity-core>${sel('coreWord', 'Wording', [['original', 'Original'], ['plain', 'Plain wording (the Simpler notes)']])}</div>`);
  }

  // ---------- sidebar in the LING285 order and names ----------
  const LABEL = {
    'study-first': `Study this first · ${EXAM}`, 'study-bytopic': `Notes by topic · Collections ${RANGE}`, guide: 'What to know by the end', 'study-ask': 'What you can be asked',
    'study-qa': 'Q&A', 'study-cards': 'Experiment cards', 'study-contrasts': 'Side-by-side contrasts', 'study-hard': 'Hard topics, explained', 'study-review': `${EXAM} review guide`,
    core: 'Must know · core review', 'study-demos': 'Demonstrations & connections', experiments: 'Experiments to know', 'study-sounds': 'Sounds & videos', videos: 'Experiment videos',
    combined: 'Combined notes', 'study-figures': 'Figures', test: 'Current practice test', 'study-writing': `Writing exam · ${EXAM} style`, quizzes: 'Lecture quizzes', missed: null, sources: 'Sources & coverage',
  };
  const ORDER = Object.keys(LABEL);
  const base = { nav, render };
  nav = function () {
    base.nav();
    const wn = document.querySelector('#workNav'); if (!wn || wn.dataset.parity === view) return;
    const btn = id => wn.querySelector(`button[data-go="${id}"]`);
    for (const id of Object.keys(NEW)) if (!btn(id)) wn.insertAdjacentHTML('beforeend', `<button data-go="${id}" data-study-nav>${E(LABEL[id])}</button>`);
    wn.querySelectorAll('.study-navhead').forEach(n => n.remove());
    wn.insertAdjacentHTML('afterbegin', `<div class="small muted study-navhead" data-study-nav>Your workspace · ${MODNAME}</div>`);
    for (const id of ORDER) { const b = btn(id); if (!b) continue; if (LABEL[id] && !/·\s*\d+$/.test(b.textContent)) b.textContent = LABEL[id]; wn.append(b); }
    wn.querySelectorAll('button[data-go]').forEach(b => b.classList.toggle('active', b.dataset.go === view));
    wn.dataset.parity = view;
  };
  render = function () {
    if (NEW[view] || OWN[view]) {
      document.body.classList.remove('reading-expanded');
      document.querySelector('#main').inert = false; document.querySelector('#sidebar').inert = false;
      const wn = document.querySelector('#workNav'); if (wn) delete wn.dataset.parity;
      nav(); typeof applyPreferences === 'function' && applyPreferences();
      document.querySelector('#content').innerHTML = (NEW[view] || OWN[view])();
      typeof syncVersionControls === 'function' && syncVersionControls();
      document.querySelectorAll('[data-note]').forEach(el => typeof sizeNote === 'function' && sizeNote(el));
      document.dispatchEvent(new CustomEvent('ling406:rendered', { detail: { view } }));
      return;
    }
    const wn = document.querySelector('#workNav'); if (wn) delete wn.dataset.parity;
    const out = base.render();
    if (view === 'study-first') { const c = document.querySelector('#content'); c.innerHTML = studyFirstVersioned(c.innerHTML); c.querySelectorAll('[data-note]').forEach(el => typeof sizeNote === 'function' && sizeNote(el)); }
    if (view === 'guide') decorateGuide();
    if (view === 'core') decorateCore();
    return out;
  };

  document.addEventListener('change', e => {
    const el = e.target.closest('[data-parity]'); if (!el) return;
    const k = el.dataset.parity; pref[k] = el.value === 'true' ? true : el.value === 'false' ? false : el.value; save();
    if (k === 'coreWord' && typeof changeTranscriptVersion === 'function') {
      if (el.value === 'plain') { pref.coreBefore = state.transcriptVersion; save(); changeTranscriptVersion(120); }
      else if (pref.coreBefore) changeTranscriptVersion(pref.coreBefore);
      return;
    }
    const y = scrollY; render(); scrollTo(0, y);
  });
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-parity-open]');
    if (o) { document.querySelectorAll('#content .study-answer').forEach(d => d.open = o.dataset.parityOpen === '1'); return; }
    if (e.target.closest('[data-parity-newset]')) { pref.writeSeed = (pref.writeSeed || 1) + 1; save(); render(); scrollTo(0, 0); return; }
    const r = e.target.closest('[data-parity-rate]');
    if (r) { pref.rate = pref.rate || {}; const id = r.dataset.parityRate; pref.rate[id] = pref.rate[id] === r.dataset.v ? undefined : r.dataset.v; save(); r.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('active', pref.rate[id] === b.dataset.v)); }
  });

  window.LingParity = { module: MOD, views: Object.keys(NEW), data: P, pref };
  const want = new URLSearchParams(location.search).get('view');
  if (NEW[want] || OWN[want]) { view = want; render(); } else if (['guide', 'core', 'study-first'].includes(view)) render(); else nav();
})();
