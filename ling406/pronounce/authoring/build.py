#!/usr/bin/env python3
"""Build the LING406 pronunciation clips from items.py.

Usage:
  python build.py --cache DIR [--kokoro-dir DIR] [--only id1,id2]

Real recordings are downloaded from Wikimedia Commons into --cache (outside the
repository), checked against the SHA-1 that Commons publishes, decoded with FFmpeg,
trimmed of leading and trailing silence and level-matched. Nothing else is changed,
except the one documented edit 'cut-final-release'. Synthesized parts use Kokoro-82M
v1.0 (af_heart voice) from explicit phonemes, or from plain text for whole sentences.
Outputs: ../clips/<id>.mp3, ../manifest.json, ../../pronounce-data.js
"""
import argparse, hashlib, json, os, subprocess, sys, time, urllib.parse
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent                      # ling406/pronounce
SITE = ROOT.parent                      # ling406
sys.path.insert(0, str(HERE))
from items import ITEMS

SR = 44100
UA = os.environ.get('LING406_UA', 'LING406-study-site-audio-builder/1.0 (educational, non-commercial)')
GAP = 0.55          # silence between joined tokens, seconds
EDGE = 0.12         # silence at both ends
TARGET_RMS_DB = -20.0
VOICE = 'af_heart'
SPEED = 0.92


def sh(*a, **k):
    return subprocess.run(a, check=True, capture_output=True, **k).stdout


def api(params):
    params = {**params, 'format': 'json', 'formatversion': '2'}
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for i in range(8):
        try:
            return json.loads(sh('curl', '-sS', '--max-time', '40', '-A', UA, url))
        except Exception:
            time.sleep(4 + 4 * i)
    raise SystemExit('Commons API failed')


def commons_meta(names):
    import re
    strip = lambda s: re.sub(r'<[^>]+>', '', s or '').strip()
    out = {}
    names = sorted(set(names))
    for i in range(0, len(names), 40):
        d = api({'action': 'query', 'titles': '|'.join('File:' + n for n in names[i:i + 40]), 'prop': 'imageinfo',
                 'iiprop': 'url|extmetadata|sha1|user|timestamp',
                 'iiextmetadatafilter': 'LicenseShortName|LicenseUrl|Artist|ImageDescription'})
        norm = {n['to']: n['from'] for n in d['query'].get('normalized', [])}
        for p in d['query']['pages']:
            title = p['title']
            name = norm.get(title, title)[5:]
            if 'imageinfo' not in p:
                raise SystemExit(f'Missing on Commons: {name}')
            ii = p['imageinfo'][0]
            em = ii.get('extmetadata', {})
            g = lambda k: strip(em.get(k, {}).get('value'))
            artist = g('Artist')
            if not artist or 'No machine-readable' in artist:
                desc = g('ImageDescription')
                m = re.search(r'[Rr]ecorded by ([^.]+)', desc)
                artist = m.group(1).strip() if m else ii.get('user', '')
            if 'Karmosin' in artist or name == 'Voiceless bilabial plosive.ogg':
                artist = 'Peter Isotalo'   # the file pages say 'Recorded by [[user:karmosin|Peter Isotalo]]'
            artist = re.sub(r'^w:User:', '', artist)
            mm = re.match(r'Speaker: (\S+)', artist)
            if mm:
                artist = mm.group(1) + ' (Lingua Libre)'
            out[name] = dict(title=name, page=ii['descriptionurl'], file_url=ii['url'], sha1=ii['sha1'],
                             license=g('LicenseShortName'), license_url=g('LicenseUrl'), author=artist,
                             uploader=ii.get('user', ''), description=g('ImageDescription')[:300])
    return out


def fetch(meta, cache):
    path = cache / hashlib.sha1(meta['title'].encode()).hexdigest()[:16]
    path = path.with_suffix(Path(meta['title']).suffix.lower())
    for i in range(10):
        if path.exists() and hashlib.sha1(path.read_bytes()).hexdigest() == meta['sha1']:
            return path
        time.sleep(2 + 5 * i)  # upload.wikimedia.org rate-limits bursts
        sh('curl', '-sSL', '--max-time', '60', '-A', UA, '-o', str(path), meta['file_url'])
    raise SystemExit(f'SHA-1 mismatch for {meta["title"]}')


def decode(path):
    raw = sh('ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-')
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)


def envelope(x, win=0.01):
    n = int(SR * win)
    pad = len(x) // n * n
    return np.sqrt((x[:pad].reshape(-1, n) ** 2).mean(axis=1) + 1e-12)


def trim(x, floor_db=-42.0):
    env = 20 * np.log10(envelope(x))
    ref = env.max()
    on = np.where(env > ref + floor_db)[0]
    if not len(on):
        return x
    n = int(SR * 0.01)
    a = max(0, (on[0] - 3) * n)       # keep 30 ms before the first sound
    b = min(len(x), (on[-1] + 6) * n)  # keep 60 ms after the last sound
    return x[a:b]


