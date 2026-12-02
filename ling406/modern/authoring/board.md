# LING406 modern versions · board report

## 2026-11-14 · repair of the published packs

**Goal (Margaret).** Make the six modern versions (V20, V21, V22, Notes 9.3, Notes 10.1, Simpler) show their
notes in Modules I, II and III, as asked on 2026-11-13, without changing any older version.

**What was wrong.** Commit 1ebc2bb shipped packs built at 12:58, before the notes were finished (15:58).
Modules I and III had 0 pages with notes in every version, and Module II had 19 of 284. The notes in
`text/` were complete. The test "every pack covers every page" would have failed, so the tests were not run
before that push.

**Fixed.**
- Rebuilt every pack from `text/`. Pages with notes per version are now 250 of 294 (Module I),
  265 of 284 (Module II) and 175 of 185 (Module III). The rest are title, agenda, reading and divider pages,
  which stay empty by rule.
- Cache versions bumped (`wire.py` V to `modern-2`, pack revisions to `-2`) so browsers drop the empty packs.
- `tests/modern-versions.test.cjs` "older versions are unchanged" now ignores `ling406/modern/` itself. It was
  written before the modern files were committed and failed on any later rebuild.
- Version 22, speech perception page 15 now names Liberman and colleagues (1957), which the slide cites.
  The other 12 Version 22 pages that match Version 21 were checked by hand. Their years are decades, blog
  dates or image credits, not dated studies, so matching Version 21 is correct there (BRIEF rule).
- Module III review page 30 in Notes 9.3, Notes 10.1 and Simpler now states the slide's dichotomy
  (Wernicke's aphasia and the lexicon, Broca's aphasia and grammar), which those three versions left out.

**Checked.**
- Checker: 135 of 135 files pass, 0 errors. 49 warnings, all "long sentence" (26 to 30 words, under the
  30-word limit).
- Every page's notes match their own slide (vocabulary overlap against all pages of the module). No notes
  sit on the wrong page or collection, and no collection was overwritten by another.
- **Module III "overwritten review files" (commit 1ebc2bb message).** No authoring note about this existed.
  All five `text/m3/*/review.txt` files have 52 lines, match their own pages and pass the checker, so
  nothing overwritten survives in the published text.
- Module I has no `lecture02` or `lecture10` by design. Lectures 1 and 2 share one deck (`lecture01`), and
  Lecture 10 is the Midterm 1 review (`review`).
- Browser (local server): Modernize turns on in Modules I, II and III and Simpler notes render beside the
  slides.
- Tests: `node --test ling406/modern/tests/` passes 6 of 6.

**Vera · source differs from the accepted facts (left as the source says, flagged to Jordan).**
- Module I lecture 4 page 24: the slide dates the Interactive Activation model "Rumelhart and McClelland
  1986". It is usually dated McClelland and Rumelhart (1981), and later pages of the same notes say 1981.
- Module III review page 30: the slide gives "colorless green ideas" as Chomsky 1955. It is usually cited
  from Syntactic Structures (1957). The 1955 manuscript does predate it.
- Module II speech perception page 25: Eimas and colleagues (1971) also tested one-month-olds. The notes
  mention only four-month-olds. This is an omission, not an error.

**Unresolved, for Jordan.**
- The Interactive Activation date (above). The slide's wording is kept until Jordan decides.

**Cato.** No member was overridden and nothing was softened. The date conflict is Jordan's to decide, so the
board did not decide it.

## 2026-11-14 · stock caveats and long sentences (Jordan said go ahead)

**Goal (Margaret).** Remove stock caveats the slides never make, teach directly where the slide does make the
point, and split the 49 long sentences, without losing anything the slides teach. Writer agents edited
(Module III, Modules I and II, no shared files). Board agents reviewed every changed page against its slide.
Their objections went back to the writers until none were left.

**Writer pass.**
- Module III, 98 edits. 55 hedges removed (for example "does not prove that language never matters",
  "every possible experience was removed"). 42 rewritten as direct teaching where the slide teaches the
  point (graded processing behind a step-like choice, deafness and not signing tied to peripheral
  attention, similar architecture with different origins). About 30 lines kept as real facts.
