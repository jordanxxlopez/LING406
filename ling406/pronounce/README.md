# LING406 pronunciation clips

Every ▶ button in Modules I, II and III plays a clip listed in `authoring/items.py`. Green buttons play human recordings and amber buttons play a synthesized or partly synthesized voice. The student-facing explanation is `how-the-sounds-were-made.html`, and the full source list is `PROVENANCE.md`.

## Files
- `authoring/items.py` lists each item, what you hear, its source recordings or phonemes, and the regular expressions that place its button.
- `authoring/build.py` downloads the Wikimedia Commons recordings into a cache outside the repository, checks each SHA-1, trims and level-matches them, joins pairs, makes the one edit ([stɑp̚]) and synthesizes the rest with Kokoro-82M. It writes `clips/`, `manifest.json` and `../pronounce-data.js`.
- `authoring/verify.py` runs speech recognition on the word clips and measures the vowel formants, writing `authoring/verification.json`.
- `authoring/howto.py` writes `how-the-sounds-were-made.html` and `PROVENANCE.md`.
- `../pronounce.js` and `../pronounce.css` add the buttons and the Pronunciation panel. `../modern/authoring/wire.py` adds them to the three pages (bump `P` there when republishing).

## Adding a lecture
1. Find the sound symbols, transcriptions, minimal pairs and example words in the new slides and notes.
2. Add items to `authoring/items.py`. Prefer a Commons or Lingua Libre human recording; synthesize only when none exists, and say so in `heard`.
3. Run `build.py --cache <dir> --kokoro-dir <dir>`, then `verify.py`, then `howto.py`.
4. Run `node --test ling406/pronounce/tests/ ling406/modern/tests/ ling406/study/tests/`, then `python3 ling406/modern/authoring/wire.py` with `P` bumped.

## Rebuilding
The clips are built once and committed, so the site never needs the model. To rebuild you need FFmpeg, espeak-ng (Homebrew), a Python venv with kokoro-onnx, numpy, soundfile, praat-parselmouth and faster-whisper, and the Kokoro v1.0 weights (SHA-256 in `manifest.json`). upload.wikimedia.org rate-limits anonymous downloads to a few files per ten minutes, so the first build is slow.

## Known gaps
/ɛ/ has no clip, because the Commons file did not match its published fingerprint. The Dutch made-up words gettar, duunze, domaan and groop have no clip, because no defensible pronunciation exists. No one has checked the clips by ear yet.
