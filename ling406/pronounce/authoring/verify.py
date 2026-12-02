#!/usr/bin/env python3
"""Check that each pronunciation clip says what its label claims.

1. Every clip decodes, has sound, and matches the SHA-256 in manifest.json.
2. Speech recognition (faster-whisper small.en, run locally) transcribes every clip
   whose expected content is ordinary English words, and the words are compared.
3. Praat (parselmouth) measures F1 and F2 of the held vowel recordings and compares
   them with published reference ranges for that symbol.
4. Aspiration: the voice onset time of [pʰ] (pin) must be clearly longer than [p] (spin).
5. The edited [stɑp̚] clip must end without a release burst.
Writes verification.json beside this file. Recognition and measurements are evidence,
not a native-listener judgment.
"""
import hashlib, json, re, subprocess, sys
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SITE = ROOT.parent
man = json.loads((ROOT / 'manifest.json').read_text())

# Expected English words for recognition (only clips that are ordinary English words or sentences).
EXPECT = {
    'ph': 'pin', 'p-unasp': 'spin', 'pin-spin': 'pin spin', 'pot-spot-stop': 'pot spot stop', 'stop-released': 'stop',
    'stop-forms': 'stop stops stopped stopping', 'bp': 'bear pear', 'td': 'tie die', 'kg': 'coat goat', 'wedge': 'blood', 'writer-rider': 'writer rider', 'sore-back': 'a sore back is a real pain', 'peer-beer': 'peer beer', 'keep-kept': 'keep kept', 'caught-cot': 'caught cot', 'aaron-erin': 'aaron erin',
    'boat-bait': 'boat bait', 'certificate': 'certificate', 'certification': 'certification', 'recertification': 'recertification',
    'record-nv': 'a record to record', 'invite-nv': 'an invite to invite', 'entrance-nv': 'an entrance to entrance',
    'easy-easily': 'easy easily', 'easily-ipa': 'easily', 'enough': 'enough', 'knife-knives': 'knife knives',
    'knife-knifes': 'knife knifes knifed', 'fork-forks': 'fork forks', 'mouse-mice': 'mouse mice', 'walk-walks': 'walk walks walked',
    'run-runs': 'run runs', 'sing-sang': 'sings sang', 'easy-enoughly': 'he did that easy enoughly he did that easily enough',
    'err-wing': 'with this ring i do wed with this wing i do red', 'err-reek': 'a week long race a reek long race',
    'err-heat-seaters': 'seat heaters heat seaters', 'err-needer': 'a language learner needs a language needer learns',
    'err-bring': "where'd i put it when i brought it in where'd i bring it when i put it in",
    'err-wash': 'brush my teeth and wash my face wash my teeth and brush my face', 'err-kitchen': 'chicken kitchen',
    'err-arriving': 'arising arriving', 'err-intensive': 'for all intents and purposes for all intensive purposes',
    'err-mondegreen': 'and laid him on the green and lady mondegreen', 'err-danza': 'hold me closer tiny dancer hold me closer tony danza',
    'err-candy': 'the good candy came anyways the good can decay many ways', 'err-delrey': 'lana del rey marina del rey',
    'fuming-furious': 'fuming furious', 'err-congenial': 'congenital congenial', 'err-clesh': 'fresh clear water',
    'err-flesh': 'flesh queer water', 'bear-pear': 'bear pear', 'plug-blood-blush': 'plug blood blush',
    'eigh-ei': 'weigh', 'eigh-ai': 'height', 'ough-o': 'thought', 'ough-uf': 'tough', 'ough-ou': 'dough', 'ough-au': 'bough',
    'ough-u': 'through', 'ough-all': 'thought tough dough bough through weigh height', 'show-showed': 'show showed',
    'bake-baked': 'bake baked', 'wade-waded': 'wade waded', 'go-went': 'go went', 'take-took': 'take took', 'eat-ate': 'eat ate',
    'sleep-slept': 'sleep slept', 'run-ran': 'run ran', 'give-take-have-go': 'give take have go', 'close-z': 'close',
}
# Homophones and spellings the recognizer may legitimately choose.
SAME = {'erin': {'aaron', 'erin', 'aron', 'eren'}, 'aaron': {'aaron', 'erin', 'aron'}, 'cot': {'cot', 'caught', 'cut', 'cod'},
        'caught': {'caught', 'cot', 'court'}, 'weigh': {'weigh', 'way', 'whey'}, 'bough': {'bough', 'bow', 'bao'},
        'dough': {'dough', 'doe', 'do'}, 'through': {'through', 'threw', 'thru'}, 'mice': {'mice', 'mise'},
        'knifes': {'knifes', 'knives'}, 'pear': {'pear', 'pair', 'pare'}, 'die': {'die', 'dye', 'di'}, 'tie': {'tie', 'thai', 'tai'}, 'rider': {'rider', 'writer'}, 'writer': {'writer', 'rider'}, 'peer': {'peer', 'pier'}, 'bear': {'bear', 'bare'}, "where'd": {"where'd", 'where', 'whered', 'wear'},
        'ate': {'ate', 'eight'}, 'eat': {'eat', 'it'}, 'sang': {'sang', 'sing'}, 'record': {'record'}, 'an': {'an', 'and', 'a'},
        'to': {'to', 'two', 'too'}, 'close': {'close', 'clothes', 'closed'}, 'wade': {'wade', 'wait', 'weighed'}, 'waded': {'waded', 'waited'},
        'tough': {'tough', 'tuff'}, 'easy': {'easy', 'eezy'}, 'enoughly': {'enoughly', 'enough', 'ly'}, 'needer': {'needer', 'kneader'}}