- Modules I and II. 2 hedges removed, 7 rewritten as direct teaching, about 20 kept as real facts
  ("embarazado" means pregnant, graphology's meaning, the merged vowel pair). 47 long sentences split into
  shorter so/because sentences.

**Board round 1, Modules I and II (5 objections, all fixed).**
- Simpler review p47 gave a false cause for why frequent words are shorter (Vera). Now "Matching applies
  only to the chosen words."
- Simpler review p25 repeated itself and dropped the pronunciation evidence. Now it ends on that evidence.
- Notes 9.3 review p31 lost its closing So sentence.
- Notes 10.1 speech1 p32 was split when it didn't need to be. Restored, because it is under the 30-word cap.
- Notes 10.1 l2-sensitive p6 had unnatural word order for the correlation definition.

**Board round 1, Module III (10 objections, all fixed).**
- 7 fixes were taken as suggested.
- 3 were adapted by the writer to drop wording the slide does not support ("not from a missing rule
  system", "rather than as a whole word", "outlier in how fast decoding develops").
- The chair caught one more: modalities p16 in Notes 10.1 repeated "fingers take in letters one at a time".
  The page now ends "because the fingers take in the letters in sequence".

**Result.**
- 65 caveat sentences went down to 15. The board checked every remaining one as a real fact or as a limit the
  slide itself teaches (Genie "we can't know", the failed simulation's ambiguity).
- All 135 files pass the checker. One long-sentence warning is left by board choice (Notes 10.1 speech1 p32,
  26 words, under the 30-word cap).
- Packs rebuilt with the same page counts. 6 of 6 tests pass. The browser shows the new text.
- Change logs: changes-m3.md and changes-m12.md (scratchpad of the 2026-11-14 session).

**Cato.** Every objection was either fixed or adapted with a stated reason, and none was dropped. The
writers' doubtful calls were each ruled on by the board.

**Sign-off (Margaret).** Approved. Ready to commit when Jordan says so.

**Sign-off (Margaret).** Approved for commit when Jordan says so.

## 2026-12-01 · Version 20 added to Modules I and III

**Goal (Margaret).** Jordan asked for the PSYC301 Versions 20, 21 and 22 in every individual collection of every LING406
module, written slide by slide the way PSYC301 wrote them, with nothing that is already there removed. Versions 21 and 22
were already in all three modules. Version 20 was in Module II only, so it was written for the 15 collections of Modules I
and III and added to their Transcript dropdowns. The older "PSYC301 v20-style teaching" edition in Modules I and III is kept.

**How it was made.** One writer per collection worked from `sources/<m>/<collection>.md` (slide text, existing reviewed
notes, slide images) under the Version 20 rules in `BRIEF.md`, with Module II's `l2-sensitive.txt` and PSYC301
`version20/module-09.txt` as the shape. Every file passes `build.cjs check`. Then the board ran as six separate reviewers.

**Fixed by the board.**
- Vera and Sage, Module I lectures 1 to 5 (9 fixes): WEAK not WERK in the interactive activation network (the reviewed
  notes had the same slip); Hubel and Wiesel overclaim; the STRIPES then LION sequence called a demonstration, not an
  experiment; Leborgne tied to Tan; Lichtheim figure numbers; "considerable consistency" as the source says; a reason for
  one-clause analysis that was not in the source removed.
- Vera and Sage, Module I lectures 6 to 9 (7 fixes): "gish frotto" no longer described as a whole-cluster move; a quoted
  song lyric removed; BRING kept as the source says ("present-tense-looking form") with the base-form explanation beside it;
  /'i.zɨl.i/ and /inəvɨli/ corrected from the slide image; two overstatements.
- Vera and Sage, Module I review (3 fixes) and Module III review (7 fixes): examples no longer stated as full lists; reversed
  cause; missing years (2002, Chomsky 1955) added; "less activity" in auditory areas; the early-spoken-language group
  described as the caption gives it.
- Vera and Sage, Module III lectures (6 fixes): DRC model fit at severe impairment; an answer about Pullum that came from
  outside the source; a lyric fragment; the control group was never blindfolded; the intact model comparison.
- Gideon, Rook and Flint (about 20 wording fixes): references to the course sequence ("comes up later", "first encounter",
  "gets little attention here"), "as an aside", figure descriptions, padding. Rook's padded pages were then rewritten.
- Chart values read off slide images were all checked against the images and judged fair.

**Left for Jordan.**
- Module I lecture 1 page 30 says "Goldinger and a coauthor (2003)", because the second name is cut off on the slide
  ("Tamiko Azun…"). Completing it would use outside knowledge.
- Mediated priming is used as the technical term the source uses (BRIEF allows it).

**Vera · source differs from the accepted facts (kept as the source says, for Jordan only).**
Interactive Activation dated 1986 (usually McClelland and Rumelhart 1981); the WORK slide text says "more like an R than a K"
(the graph shows K); Rumelhart and McClelland past tense dated 1987 (usually 1986); Oldfield and Wingfield 1965 in the text
but the 1964 Nature citation on the same slide; Lichtheim placed in the 1870s (house model 1885); Turing worked "for the
British Army" (Bletchley Park); computers as "universal function approximators"; General Problem Solver "very good at
chess"; lemma "borrowed from mathematics"; BRING after "did" called present tense (base form); "fish grotto" to "gish frotto"
listed as a recorded error (Fromkin's was "frish gotto"); Greek phone glossed as "speech" (sound, voice); several phrase
labels in Lecture 3 (only as P, a relative clause called a PP, clauses into phrases); capital I for ɪ in transcriptions;
recertification stress; Tzeltal "overwhelmingly Absolute" while the bar is about 65 percent; French listed as regular;
the wug drawing tests the plural; Belke and colleagues' own abstract proposes refractory semantic behaviour, while the deck
explains blocking by lemma competition; Cacciopo van Vliet spelling; Borodisky; philopropogenitiveness; "middle" temporal lobes.

**Cato audit (Inspector General, process only).** Verdict: minor concerns, no halt.
- Record matches the files on the 12 fixes spot-checked (WEAK p42, gish frotto p9, /'i.zɨl.i/ and /inəvɨli/ in lecture08, no lyric line in lecture07 p7, Leborgne tied to Tan, STRIPES then LION called a demonstration, Goldinger left as "a coauthor", "considerable consistency" in lecture05 p19 (image says "considerable homogeneity", fair), Pullum p26 grounded in the reversed passage, control group not blindfolded p18, Chomsky (1955) p30, 2002 years in Module III review).
- The packs m1-v20.js and m3-v20.js (18:56) are older than 14 of the 15 text files (edited up to 19:05), so the built dropdowns do not yet contain the board's fixes; rebuild before anything ships.
- This section has no Chair sign-off line, unlike every earlier section; sign-off should be added only once the packs are rebuilt.
- The Chair's own cut of one unsourced sentence is not recorded; it should be named (file and page).
- Rook's padded pages were rewritten by a fixer after review, and the record does not say those rewrites were re-reviewed (step 3 of the session rules).
- "About 20 wording fixes" for Gideon, Rook and Flint is a count, not a log; no member, file or page is given, so nothing there can be checked.
- The older editions still carry WERK; the record mentions this only in passing. It belongs under "Left for Jordan" (fixing older text is outside this task, and the call is Jordan's).
- Modules I and III now show both "Version 20 · natural teaching transcript" and the older "PSYC301 v20-style teaching" edition. Keeping both follows "keep everything already there", but Jordan should be told that the dropdown now has two Version 20-style entries.
- Module III thought p19 still quotes "not cutting" and closely paraphrases the song line. This is borderline under the no-lyrics rule, so it is flagged for Jordan and was not changed.
- Scope is clean: changes are only modern-versions files, the cache tag bump in the three index.html files (modern-2 to modern-3), tests, README and BRIEF. In packs only manifest.js changed, and the older version packs and texts are unchanged. Tests pass 11/11.
- Grep of the 15 files: "picture" appears only for real pictures (picture naming, the picture book); there is no "coworkers", "et al", "the slide", "lecture" as a course reference, or "professor".

### Answers to Cato (Chair)
- **Packs rebuilt** after every text edit (`build.cjs build`, `wire.py`, tests), so the dropdown carries the board's fixes.
- **Chair's cut.** m3 thought p18, the sub-bullet "The first item in a list is the earliest one, so a left to right reader
  puts it on the left." was removed because the source does not say it (the fixer flagged it).
- **Re-review.** After the fixer rewrote Rook's pages (m1 lecture01 p8, p13, p14, p16, p22, p28, p30; m3 thought p18), the
  Chair reread them against the source and the checker passed. No objection remained.
- **Gideon, Rook and Flint wording fixes by page.** m1 lecture01 p7 (Menn "later calls"), p18 ("first encounter");
  lecture03 p8 ("gets little attention here"), p10 ("big deal later"), p12 ("as an aside"), p14 ("so far", "not come up yet"),
  p16 (padding), p24 ("comes up again"); lecture04 p18 ("came up with", "eventually we will", "for now"), p42 ("Menn
  discusses at length"); lecture05 p17 (figure color key, "interestingly"); lecture06 p27 ("have come up"); lecture07 p11
  ("following Menn, the discussion stays"); m1 review p15 ("becomes a big deal later"); m3 modalities p21 ("has come up
  before"); morphology p3 ("the cute drawings", reversed cause); thought p8 ("this is an aside"), p22 ("the diagrams").
- **Added to Left for Jordan.** The older editions in Module I still say WERK where the network shows WEAK (older editions
  were not changed, by Jordan's rule to keep what is there). Modules I and III now list both the new "Version 20 · natural
  teaching transcript" and the older "PSYC301 v20-style teaching" edition. m3 thought p19 keeps the two words "not cutting"
  because they are in the slide's own question; the rest of the song line is not quoted.

**Sign-off (Margaret, Chair).** Version 20 is written for all 15 collections of Modules I and III, reviewed by six separate
reviewers, re-checked after fixes, and audited by Cato (minor concerns, all answered above). Signed off for Jordan's
review. Nothing is committed or pushed.
