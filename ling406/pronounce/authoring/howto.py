#!/usr/bin/env python3
"""Write pronounce/how-the-sounds-were-made.html and pronounce/PROVENANCE.md from manifest.json."""
import html, json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
man = json.loads((ROOT / 'manifest.json').read_text())
clips = man['clips']
MOD = {'m1': 'I', 'm2': 'II', 'm3': 'III'}
KIND = {'real': 'Human recording', 'real-joined': 'Human recordings, joined', 'real-edited': 'Human recording, edited',
        'mixed': 'Human recording and synthesized voice', 'synth': 'Synthesized voice'}
e = html.escape


def kind(c):
    if c['kind'] == 'site':
        return f"Module II clip ({c.get('site_kind')})"
    return KIND[c['kind']]


def is_real(c):
    return c.get('real') is True


def sources(c):
    if c['kind'] == 'site':
        return 'Listed with the Module II listening examples (audio/manifest.json)'
    out = []
    for p in c['parts']:
        if p['type'] == 'human recording':
            out.append(f"{p['source']} by {p['author'] or 'unnamed speaker'} ({p['license']})")
        else:
            out.append(f"Kokoro-82M synthesis of [{p['phonemes']}]")
    return '; '.join(out)


def sources_html(c):
    if c['kind'] == 'site':
        return 'Listed with the Module II listening examples'
    out = []
    for p in c['parts']:
        if p['type'] == 'human recording':
            out.append(f"<a href=\"{e(p['page'])}\">{e(p['source'])}</a><br><span class=\"muted\">{e(p['author'] or 'unnamed speaker')} · {e(p['license'])}</span>")
        else:
            out.append(f"Kokoro-82M synthesis of <code>{e(p['phonemes'])}</code>")
    return '<br>'.join(out)


n = len(clips)
real = sum(is_real(c) for c in clips)
counts = {k: sum(c['kind'] == k for c in clips) for k in ['real', 'real-joined', 'real-edited', 'mixed', 'synth', 'site']}
per_mod = {m: sum(m in c['modules'] for c in clips) for m in MOD}
licenses = sorted({p['license'] for c in clips for p in c['parts'] if p['type'] == 'human recording'})

rows = '\n'.join(
    f"<tr class=\"{'real' if is_real(c) else 'synth'}\"><td><strong>{e(c['label'])}</strong></td><td>{', '.join(MOD[m] for m in c['modules'])}</td>"
    f"<td>{e(kind(c))}</td><td>{e(c['heard'])}</td><td>{sources_html(c)}</td></tr>" for c in clips)

page = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>How the sounds were made · LING406 Study Studio</title>
<link rel="stylesheet" href="../style.css?v=ling406-transcripts-v3">
<style>main{{max-width:1100px;margin:0 auto;padding:32px 22px}}table{{border-collapse:collapse;width:100%;font-size:14px;line-height:1.5}}th,td{{border-bottom:1px solid var(--border);padding:8px 10px;text-align:left;vertical-align:top}}th{{position:sticky;top:0;background:var(--panel)}}tr.real td:first-child{{border-left:4px solid #2f7d4f}}tr.synth td:first-child{{border-left:4px solid #b26a00}}code{{font-size:13px}}.box{{border:1px solid var(--border);background:var(--panel);border-radius:16px;padding:20px 24px;margin:18px 0}}</style>
</head><body><main>
<p><a href="../module1/">Module I</a> · <a href="../">Module II</a> · <a href="../module3/">Module III</a></p>
<h1>How the sounds were made</h1>
<p>Every ▶ button next to a sound symbol, transcription, minimal pair or example word plays one of the {n} clips listed below. {real} of them are human recordings. The other {n - real} are fully or partly synthesized. A green button means a human recording. An amber button means some or all of what you hear is a synthesized voice.</p>
<p>Module I has {per_mod['m1']} clips, Module II has {per_mod['m2']} clips and Module III has {per_mod['m3']} clips. Some clips, like /p/ and /b/, appear in more than one module.</p>

<div class="box"><h2>Human recordings</h2>
<p><strong>The consonant symbols are real recordings from the IPA sound library on Wikimedia Commons.</strong> Peter Isotalo recorded most of them, and Erutuon recorded the English [ɹ]. Most consonants are said before a vowel and then between two vowels. For example, the /p/ button plays [pa] and then [apa]. The /g/ recording has only [aɡa]. Each consonant is said next to a vowel because many consonants, especially stops, are hard to hear on their own.</p>
<p><strong>The vowel symbols are real recordings by Denelson83 from the same library.</strong> Each vowel is held on its own. These are reference vowels for the symbol, so an English speaker's vowel in a word can sound a little different.</p>
<p><strong>English words are real recordings of English speakers.</strong> Most come from the U.S. English pronunciation files on Wikimedia Commons, so they are American speakers. A few come from Lingua Libre, a project where volunteers record words, and those speakers do not state where they are from. French tu, Mandarin qù 去 and Polish Zbigniew are recorded by native speakers of those languages.</p>
<p><strong>Each recording was changed as little as possible.</strong> The file was downloaded and checked against the SHA-1 fingerprint (a code that changes if even one byte of the file changes) that Commons publishes. Silence at the start and end was trimmed, and the level was matched so the clips play at a similar loudness. Pitch, timing and the sounds themselves were not changed.</p>
<p><strong>Pairs and series play whole recordings one after another.</strong> For example, knife and knives plays the recording of knife, a short pause, and then the recording of knives. When the two words come from different speakers, the list below says so.</p>
<p><strong>One recording was edited on purpose.</strong> The [stɑp̚] button uses the same recording of stop as [stɑpʰ], with the final release burst cut out. The burst in that recording is soft and lasts about 40 milliseconds, so listen closely at the very end. Without it, the lips close for [p] and never open again, which is what the symbol [p̚] means.</p></div>

<div class="box"><h2>Synthesized voice</h2>
<p><strong>Some items have no human recording with an open license, so they use a synthesized voice.</strong> These are the made-up words (wug, stread, vonth), the speech errors (gish frotto, a language needer learns), the noun and verb stress pairs (REcord and reCORD), and the name Sbarro said as [spɑroʊ] and [zbɑroʊ].</p>
<p><strong>The voice is Kokoro-82M, a neural speech model that sounds close to a person.</strong> It runs on the computer that builds the site. English items use the American English voice af_heart. The French sentence uses the French voice ff_siwis, and the two Japanese words use the Japanese voice jf_alpha. Each made-up word and each narrow transcription (one that shows fine sound detail) was typed in as its exact phonemes (speech sounds), because the model guesses wrong from spelling alone. For example, it reads "close" as [kloʊs], so [kloʊz] was given as phonemes. Whole sentences were read from their text.</p>
<p><strong>A synthesized clip is never a recording of a real person, a real speech error or a real experiment.</strong> It is a clear example of how the form sounds, so you can hear the contrast the notes describe.</p></div>

<div class="box"><h2>Clips reused from Module II</h2>
<p><strong>Some Module II buttons reuse the listening examples that were already on the site.</strong> /ba/, /da/, /ga/ and /pa/ are Peter Ladefoged's recordings from the IPA chart of <em>A Course in Phonetics</em>, hosted at UC Berkeley. That chart is copyrighted and has no open license, so these clips are used for study and credited, not shared under a new license. /ma/, /na/ and /ŋa/ are cut from a Tagalog speaker's Lingua Libre recordings. The Hindi dental and retroflex [ta] come from a native Hindi speaker. Each keeps the label and source it already had in the Module II listening examples.</p></div>

<div class="box"><h2>What to keep in mind when you listen</h2>
<p><strong>Peter Isotalo, who recorded the consonant symbols, says he grew up in Stockholm and Moscow, so his consonants are not English consonants.</strong> In Swedish, [t] and [d] are usually dental, and [b], [d] and [ɡ] are voiced (the vocal folds vibrate) through the whole closure (the moment the airflow is blocked). English [t] and [d] are made at the ridge behind the teeth. English /b d g/ at the start of a word often have little voicing. So the minimal pairs (two words that differ in one sound) on the voicing slide play English words instead of these recordings. These are bear and pear, tie and die, and coat and goat. The [pʰ] button plays the English word pin and the [p] button plays spin, so you hear English aspiration inside a word.</p>
<p><strong>Dialect matters for some pairs.</strong> Whether caught and cot or Aaron and Erin sound the same depends on where the speaker grew up. So the recordings show one speaker's dialect, not the only correct way to say them.</p>
<p><strong>The Wikimedia Commons and Lingua Libre recordings have open licenses that allow reuse with credit.</strong> The licenses used here are {', '.join(licenses)}. The speaker or uploader and a link to each original file are in the table below and in the ▶ Pronunciation panel on every module.</p></div>

<h2>Every clip, its source and its license</h2>
<p>{counts['real']} single human recordings · {counts['real-joined']} joined human recordings · {counts['real-edited']} edited human recording · {counts['mixed']} human and synthesized · {counts['synth']} synthesized · {counts['site']} reused Module II clips</p>
<div style="overflow:auto"><table><thead><tr><th>Item</th><th>Module</th><th>Kind</th><th>What you hear</th><th>Source and license</th></tr></thead><tbody>
{rows}
</tbody></table></div>
<p class="small muted">The clips are built once on a Mac and committed, so the site never needs the model or the downloads. Built {man['built']} by pronounce/authoring/build.py from pronounce/authoring/items.py. Full hashes, edit points and phoneme strings are in pronounce/manifest.json.</p>
</main></body></html>
"""
(ROOT / 'how-the-sounds-were-made.html').write_text(page)

md = ['# LING406 pronunciation clips: provenance', '',
      f'{n} clips. {real} are human recordings, {n - real} are fully or partly synthesized. See how-the-sounds-were-made.html for the explanation.', '',
      '| Item | Module | Kind | Real or synthesized | Source and license |', '|---|---|---|---|---|']
for c in clips:
    md.append(f"| {c['label'].replace('|', '/')} | {', '.join(MOD[m] for m in c['modules'])} | {kind(c)} | {'real' if is_real(c) else 'synthesized' if c['kind'] == 'synth' else 'partly synthesized' if c['kind'] == 'mixed' else 'synthesized (Module II clip)'} | {sources(c).replace('|', '/')} |")
(ROOT / 'PROVENANCE.md').write_text('\n'.join(md) + '\n')
print('wrote howto and provenance', n, real)
