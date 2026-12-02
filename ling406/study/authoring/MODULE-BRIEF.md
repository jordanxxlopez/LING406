# Brief: module-level versions for the LING406 modern workspace

Jordan asked for LING406's modern workspace to have every page and drop-down version that the LING285 and PSYC301
studios have, written from LING406's own slides. Repo root: /Users/jordanlopez/Documents/Codex/2026-11-02/con/work/LING406.

Read first: `ling406/study/authoring/SPEC.md` ("How to write", "Where facts come from"), `ling406/modern/authoring/BRIEF.md`
("Rules for every version"; the Version 20, Version 21 and Simpler sections describe three of the styles you write).
Sources per collection: `ling406/modern/authoring/sources/<MODULE>/<collection>.md` (slide text, existing reviewed
notes, slide image paths). Section ids look like `m1-lecture04-p012` (Modules I and III) or `speech1-04` (Module II);
`ling406/modern/authoring/pages.json` lists every id. Every fact from the slides or the reviewed notes, nothing from
your own knowledge, researchers and years exactly as the source gives them.

Styles you will be asked for:
- **Original**: what already exists. You never rewrite it.
- **Written like the Version 20 transcripts** (`v20`): connected teaching sentences, set up the idea, then cause to
  effect with so and because, full sentences, keeps the researchers, years and important numbers.
- **Version 21** (`v21`): clearer sentences, slide terms kept, no numbers or years, shorter.
- **Plain wording** (`plain`): answer or main point first in everyday words, then "This is because…", one step per
  sentence, no step skipped, every key term kept in bold and glossed in parentheses. 30 words per sentence at most.
- **Short and connected** (`short`): 2 to 4 sentences that link the trap to the right idea with so and because.
- **Labeled** (contrasts only): four fields, definition, how they differ, example, watch out. Each field is 1 to 3
  full sentences (the labels are given by the page, so the sentences do not start with labels).
Prose rules for every field: no colons, semicolons, dashes, arrows, equals signs in prose; no "Label: sentence";
nothing about the slide, lecture, professor, figure or graph as a thing; "picture" only as a verb; bold the key terms.

Check with `node ling406/study/authoring/check-extra.cjs module <MODULE>`. It checks all three module files, so while
the other two are still missing it reports "missing …" for them; only YOUR file's errors must be zero. Edit only your
file, no git. Final report: your file's error count (0), anything unresolved, "Possible source errors".

## Part A · `ling406/study/authoring/<MODULE>/versions.json`
```json
{"experiments": [ {"v20": {"asked": "…", "did": "…", "found": "…", "means": "…"},
                   "plain": {"asked": "…", "did": "…", "found": "…", "means": "…"}} ],
 "hard": [ {"short": "…", "plain": "…"} ]}
```
One entry per item, in the same order as `experiments.json` and `hard.json` in the same folder (same count).
Each field restates that item's own content in the new style, checked against its refs' slides. `hard.plain` starts by
stating the right idea, then explains why the trap is wrong.

## Part B · `ling406/study/authoring/<MODULE>/contrast-versions.json`
```json
[ {"v20": "Explained in sentences, 4 to 8 sentences.",
   "labeled": {"definition": "…", "differ": "…", "example": "…", "watch": "…"},
   "v21": "Clearer sentences, slide terms kept, 3 to 6 sentences.",
   "plain": "Plain wording, 4 to 8 sentences.",
   "likelihood": "first"} ]
```
One entry per contrast in `contrasts.json`, same order and count. `likelihood` is `first` when the review deck
(`review.json` in the same folder, kind "Review") asks about either side, `next` when a topic question in `topics.json`
does, otherwise `last`.

## Part C · `ling406/study/authoring/<MODULE>/guide-extra.json`
```json
{"review": [ {"plain": {"q": "…", "a": "…"}} ],
 "topicQuestions": [ [ {"q": "…", "a": "…"} ] ],
 "guide": [ {"i": 0, "questions": [ {"q": "…", "a": "…", "plain": "…", "refs": ["section-id"], "focus": true} ]} ],
 "focus": [ {"q": "…", "a": "…", "refs": ["section-id"], "from": "Review deck p12 or the topic it changes"} ],
 "demos": [ {"title": "…", "text": "…", "plain": "…", "refs": ["id", "id"], "audio": ["optional clip ids"]} ]}
```
- `review`: Plain wording of every item in `review.json` items, same order and count (question and answer).
- `topicQuestions`: for each topic in `topics.json` (same order), the plain wording of each of its questions (same order).
- `guide`: for each guide topic in `guide-topics.json` (same folder; these are the "What to know by the end" points),
  2 to 4 questions a student should be able to answer by the end, with short answers (2 to 4 sentences), a plain
  version, refs drawn from that topic's sections, and `focus: true` on the ones the review deck emphasizes.
- `focus`: 8 to 15 "Exam focus" predicted questions with answers. Each one changes one thing in a real review-deck
  question (a new case, the other group, the opposite prediction). Say which review item it comes from in `from`.
- `demos`: 6 to 12 "Demonstrations & connections". Each connects two or more slides from different decks of this
  module through one shared idea (the same mechanism, the same kind of evidence, a model and the data it explains).
  `text` is 4 to 8 teaching sentences; `plain` the same in plain wording; `refs` at least two section ids from
  different decks. `audio` may list ids from `ling406/pronounce/manifest.json` (clips) when a sound is the point.
