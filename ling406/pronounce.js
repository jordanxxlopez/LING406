/* LING406 pronunciation layer, shared by Modules I, II and III.
   Finds sound symbols, transcriptions, minimal pairs and example words in whatever the
   page is showing (notes, slide text, guides, study tools, practice questions) and puts a
   small play button after each one. A "Pronunciation" panel lists every clip for the
   module with its source, license and whether it is a human recording or synthesized.
   It never changes saved study state or the source text itself. */
(() => {
  'use strict';
  const data = window.LING406_PRONOUNCE;
  if (!data || !data.clips) return;
  const script = document.currentScript;
  const base = new URL('.', script ? script.src : location.href);      // ling406/
  const path = location.pathname;
  const module = /\/module1\//.test(path) ? 'm1' : /\/module3\//.test(path) ? 'm3' : /\/module4\//.test(path) ? 'm4' : 'm2';
  const moduleName = {m1: 'Module I', m2: 'Module II', m3: 'Module III', m4: 'Module IV'}[module];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const KIND = {
    'real': ['Human recording', 'real'],
    'real-joined': ['Human recordings, joined', 'real'],
    'real-edited': ['Human recording, edited', 'real'],
    'mixed': ['Human recording and synthesized voice', 'mixed'],
    'synth': ['Synthesized voice', 'synth'],
  };
  const kindOf = c => c.kind === 'site' ? [`Module II clip (${c.site_kind})`, c.real ? 'real' : 'synth'] : (KIND[c.kind] || [c.kind, 'synth']);

  const entries = Object.entries(data.clips).filter(([, c]) => module === 'm4' ? c.modules.length : c.modules.includes(module));
  // One combined pattern. Longer, more specific patterns first so pairs win over single symbols.
  const patterns = [];
  entries.forEach(([id, c]) => (c.match || []).forEach(src => patterns.push({id, src})));
  patterns.sort((a, b) => b.src.length - a.src.length);
  let combined = null;
  try {
    combined = new RegExp(patterns.map(p => `(${p.src.replace(/(?<!\\)\((?!\?)/g, '(?:')})`).join('|'), 'g');
  } catch (e) {
    console.warn('Pronunciation patterns could not be compiled', e);
  }

  const audio = document.createElement('audio');
  audio.preload = 'none';
  audio.hidden = true;
  audio.setAttribute('data-study-audio', 'pronunciation');
  audio.setAttribute('aria-hidden', 'true');
  let playing = null;

  function fileURL(c) { return new URL(c.file, base).href; }
  function setState(id, on) {
    document.querySelectorAll(`.pron-play[data-pron="${CSS.escape(id)}"]`).forEach(b => {
      b.classList.toggle('is-playing', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function stop() {
    audio.pause();
    try { audio.currentTime = 0; } catch {}
    if (playing) setState(playing, false);
    playing = null;
  }
  function play(id) {
    const c = data.clips[id];
    if (!c) return;
    if (playing === id && !audio.paused) { stop(); return; }
    stop();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    document.querySelectorAll('audio,video').forEach(m => { if (m !== audio) m.pause(); });
    if (!audio.isConnected) document.body.appendChild(audio);
    audio.src = fileURL(c);
    playing = id;
    setState(id, true);
    audio.play().catch(() => { setState(id, false); playing = null; });
  }
  audio.addEventListener('ended', () => { if (playing) setState(playing, false); playing = null; });
  audio.addEventListener('pause', () => { if (playing && audio.paused) { setState(playing, false); playing = null; } });
  // Another player starting (slide audio, read-aloud video) stops this one.
  document.addEventListener('play', e => { if (e.target !== audio && playing) stop(); }, true);

  function title(c) {
    const [k] = kindOf(c);
    return `Play ${c.label} · ${k}`;
  }
  function button(id, c) {
    const [, tone] = kindOf(c);
    return `<button type="button" class="pron-play pron-${tone}" data-pron="${esc(id)}" aria-pressed="false" aria-label="${esc(title(c))}" title="${esc(title(c))}"><span aria-hidden="true">▶</span></button>`;
  }

  const SKIP = 'script,style,textarea,input,select,option,button,a,label,svg,math,.katex,[contenteditable=""],[contenteditable="true"],.pron,.pron-panel,.pron-launch,.slide-audio-examples,.stimulus-card,noscript,title,head';
  function enhance(root) {
    if (!combined || !root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const v = node.nodeValue;
        if (!v || v.length < 2 || !/[\/\[“"'A-Za-z去]/.test(v)) return NodeFilter.FILTER_REJECT;
        const el = node.parentElement;
        if (!el || el.closest(SKIP)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
    nodes.forEach(node => {
      const text = node.nodeValue;
      combined.lastIndex = 0;
      let m, last = 0, out = '', hit = false;
      while ((m = combined.exec(text))) {
        if (!m[0]) { combined.lastIndex++; continue; }
        const gi = m.slice(1).findIndex(g => g !== undefined);
        const id = patterns[gi]?.id;
        const c = id && data.clips[id];
        if (!c) continue;
        out += esc(text.slice(last, m.index)) + `<span class="pron">${esc(m[0])}${button(id, c)}</span>`;
        last = m.index + m[0].length;
        hit = true;
      }
      if (!hit) return;
      out += esc(text.slice(last));
      const span = document.createElement('span');
      span.className = 'pron-wrap';
      span.innerHTML = out;
      node.replaceWith(span);
    });
  }

  let queued = new Set(), scheduled = false;
  function schedule(node) {
    if (node) queued.add(node);
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      const list = [...queued]; queued = new Set();
      list.forEach(n => { if (n.isConnected) enhance(n.nodeType === 3 ? n.parentElement : n); });
      // Stop only if the playing item's button is really gone after re-rendering.
      if (playing && !document.querySelector(`.pron-play[data-pron="${CSS.escape(playing)}"]`) && !panel?.open) stop();
    });
  }
  new MutationObserver(records => {
    for (const r of records) {
      if (r.type === 'characterData') { schedule(r.target); continue; }
      r.addedNodes.forEach(n => {
        if (n.nodeType === 1 && (n.matches?.('.pron-wrap,.pron,.pron-panel,audio') )) return;
        if (n.nodeType === 1 || n.nodeType === 3) schedule(n);
      });
    }
    if (playing) schedule(null);  // re-check after this frame's re-render
  }).observe(document.documentElement, {childList: true, subtree: true, characterData: true});

  document.addEventListener('click', e => {
    const b = e.target.closest?.('.pron-play');
    if (b) { e.preventDefault(); e.stopPropagation(); play(b.dataset.pron); return; }
    if (e.target.closest?.('[data-action="stopAudio"],[data-action="readAloud"]')) stop();
  }, true);
  window.addEventListener('pagehide', stop);

  // Keep the app's own Stop audio working for these clips too.
  const hook = () => {
    const la = window.LingAudio;
    if (la && !la.__pron) { const orig = la.stop; la.stop = (...a) => { stop(); return orig?.apply(la, a); }; la.__pron = true; }
    else if (!la) window.LingAudio = {render: () => '', stop, __pron: true};
  };
  hook();
  document.addEventListener('DOMContentLoaded', hook);

  // ---------- Pronunciation panel ----------
  let panel = null;
  function credits(c) {
    const parts = [];
    if (c.credits?.length) parts.push(c.credits.map(r => `<a href="${esc(r.page)}" target="_blank" rel="noopener">${esc(r.source)}</a> · ${esc(r.author || 'unnamed speaker')} · ${esc(r.license)}`).join('<br>'));
    if (c.kind === 'site') parts.push('This clip is reused from the Module II listening examples. ' + esc(c.site_note || ''));
    if (c.kind === 'synth' || c.kind === 'mixed') parts.push(`The synthesized parts use the Kokoro-82M neural voice (${esc((c.voices || ['af_heart']).join(', '))}), which reads the exact phonemes it was given. They are not a human recording.`);
    if (c.kind_note) parts.push(esc(c.kind_note));
    if (c.edit) parts.push(`The final release burst was cut out starting at ${c.edit.release_start_s} seconds, which removed ${c.edit.removed_ms} milliseconds. Nothing else was changed.`);
    return parts.join('<br>');
  }
  function row(id, c) {
    const [k, tone] = kindOf(c);
    return `<li class="pron-row" data-filter="${esc((c.label + ' ' + c.heard + ' ' + k).toLowerCase())}">${button(id, c)}<div><strong>${esc(c.label)}</strong> <span class="pron-badge pron-badge-${tone}">${esc(k)}</span><p>You hear: ${esc(c.heard)}</p><details><summary>Source and license</summary><p>${credits(c)}</p></details></div></li>`;
  }
  function openPanel() {
    if (!panel) {
      panel = document.createElement('dialog');
      panel.className = 'pron-panel';
      panel.setAttribute('aria-label', `${moduleName} pronunciation`);
      const real = entries.filter(([, c]) => kindOf(c)[1] === 'real').length;
      panel.innerHTML = `<div class="pron-head"><h2>${moduleName} pronunciation</h2><button type="button" class="pron-close" aria-label="Close pronunciation panel">✕</button></div><p>Press ▶ to hear each sound or word. The same buttons appear next to these items in the notes, slides and study tools. Green buttons play human recordings. Amber buttons play a synthesized or partly synthesized voice.</p><p class="pron-count">${entries.length} clips · ${real} human recordings · ${entries.length - real} synthesized or partly synthesized · <a href="${esc(new URL('pronounce/how-the-sounds-were-made.html', base).href)}" target="_blank" rel="noopener">How the sounds were made</a></p><input type="search" class="pron-search" placeholder="Find a sound or word" aria-label="Find a sound or word"><ul class="pron-list">${entries.map(([id, c]) => row(id, c)).join('')}</ul>`;
      document.body.appendChild(panel);
      panel.querySelector('.pron-close').addEventListener('click', () => panel.close());
      panel.addEventListener('close', stop);
      // Keys pressed in the panel must not page or close the slide reader underneath.
      panel.addEventListener('keydown', e => e.stopPropagation());
      panel.querySelector('.pron-search').addEventListener('input', e => {
        const q = e.target.value.trim().toLowerCase();
        panel.querySelectorAll('.pron-row').forEach(li => { li.hidden = q && !li.dataset.filter.includes(q); });
      });
    }
    panel.showModal();
  }
  function addLauncher() {
    if (document.querySelector('.pron-launch')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pron-launch';
    b.innerHTML = '<span aria-hidden="true">🔊</span> Pronunciation';
    b.setAttribute('aria-label', `Open the ${moduleName} pronunciation list`);
    b.addEventListener('click', openPanel);
    document.body.appendChild(b);
  }
  const start = () => { addLauncher(); enhance(document.body); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.LingPronounce = {play, stop, open: openPanel, enhance, module};
})();
