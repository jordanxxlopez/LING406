# LING406 study layer

Adds the study pages the LING285 and PSYC301 studios already had to all three LING406 modules, keeping
LING406's own layout and every existing view and version. Asked for on 2026-11-13 and 2026-11-14.

**In the sidebar of each module, under "Study pages":**
- **Study this first.** Topics in course order. Each block has notes beside its slide, links to the source
  slides and a My notes box. Each topic ends with "What you can be asked", with answers.
- **Review guide** (Midterm 1, Midterm 2 or Final). Every question on the module's review deck, with an
  answer, plus Predicted questions that change one thing.
- **What you can be asked.** The review questions and the topic questions on one page, with a Priority filter.
- **Notes by topic.** Every taught slide grouped by subject. The notes are whichever transcript version you
  pick, so Modernize works here too.
- **Experiment cards.** Who and year, what they asked, what people did, what happened, what it means.
- **Side-by-side contrasts** and **Hard topics.**
- Controls: Figures (show the slide under each question), Answers (hidden or all shown), Print.
- Click any slide in these pages to see it bigger (Esc or Close to go back).
- **Written practice** ("Explain it in writing") gains Got it / Partly / Missed self-rating under each prompt, with a running count at the top, saved in this browser.

**On the practice test, the lecture quizzes and Missed & uncertain:** a **Question wording** dropdown
(Original, College, Simple), as in LING285. Only the question changes. The choices and the right answer stay
the same.

| Module | Topics | Blocks | Topic questions | Review items | Experiment cards | Contrasts | Hard | Reworded questions |
|---|---|---|---|---|---|---|---|---|
| I · Midterm 1 | 16 | 85 | 76 | 60 | 18 | 17 | 8 | 90 |
| II · Midterm 2 | 16 | 90 | 86 | 64 | 38 | 13 | 8 | 180 |
| III · Final | 14 | 72 | 70 | 61 | 37 | 9 | 8 | 60 |

## Files
- `authoring/SPEC.md`: the rules and JSON shapes. `authoring/<m>/*.json`: the content.
- `build.cjs`: `node ling406/study/build.cjs check <m1|m2|m3>` checks the wording rules, refs and coverage.
  `build` writes `data/<m>.js`.
- `study.js` and `study.css`: the views. They wrap the app's `nav()` and `render()` and edit no `app.js`.
- `../modern/authoring/wire.py` adds the tags to the three pages. Bump `S` there when republishing.
- `board.md`: the review record. `tests/study.test.cjs`: `node --test ling406/study/tests/`.

**Before every commit:** after any change in `authoring/`, run `check`, then `build`, then `wire.py`, then the
tests. The site reads only `data/`.

There is no professor answer key for LING406. Every answer is written from the slides, and each module's
"About these answers" box says so and lists where a slide differs from the accepted facts.

## Workspace parity with LING285 and PSYC301 (2026-12-02)

Jordan asked for LING406's modern workspace to follow the LING285 modern workspace (structure, order, names) and to
have every drop-down version those studios and PSYC301 offer, written from LING406's own slides. `parity.js` adds it.

**Sidebar, in the LING285 order and names.** Your workspace · Module X, then Study this first · <exam>, Notes by topic ·
Collections 01–09, What to know by the end, What you can be asked, Q&A, Experiment cards, Side-by-side contrasts, Hard
topics explained, <exam> review guide, Must know · core review, Demonstrations & connections, Experiments to know, Sounds &
videos, Experiment videos, Combined notes, Figures, Current practice test, Writing exam · <exam> style, Lecture quizzes,
Missed & uncertain, Sources & coverage. LING285's Code blocks and Lab material are left out because LING406 has no code
or labs. Experiments to know and Experiment videos are LING406's own pages and stay.

**New pages.** Q&A (a question for every taught slide plus "putting it together" questions), Demonstrations &
connections, Sounds & videos (pronunciation clips, Module II listening examples, experiment videos), Figures, Writing exam.

**Drop-downs per page.**
| Page | Drop-downs |
|---|---|
| Study this first | Version (with a My notes box under each block / notes with the slides beside them / questions with figures / standalone questions, no figures needed), Figures, Answers |
| What to know by the end | Figures, Version (Original / <exam> focus (predicted, with answers) / Plain wording), plus questions under each topic |
| What you can be asked | Figures, Version (Original / focus / Plain wording), Collection, Answers |
| Q&A | Version (By priority / Slide by slide / Version 3 every slide + connections / Version 4 in-depth answers / Version 5 exam-style answers), Wording, Figures, View, Collection, Study priority, Order |
| Experiment cards | Version (Original / Written like the Version 20 transcripts / Plain wording), Collection, Figures |
| Side-by-side contrasts | Version (Version 20 explained in sentences / Labeled / Version 21 / Original short / Plain wording), Lecture, Likelihood, Order, Figures |
| Hard topics, explained | Version (Short and connected / Original / Plain wording), Lecture, Figures |
| Review guide | Wording, Figures, Version (Original / focus), Answers |
| Must know | Wording (Original / Plain wording, which switches to the Simpler notes), plus the transcript versions |
| Demonstrations, Figures | Wording, Collection |
| Writing exam | Figures, View (Exam-style set of 25 / All writing prompts), Collection, Order, Create another 25-question set |
| Practice test, quizzes, missed | Question wording (Original / College / Simple), unchanged |

**Study priority is computed** (build-parity.cjs): Study first when the review deck asks about the slide or it is core,
Study next when a Study this first question or experiment card uses it, otherwise Study last.

**Content and build.** Per collection `authoring/<m>/qa/<collection>.json` (brief `authoring/QA-BRIEF.md`); per module
`versions.json`, `contrast-versions.json`, `guide-extra.json` (brief `authoring/MODULE-BRIEF.md`). Check with
`node ling406/study/authoring/check-extra.cjs all`, build with `node ling406/study/build-parity.cjs` (writes
`data/<m>-parity.js`), then `python3 ling406/modern/authoring/wire.py` and the tests. `--partial` is for local testing only.

## Module IV (cumulative final)

`authoring/m4/` is generated by `authoring/build-m4.cjs` from the Module I, II and III authoring files, except
`authoring/m4/own.json`, which holds the items written only for Module IV. See `../module4/README.md` for the
rules and the rebuild order. Topics in Module IV may also carry the tier "On a midterm review".