def level(x):
    env = envelope(x)
    loud = env[env > env.max() * 0.1]
    rms = np.sqrt((loud ** 2).mean())
    y = x * (10 ** (TARGET_RMS_DB / 20) / rms)
    peak = np.abs(y).max()
    if peak > 0.89:
        y *= 0.89 / peak
    return y


def fade(x, ms=6):
    n = int(SR * ms / 1000)
    w = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
    x = x.copy()
    x[:n] *= w
    x[-n:] *= w[::-1]
    return x


def cut_final_release(x):
    """Remove the audible release burst of a word-final stop.

    The vowel ends at the last 10 ms frame within 15 dB of the peak. After that,
    the release is the last frame whose level jumps at least 8 dB above the
    quietest of the four frames before it (the closure). Everything from that
    frame on is cut, so the stop closes and never opens. A 6 ms fade follows."""
    env = 20 * np.log10(envelope(x))
    env -= env.max()
    v = int(np.where(env > -15)[0][-1])
    onsets = [f for f in range(v + 4, len(env)) if env[f] - env[f - 4:f].min() >= 8]
    if not onsets:
        raise SystemExit('No final release found for cut-final-release')
    f = onsets[-1]
    # step back to the start of that rise
    while f - 1 > v and env[f - 1] - env[f - 5:f - 1].min() >= 8:
        f -= 1
    keep = f * int(SR * 0.01)
    return x[:keep], dict(vowel_end_s=round((v + 1) * 0.01, 3), release_start_s=round(f * 0.01, 3),
                          removed_ms=int((len(x) - keep) / SR * 1000), kept_s=round(keep / SR, 3))


_kokoro = None


def kokoro(kdir):
    global _kokoro
    if _kokoro is None:
        from kokoro_onnx import Kokoro, EspeakConfig
        _kokoro = Kokoro(str(kdir / 'kokoro-v1.0.onnx'), str(kdir / 'voices-v1.0.bin'),
                         espeak_config=EspeakConfig(lib_path=os.environ.get('ESPEAK_LIB', '/opt/homebrew/lib/libespeak-ng.dylib'),
                                                    data_path=os.environ.get('ESPEAK_DATA', '/opt/homebrew/share/espeak-ng-data')))
    return _kokoro


def synth(part, kdir):
    k = kokoro(kdir)
    if part['synth']:
        ph = part['synth']
        missing = set(ph) - set(k.tokenizer.vocab) - {' '}
        if missing:
            raise SystemExit(f'Unsupported phonemes {missing} in {ph}')
        audio, sr = k.create(ph, voice=part.get('voice', VOICE), speed=SPEED, lang=part.get('lang', 'en-us'), is_phonemes=True)
    else:
        lang, voice = part.get('lang', 'en-us'), part.get('voice', VOICE)
        ph = k.tokenizer.phonemize(part['text'], lang)
        audio, sr = k.create(part['text'], voice=voice, speed=SPEED, lang=lang)
    tmp = np.asarray(audio, dtype='<f4').tobytes()
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-ar', str(SR),
                          '-f', 'f32le', '-'], input=tmp, check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64), ph


def tool_versions():
    import importlib.metadata as md, platform
    out = {'python': platform.python_version()}
    for k in ('kokoro-onnx', 'onnxruntime', 'numpy', 'phonemizer-fork', 'phonemizer'):
        try: out[k] = md.version(k)
        except Exception: pass
    try: out['espeak-ng'] = sh('espeak-ng', '--version').decode().split()[3]
    except Exception: pass
    try: out['ffmpeg'] = sh('ffmpeg', '-version').decode().split()[2]
    except Exception: pass
    return out


