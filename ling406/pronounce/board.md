# Advisory board record: LING406 pronunciation audio (2026-12-01)

Goal set by Margaret (Chair): every module has working pronunciation audio that matches its symbol or word, real versus synthesized is always stated, each clip has a source and license, and the writing follows Jordan's style rules. Reviews were run by separate agents: Vera, Sage, Gideon, and Rook with Flint and Ada. Cato audits this record.

## Fixed

| Member | Issue | Resolution |
|---|---|---|
| Sage | Slide is about the name Sbarro, site played the word sparrow | Replaced with synthesized Sbarro as [spɑroʊ] and [zbɑroʊ]; [sbɑroʊ] relabelled as an attempt that sounds like [sp] |
| Vera | /g/ file holds only [aɡa]; /ŋ/ file holds [ŋa aŋa] | Captions corrected (checked against the waveforms) |
| Vera, Sage | /r/ matched "w/r/t"; ONE matched "PLoS ONE"; SAY, PLEASE, SORRY are ASL signs in Module III | /r/ limited to Module II with word guards; ONE guarded; SAY, PLEASE, SORRY removed |
| Sage | Swedish-raised speaker's stops used for English voicing pairs | /b/–/p/, /t/–/d/, /k/–/g/ now play bear–pear, tie–die, coat–goat; single-symbol buttons carry a note |
| Sage | Cardinal [ʌ] is not English /ʌ/ | Module II /ʌ/ plays the English word blood |
| Sage | VONTH and PHANGE had one reading | Two readings each |
| Vera, Sage | frumious item mislabelled as four blends | Two blends, two source words, then frumious itself |
| Vera | recertification caption contradicted the slide's stress marks | Caption made neutral; discrepancy reported to Jordan |
| Vera | Explainer errors: voices, Ladefoged source and license, why consonants are said with vowels, unsupported "less breathy" claim, "three US speakers" | All rewritten |
| Sage | /әf/ label silently changed to /ʌf/ | Slide's /әf/ restored |
| Sage | pin–spin and pot·spot·stop captions overclaimed | Captions say two speakers, citation form, and that the Praat window shows a different recording |
| Sage | Missing writer–rider and "A sore back is a real pain"; past-tense allomorphs unlabelled | Added; [d], [t], [ɪd] named |
| Gideon | Colons, semicolons, dashes, plus signs, unglossed terms, "Label: sentence" captions, wrong cause in the frish gotto and flesh queer water captions | Rewritten; speech-error captions checked against the notes |
| Rook | Playback cut off by re-renders; Escape and arrow keys in the panel reached the slide reader; tooltips could hint at quiz answers; long matches overflowed | Fixed and checked in the browser |
| Rook | Build unfinished while pages were wired | Build finished: 205 clips, manifest, credits, explainer, 18 of 18 tests |
| Flint | Build not reproducible, no maintenance steps | Tool versions in the manifest; README with add-a-lecture and rebuild steps |
| Flint | Song lyric in a label; word-swap slips teach no sound | Removed err-danza, err-needer, err-bring, err-wash |
| Evidence | "bought" recording not recognizable | Replaced by "thought" |
| Evidence | caught and cot measured the same (F1 880/866, F2 1218/1293) | Caption says this speaker has the merger |
| Evidence | Aaron and Erin measured different (F1 871 vs 584) | Caption says this speaker keeps them apart |

## Disagreements resolved with evidence

- Vera thought the recording of stop had no final release, so [stɑpʰ] and [stɑp̚] would sound the same. A spectral check shows a burst at 0.57 to 0.60 s (energy above 3 kHz rises about 19 dB). The edit removes it and the tail is 50.7 dB below the peak. Both buttons kept, and the caption says the release is soft. Sage's worry that the cut might land inside the aspiration was checked the same way.

## Not done, for Jordan to decide

Jordan was shown this list and approved the push on 2026-12-01 with every item below still open. Items 2, 3 and 4 still need Jordan's answer.

1. Rook and Flint wanted about 20 more synthesized speech-error and mishearing clips cut. They were kept because the task asked for every phonology example. Jordan decides.
2. No one has listened to the clips. Checks were speech recognition (63 of 67 word clips; three misses are near-repeat pairs confirmed word by word, one is the mondegreen), formants (7 of 7 vowels), voice onset time (pin 87 ms, spin 10 ms). The synthesized clusters [itʃki], [ivmi], [idbi], [zb], [sb] and the two Japanese words are the most likely to be imperfect and need Jordan's ear.
3. /ɛ/ has no clip. The Commons file's bytes did not match its published fingerprint, so it was left out.
4. The Dutch made-up words gettar, duunze, domaan and groop have no clip, because no defensible pronunciation exists.
5. The service workers were not changed (an existing test forbids it), so clips are not pre-cached for offline use.
6. No DOM-level automated test (Flint). The browser checks were done by hand.
7. The Module II clips /ba/, /da/, /ga/ and /pa/ are Peter Ladefoged's recordings from a copyrighted chart with no open license. They were already on the site before this work and are reused with credit. Jordan decides whether to keep them or swap in Commons recordings.
8. The 16 reused Module II clips keep their source and method in audio/manifest.json. The panel now shows that note, and pronounce/manifest.json refers to it instead of copying a license.
9. Ada's next step: an IPA chart page and a "hear it, pick the symbol" drill.

## Source versus standard phonetics (kept as the slides have them)

recertification stress on re-; Gbagbo treated as a cluster (Kru gb is one labial-velar stop); gish frotto described as whole-cluster movement; ASCII and stand-in symbols ([ph], /eI/, Cyrillic ә in /әf/, I for ɪ); /i.ˈnəf/ for enough; [spɑroʊ] vowel.