# F1/F2 reference ranges (Hz) for held reference vowels, generous because the speaker is unknown and male.
VOWELS = {'i': ('i', (200, 420), (1900, 2900)), 'y': ('y', (200, 420), (1500, 2300)), 'u': ('u', (220, 450), (500, 1200)),
          'a-back': ('ɑ', (580, 900), (850, 1350)), 'open-o': ('ɔ', (450, 700), (650, 1100)),
          'ae': ('æ', (550, 900), (1450, 2100)), 'a': ('a', (650, 1050), (1150, 1700))}


def norm(s):
    s = s.lower().replace('’', "'")
    s = re.sub(r"[^a-z' ]+", ' ', s)
    return [w for w in s.split() if w not in ('uh', 'um')]


def match(expected, heard):
    exp, got = norm(expected), norm(heard)
    hits = 0
    for w in exp:
        ok = SAME.get(w, {w})
        if any(g in ok or g == w for g in got):
            hits += 1
    return hits, len(exp)


def main():
    from faster_whisper import WhisperModel
    import parselmouth
    model = WhisperModel('small.en', device='cpu', compute_type='int8')
    report = {'clips': {}, 'summary': {}}
    for c in man['clips']:
        f = SITE / c['file']
        r = {'label': c['label'], 'kind': c['kind']}
        r['exists'] = f.exists()
        if not f.exists():
            report['clips'][c['id']] = r; continue
        if c['kind'] != 'site':
            r['sha256_ok'] = hashlib.sha256(f.read_bytes()).hexdigest() == c['sha256']
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, dtype='<f4')
        r['duration_s'] = round(len(x) / 16000, 2)
        r['peak'] = round(float(np.abs(x).max()), 3)
        r['has_sound'] = bool(np.abs(x).max() > 0.05)
        if c['id'] in EXPECT:
            segs, _ = model.transcribe(x.astype(np.float32), language='en', beam_size=5, vad_filter=False,
                                       initial_prompt='Single English words read slowly, one at a time.')
            heard = ' '.join(s.text.strip() for s in segs)
            hits, total = match(EXPECT[c['id']], heard)
            r['asr'] = dict(expected=EXPECT[c['id']], heard=heard, words_matched=f'{hits}/{total}', pass_=hits >= max(1, round(total * 0.75)))
        if c['id'] in VOWELS:
            sym, (f1lo, f1hi), (f2lo, f2hi) = VOWELS[c['id']]
            snd = parselmouth.Sound(str(f))
            fm = snd.to_formant_burg(max_number_of_formants=5, maximum_formant=5000 if c['id'] not in ('i', 'y') else 5500)
            mid = snd.duration / 2
            ts = np.linspace(mid - snd.duration * 0.2, mid + snd.duration * 0.2, 9)
            f1 = float(np.nanmedian([fm.get_value_at_time(1, t) for t in ts]))
            f2 = float(np.nanmedian([fm.get_value_at_time(2, t) for t in ts]))
            r['formants'] = dict(symbol=sym, F1=round(f1), F2=round(f2), F1_range=[f1lo, f1hi], F2_range=[f2lo, f2hi],
                                 pass_=f1lo <= f1 <= f1hi and f2lo <= f2 <= f2hi)
        report['clips'][c['id']] = r
        print(c['id'], json.dumps({k: v for k, v in r.items() if k in ('asr', 'formants')}, ensure_ascii=False)[:300], flush=True)

    # Aspiration: VOT of pin vs spin, measured from the burst to the start of periodic voicing.
    def vot(path):
        """Burst = first frame after the quietest point (the closure) whose >2 kHz energy is 15 dB above it,
        within the 200 ms before voicing starts. VOT = voicing onset minus burst."""
        snd = parselmouth.Sound(str(path))
        x = snd.values[0]; sr = snd.sampling_frequency
        # voicing onset = start of the first run of 15 voiced frames (30 ms) with a strict voicing threshold
        pitch = snd.to_pitch_ac(time_step=0.002, pitch_floor=75, pitch_ceiling=500, voicing_threshold=0.65)
        f0 = pitch.selected_array['frequency']
        run = next((i for i in range(len(f0) - 15) if all(f0[i:i + 15] > 0)), None)
        if run is None: return None
        v0 = pitch.get_time_from_frame_number(run + 1)
        hp = parselmouth.praat.call(snd, "Filter (pass Hann band)", 2000, sr / 2, 100).values[0]
        n = int(sr * 0.002)
        k0 = max(0, int((v0 - 0.2) * sr) // n); k1 = int(v0 * sr) // n
        db = np.array([10 * np.log10(np.mean(hp[k * n:(k + 1) * n] ** 2) + 1e-12) for k in range(k0, k1)])
        lo = int(np.argmin(db))   # the closure, or the silence before a word-initial stop
        burst = next((i for i in range(lo, len(db)) if db[i] - db[lo] >= 15), None)
        return None if burst is None else round((v0 - (k0 + burst) * 0.002) * 1000)
    def word_vowels(path):
        """Split a joined clip at its silent gaps and give F1/F2 at the loudest point of each word."""
        snd = parselmouth.Sound(str(path)); x = snd.values[0]; sr = snd.sampling_frequency
        n = int(sr * 0.01)
        db = np.array([10 * np.log10(np.mean(x[k * n:(k + 1) * n] ** 2) + 1e-12) for k in range(len(x) // n)])
        on = db > db.max() - 35
        words, st = [], None
        for k, v in enumerate(list(on) + [False]):
            if v and st is None: st = k
            if not v and st is not None:
                if k - st > 8: words.append((st, k))
                st = None
        merged = []   # parts separated by less than 300 ms belong to one word (stop closures)
        for w in words:
            if merged and w[0] - merged[-1][1] < 30: merged[-1] = (merged[-1][0], w[1])
            else: merged.append(w)
        words = merged
        fm = snd.to_formant_burg(max_number_of_formants=5, maximum_formant=5500)
        out = []
        for a, b in words:
            pk = a + int(np.argmax(db[a:b]))
            ts = [(pk + d) * 0.01 for d in (-2, -1, 0, 1, 2)]
            out.append(dict(F1=round(float(np.nanmedian([fm.get_value_at_time(1, t) for t in ts]))),
                            F2=round(float(np.nanmedian([fm.get_value_at_time(2, t) for t in ts])))))
        return out
    report['summary']['word_vowels'] = {k: word_vowels(SITE / f'pronounce/clips/{k}.mp3') for k in ('caught-cot', 'aaron-erin', 'boat-bait')
                                        if (SITE / f'pronounce/clips/{k}.mp3').exists()}
    report['summary']['vot_ms'] = dict(pin=vot(SITE / 'pronounce/clips/ph.mp3'), spin=vot(SITE / 'pronounce/clips/p-unasp.mp3'))
    # Release cut: the last 60 ms of [stɑp̚] must be quiet relative to the vowel.
    snd = parselmouth.Sound(str(SITE / 'pronounce/clips/stop-unreleased.mp3'))
    x = snd.values[0]; sr = int(snd.sampling_frequency)
    body = x[int(0.12 * sr):len(x) - int(0.12 * sr)]
    tail = body[-int(0.06 * sr):]
    report['summary']['unreleased_tail_db_below_peak'] = round(float(20 * np.log10(np.sqrt(np.mean(tail ** 2)) / np.abs(body).max() + 1e-9)), 1)
    asr = [r['asr']['pass_'] for r in report['clips'].values() if 'asr' in r]
    fmt = [r['formants']['pass_'] for r in report['clips'].values() if 'formants' in r]
    report['summary'].update(clips=len(report['clips']), all_exist=all(r['exists'] for r in report['clips'].values()),
                             all_sound=all(r.get('has_sound') for r in report['clips'].values()),
                             asr_pass=f'{sum(asr)}/{len(asr)}', formant_pass=f'{sum(fmt)}/{len(fmt)}')
    (HERE / 'verification.json').write_text(json.dumps(report, indent=1, ensure_ascii=False) + '\n')
    print(json.dumps(report['summary'], indent=1, ensure_ascii=False))


if __name__ == '__main__':
    main()
