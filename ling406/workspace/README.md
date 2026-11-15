# LING406 modern workspace

The LING285 modern / PSYC301 modern workspace template (format, structure and visual style) applied to
the LING406 workspace pages in Modules I, II and III. Every word, image, question and control stays as it
was. Only the layout changes.

## Files

- `modern-workspace.css`: all rules are scoped to `#content.l406-modern`, plus the sidebar switch and the
  workspace nav spacing while the switch is on (`body.l406-ws-on #workNav`).
- `modern-workspace.js`: wraps `render()` and `nav()` (after `study.js`), adds the switch, and after each
  render adds classes and moves existing nodes into the template's containers. It never edits `app.js`,
  `study.js`, data or transcripts, and never rewrites text.
- Wiring: `modern/authoring/wire.py` adds both files to the three `index.html` pages after the study tags
  (cache version `W = 'workspace-1'`). Run `python3 ling406/modern/authoring/wire.py` after a module rebuild.
- Test: `modern/tests/workspace.test.cjs` (wire.py adds the tags once and in order; the script leaves
  `view=collection`, `home` and the switch-off state untouched).

## The switch

"Modern workspace" sits under the "Your workspace" label in the sidebar. It is on by default and is saved
in `localStorage['ling406-workspace-layout']` (`modern` | `original`). Off removes the classes and skips every
DOM move, so the page is exactly today's markup. Toggling re-renders and keeps the scroll position.
The layer is skipped on `home`, `collection`, the inline reader and the expanded reader.

## Page to template mapping

| LING406 page | Template pattern |
|---|---|
| Study this first | §1: scope tag, eyebrow, h1, lead, filter bar, topic list as numbered chips, toolbar (Expand / Collapse / Print), collapsible topic cards with gradient summary, ▸/▾ and exam tier tags, an open "I can explain and apply these ideas" disclosure holding the blocks (ref chips on top, notes 3fr : slide 2fr, sticky), My notes boxes, then "What you can be asked" as a plain list of +/− boxes |
| Exam / Final review guide | §3: one card per prompt, the question as the title strip, question number + source as a tag, "Answer" as a +/− box |
| What you can be asked | §4 ask: topic cards, questions with timeline on the left, the topic's slides on the right |
| Notes by topic | §2: transcript picker, filter bar, jump chips, toolbar, collapsible topic cards with the same notes disclosure |
| Experiment cards | §6: flat card with gradient title strip, notes .9fr beside slide 1.1fr, ref chips |
| Side-by-side contrasts | §7: title strip, comparison grid left (.9fr), figures right (1.1fr), ref chips in a footer |
| Hard topics | §8: collapsible topic cards with the trap tag, notes .9fr beside slide 1.1fr |
| What to know by the end | §4 guide: topic cards (still direct children of `#content`), readiness check, guide points with hairlines |
| Must know, Combined notes | §9 / §12: open collapsible lecture group cards (still `.search-group`), slide sections as collapsible cards, notes .9fr : slide 1.1fr; Must know adds Expand / Collapse sections and opens with sections closed (display only, the saved open state is not written) |
| Experiments to know | §10: open collapsible group cards with Expand / Collapse topics |
| Experiment videos | §11: card grid (450px minimum columns) with title strips |
| Current practice test | §13: lead, then the wording box, stacked assessment cards |
| Lecture quizzes | §13: 220px card grid, buttons aligned at the bottom |
| Quiz screen / results | §13 question card (large stem, lettered chips, ring states, feedback panel), plain navigator section; results as §14 list rows |
| Missed & uncertain | §14: topic cards per question, empty state without the dashed box |
| Sources & coverage | §16: each heading and its entries in an open card, one entry per row |
| Explain it in writing | §15: plain card, heading, prompt, draft box, answer as a +/− box, ratings with the pressed style; rating summary after the lead |

## Decisions and differences

- Scope banner is slim: it shows only the module label already in the sidebar (for example "Module III · Final"), no "Current focus" sentence.
- Template labels added as format: "I can explain and apply these ideas", Expand / Collapse buttons, and an eyebrow on pages that had none (Lecture quizzes, Your next review, LING406 · Modern workspace), all words LING285 uses for that page type.
- The writing page keeps the prompt above the draft box instead of inside the answer summary, so you still
  draft before you open the answer, and `article.card` order stays intact for the ratings.
- Guide topics in LING406 have no question lists, so there is no question band on that page.
- Must know and Combined open with the search count filled in (the app's own search runs once on the empty box).