def sha256(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cache', type=Path, required=True)
    ap.add_argument('--kokoro-dir', type=Path)
    ap.add_argument('--only')
    ap.add_argument('--cached-only', action='store_true', help='skip items whose recordings are not downloaded yet (no network)')
    a = ap.parse_args()
    a.cache.mkdir(parents=True, exist_ok=True)
    only = set(a.only.split(',')) if a.only else None

    names = [p['commons'] for it in ITEMS for p in it.get('parts', []) if p.get('commons')]
    meta_path = HERE / 'commons-sources.json'
    meta = json.loads(meta_path.read_text()) if meta_path.exists() else {}
    need = [n for n in names if n not in meta]
    if need and not a.cached_only:
        meta.update(commons_meta(need))
        meta_path.write_text(json.dumps(dict(sorted(meta.items())), indent=1, ensure_ascii=False) + '\n')

    site_audio = json.loads((SITE / 'audio' / 'manifest.json').read_text())['clips']
    old = {}
    mpath = ROOT / 'manifest.json'
    if mpath.exists():
        old = {c['id']: c for c in json.loads(mpath.read_text())['clips']}
    clips = []
    ids = [it['id'] for it in ITEMS]
    assert len(ids) == len(set(ids)), 'duplicate ids'
    for it in ITEMS:
        if only and it['id'] not in only and it['id'] in old:
            clips.append(old[it['id']]); continue
        row = {k: v for k, v in it.items() if k not in ('parts',)}
        if it['kind'] == 'site':
            c = site_audio[it['site']]
            row.update(file='audio/' + c['file'].split('audio/', 1)[1] if 'audio/' in c['file'] else c['file'],
                       site_kind=c.get('kind'), site_note=c.get('note'), parts=[])
            row['real'] = c.get('kind') not in ('Synthesized reading', 'Printed-word reading')
            clips.append(row); print('site', it['id']); continue
        segs, parts = [], []
        if a.cached_only:
            def cached(n):
                m = meta.get(n)
                if not m: return False
                path = (a.cache / hashlib.sha1(n.encode()).hexdigest()[:16]).with_suffix(Path(n).suffix.lower())
                return path.exists() and hashlib.sha1(path.read_bytes()).hexdigest() == m['sha1']
            if not all(cached(p['commons']) for p in it['parts'] if p.get('commons')):
                print('skip (not downloaded yet)', it['id']); continue
        for p in it['parts']:
            if p.get('commons'):
                m = meta[p['commons']]
                x = trim(decode(fetch(m, a.cache)))
                info = dict(type='human recording', heard=p['heard'], source=m['title'], page=m['page'],
                            author=m['author'], license=m['license'], license_url=m['license_url'], sha1=m['sha1'])
                if it.get('edit') == 'cut-final-release':
                    x, cut = cut_final_release(x)
                    info['edit'] = dict(name='cut-final-release', **cut)
            else:
                x, ph = synth(p, a.kokoro_dir)
                x = trim(x)
                info = dict(type='synthesized', engine='Kokoro-82M v1.0 via kokoro-onnx', voice=p.get('voice', VOICE), lang=p.get('lang', 'en-us'), speed=SPEED,
                            phonemes=ph, input='phonemes' if p['synth'] else 'text', text=p.get('text'))
            segs.append(fade(level(x)))
            parts.append(info)
        gap = np.zeros(int(SR * GAP))
        sig = [np.zeros(int(SR * EDGE))]
        for i, s in enumerate(segs):
            if i: sig.append(gap)
            sig.append(s)
        sig.append(np.zeros(int(SR * EDGE)))
        y = np.concatenate(sig)
        out = ROOT / 'clips' / f"{it['id']}.mp3"
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                        '-codec:a', 'libmp3lame', '-b:a', '96k', str(out)],
                       input=y.astype('<f4').tobytes(), check=True)
        types = {p['type'] for p in parts}
        kind = it['kind']
        if types == {'synthesized'}:
            kind = 'synth'
        elif len(types) == 2:
            kind = 'mixed'
        row.update(kind=kind, file=f"pronounce/clips/{it['id']}.mp3", parts=parts,
                   duration_s=round(len(y) / SR, 2), sha256=sha256(out), real=kind in ('real', 'real-joined', 'real-edited'))
        clips.append(row)
        print(kind.ljust(11), it['id'], row['duration_s'], 's')
    man = dict(version=1, built=time.strftime('%Y-%m-%d'), sample_rate=SR, target_rms_db=TARGET_RMS_DB,
               synthesis=dict(engine='kokoro-onnx', model='Kokoro-82M v1.0', voice=VOICE, speed=SPEED,
                              model_sha256='7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5',
                              voices_sha256='bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d',
                              model_license='Apache-2.0', tool_versions=tool_versions()),
               clips=clips)
    mpath.write_text(json.dumps(man, indent=1, ensure_ascii=False) + '\n')
    js = {c['id']: {k: c.get(k) for k in ('label', 'heard', 'kind', 'file', 'modules', 'match', 'real', 'kind_note', 'site_kind')}
          for c in clips}
    for c in clips:
        js[c['id']]['site_note'] = c.get('site_note')
        js[c['id']]['credits'] = [dict(source=p['source'], page=p['page'], author=p['author'], license=p['license'])
                                  for p in c['parts'] if p['type'] == 'human recording']
        js[c['id']]['edit'] = next((p['edit'] for p in c['parts'] if p.get('edit')), None)
        js[c['id']]['voices'] = sorted({p['voice'] for p in c['parts'] if p['type'] == 'synthesized'}) or None
    (SITE / 'pronounce-data.js').write_text(
        '/* Generated by pronounce/authoring/build.py. Pronunciation clips for every LING406 module. */\n'
        'window.LING406_PRONOUNCE=' + json.dumps(dict(version=1, clips=js), ensure_ascii=False) + ';\n')
    print(len(clips), 'clips')


if __name__ == '__main__':
    main()
