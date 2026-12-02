# Brief: Q&A, figures and writing prompts for one LING406 collection

Jordan asked for LING406's modern workspace to have every page and drop-down version the LING285 and PSYC301
studios have, written from LING406's own slides. You write the per-collection content for three of those pages:
**Q&A** (one question per taught slide, slide by slide, plus "putting it together" questions), **Figures** (the
collection's key figures explained) and the **Writing exam** prompt pool.

Repo root: /Users/jordanlopez/Documents/Codex/2026-11-02/con/work/LING406 (run every command from there).

## Read first
1. `ling406/study/authoring/SPEC.md` section "How to write" (Jordan's rules, all apply) and
   `ling406/modern/authoring/BRIEF.md` "Rules for every version".
2. Your source, in full: `ling406/modern/authoring/sources/<MODULE>/<COLLECTION>.md` (slide text, the existing
   reviewed notes, slide image path per page). Open slide images for figures, graphs, tables and diagrams.
3. For tone, an existing finished page of this kind from LING406: `ling406/study/authoring/<MODULE>/experiments.json`
   and `topics.json` (questions and answers already reviewed by the board).

## Facts
Every fact comes from the slide text, the existing reviewed notes, or what is plainly visible on the slide image.
Nothing from your own knowledge. Researchers and years exactly as the source gives them ("**Werker and Tees (1984)**"),
never "coworkers" or "et al". Linguistic examples, IPA and /b/ [b] symbols stay exactly as the source gives them.
When a slide asks a question, answer it with what the deck gives. If the source looks wrong, keep what it says and
list it in your report under "Possible source errors". Values read off a chart are written as approximate
("about", "roughly") and only when the chart is clear.

## Write `ling406/study/authoring/<MODULE>/qa/<COLLECTION>.json`
```json
{
 "slides": [
  {"page": 4,
   "q": "One exam-style question this slide answers (a real question, ends with ?).",
   "a": "Short answer. Answer first, 2 to 4 sentences, the way Jordan would say it on the exam.",
   "deep": "In-depth answer. 4 to 7 sentences. Sets up the idea, then cause to effect with so and because, then what it means. For an experiment, who and year, what they asked, what people did, what happened, what it means.",
   "exam": "Exam-style answer. 2 or 3 tight sentences with the exact terms bolded, as a full-credit written answer.",
   "plain": "Plain wording. The answer in everyday words first, then This is because…, one step per sentence, no step skipped. Every key term kept, bolded and glossed in parentheses."}
 ],
 "together": [
  {"q": "A question that connects two or more slides of this collection (how the ideas relate).",
   "a": "...", "deep": "...", "exam": "...", "plain": "...", "pages": [4, 9, 12]}
 ],
 "figures": [
  {"title": "Plain title of the figure (a phrase or a question)", "pages": [12],
   "what": "What is plotted or drawn: the axes, the groups, the conditions, the labels (1 to 3 sentences).",
   "pattern": "The pattern: what goes up or down, which group differs, where the boundary is (1 to 3 sentences).",
   "means": "What the pattern means for the idea the slide teaches (1 to 3 sentences).",
   "plain": "The same in plain words. Answer first, then This is because…"}
 ],
 "writing": [
  {"prompt": "An exam-style writing prompt (explain, compare, predict, or apply to a changed case) that needs 4 to 8 sentences.",
   "answer": "A full-credit model answer, 4 to 8 sentences.", "pages": [4, 5]}
 ]
}
```
- `slides`: exactly one entry for EVERY page that is not marked EMPTY in the source, in page order. Title, agenda and
  logistics pages (marked EMPTY) get none. When two slides repeat the same point, ask about what is different.
- `together`: 2 to 5 entries. `figures`: every real graph, chart, table, diagram or model figure the deck teaches from
  (0 if the deck has none); a slide that is only a photo or text is not a figure. `writing`: 3 to 6 prompts.
- `q` and `prompt` may use a colon or quotation marks; everything else follows the prose rules (no colons, semicolons,
  dashes, arrows, equals signs in prose; no "Label: sentence"; nothing about the slide, lecture, professor, figure or graph as a thing).
- The four answer fields must really differ: `a` is short, `deep` is the full teaching answer, `exam` is the compact
  written-exam answer, `plain` is the simplest wording.

## Check and finish
Run `node ling406/study/authoring/check-extra.cjs qa <MODULE> <COLLECTION>` until it ends in PASS. Read the warnings
and fix the real ones. Then reread at least 8 entries (every experiment slide among them) against the source, fix,
and re-run the check. Edit no other file, no git.
Final report, short: the PASS line, anything unresolved, "Possible source errors" (page, what the source says, why).
