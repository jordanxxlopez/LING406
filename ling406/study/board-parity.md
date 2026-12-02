# Board record: LING406 workspace parity with LING285 and PSYC301 (2026-12-02)

**Goal (Margaret).** Jordan asked for LING406's modern workspace to follow LING285's modern workspace (format, structure,
order, names) and to carry every drop-down version LING285 and PSYC301 offer, with all content written from LING406's own
slides. Keep everything that is there. Analyze first, then build.

**Analysis.** LING285 Module II's workspace was inventoried page by page in the live site (titles, every drop-down and its
options, controls), with Modules I and III read from LING285's code; PSYC301 Module III was inventoried the same way. LING406
already had 13 of the pages. Missing: Q&A, Demonstrations & connections, Sounds & videos, Figures, Writing exam, the LING285
names and order, and most drop-downs (Version, Wording, Figures, Collection, View, Study priority, Likelihood, Order). Code
blocks and Lab material were not built because LING406 has no code or labs.

**Writing.** 24 collection writers (Q&A, figures, writing prompts) and 9 module writers (experiment card, contrast and hard
topic versions, plain review answers, What to know questions, exam-focus questions, demonstrations), all from
`modern/authoring/sources/`, under `authoring/QA-BRIEF.md` and `MODULE-BRIEF.md`, each checked by `check-extra.cjs`.
A usage limit stopped 11 writers on 2026-12-01; they were resumed with their work intact on 2026-12-02.

**Board (separate reviewers).**
- Vera and Sage, eight reviewers across the three modules: every figure checked against its slide image, every experiment
  answer, every exam-focus question and demonstration, and at least a third of the remaining slides in all four answer
  fields. About 370 fixes in total. Most common: values misread from charts, answers saying more than the slide
  (dropped hedges, "always", "not the reverse"), invented examples, quoted song lyrics, a few wrong IPA symbols.
- Gideon, Rook and Flint: banned-pattern sweep over all 30 files (course-sequence phrases, "this module", lyric), version
  difference statistics (short 49 words, in-depth 112, exam 42, plain 82 on average), page shape against LING285.
- The reviewers also found errors in LING406's earlier reviewed study files, now fixed: "typed" listed as a correct past-tense
  model output (the table shows "typted"), the [pʰ]/[p] hard topic stated too broadly, /’i.zIl.i/ for /’i.zɨl.i/, "about 20
  words" for a child's "at least 20 words by 18 months", "not the reverse" for "not reliably", "awareness of rules" for
  "linguistic norms", Patterson "reviewed" the errors, "almost any pattern", a lyric line and a verdict the slides never give.
- Chair correction of a reviewer: the Module III module reviewer removed "less activity in auditory areas" for sign; review
  deck p41 says "+visual areas (-auditory areas)", so it was restored.

**Left for Jordan.**
- "Name and colleagues (year)" is used wherever a slide says "et al." (Jordan's own PSYC301 rule).
- Citations taken from slide images, not slide text: Dronkers (2007), Bauer and Stanovich (1980), Maye (2002), Li and
  Gleitman (2002), McClelland and Rumelhart (1981) on a figure caption, Emmorey (2002).
- Answers to slide questions the deck never answers are built only from the deck's own facts (Pullum, phrenology vs PET).
- Exam-focus questions are predictions that change one thing in a review question, tagged Predicted, not real exam questions.
- Must know's Wording "Plain" switches the transcript to the Simpler notes.

**Source differs from accepted facts (kept as the slides say).** Interactive Activation dated 1986 (usually 1981);
past-tense model 1987 (usually 1986); Prince and Pinker (usually Pinker and Prince, Cognition); Cacciopo van Vliet 2003;
Allopenna 1994 (usually 1998); Oldfield and Wingfield 1965 vs the slide's own 1964 reference; "gish frotto" as whole-cluster
movement (would be "grish fotto"); WORK making the letter "look more like an R than a K"; Hubel and Weisel; Lichtheim in the
1870s; Geschwind in the 1970s; late closure credited with the VP attachment; the ELAN said to come from visual cortex (an
MEG M100); Ellis's "strongly correlated" for r of .27; Curtiss and colleagues (1974); Casasanto and Bottini (2005) for the
writing-direction table; wug test described as past tense while the drawing is the plural; Boroditsky (2001) presented as
settled; Borodisky; philopropogenitiveness; "middle" temporal lobes; Turing "for the British Army".

## Cato audit (2026-12-02)

**Verdict: minor concerns. The review continues; no halt.**

Checked: 14 claimed fixes against the files and sources: typted/mailed in m3 review.json and topics.json (Table 18 shows mailed 0.38, typted for type);
sign auditory areas in m3 contrast-versions [6] and guide-extra review[39]; "at least 20 words" in m2 hard, contrasts and topics (x2);
"not reliably" in m2 experiments, review and topics; "linguistic norms"; Patterson "discussed"; "many different patterns"; m1 hard [pʰ]/[p] now tied to
"stop" and peer/beer; /'i.zɨl.i/ in m1 topics and qa/lecture08 (no zIl left); mondegreen wording; PET "differs from"; m2 qa speech1 "sometimes near chance";
m3 qa thought p19 has no lyric lines. All match the record and the sources.
- Chair's reversal of the auditory-areas edit is justified: review.md p41 reads "+visual areas (-auditory areas)".
- Scope is clean: only study-layer files, wire.py, the three index.html tag lines and built data changed; no app.js, transcripts, older versions, pronounce or modern packs.
- The five earlier reviewed files (plus m3 experiments.json and hard.json) changed only at the logged fixes.
- check-extra all PASS; build check m1 PASS, m2 PASS with 2 warnings, m3 PASS; node --test 18/18 pass; m1-, m2-, m3-parity.js are newer than every authoring file.
- Minor: the m2 "at least 20 words" fix brought two long-sentence warnings (topics m2-transfer, hard 7, 30 and 32 words), and the record does not mention them.
- Minor: the record sums up about 370 fixes but has no per-issue log (member, location, problem, fix). The reviewer reports are not on disk, so I could not check
  for dropped or softened findings beyond these spot checks.
- Minor: earlier reviewed files were edited beyond the BOARD2 writer scope. Every edit is logged and sourced, so this is not a breach.
- Jordan's to decide: nothing was decided silently. "No Code blocks or Lab material (no code or labs in LING406)" is a scope call he should see; it is stated in Analysis,
  and the five open choices are under "Left for Jordan".

### Chair's answers to Cato
- The two long-sentence warnings from the "at least 20 words" fix (m2 topics m2-transfer, hard item 7) were split; m2 now
  checks with 0 warnings.
- Per-issue logs: each reviewer's full report (member, location, problem, fix) was returned in the session; the counts and
  the main kinds of fix are summarized above. Earlier reviewed files were edited only for errors that are false against the
  slides, and each such edit is listed above.

**Sign-off (Margaret, Chair).** Every page and drop-down built, content written from LING406's slides, reviewed by separate
Vera/Sage, Gideon/Rook/Flint reviewers, re-checked, audited by Cato (minor concerns, answered). Signed off for Jordan's review.
Nothing committed or pushed.
