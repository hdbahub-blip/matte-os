# Matte OS · Svenska + Engelska Word Quest / Ordjakten — audited release

**Baseline:** exact main commit 261e2d36955f7fe200a703ad4ec0d7da7cb77f18, 30 November 2026. **Sources examined:** language studio/lesson data, 33 reading-workshop books and 279 tasks, original 61-term-per-language Word Game, the original 49 Speak Quest conversation prompts with its 294 terms, profile/mentor/cloud model, 5 quality-gates jobs and private NP regression. Do not equate UX ideas or synthetic passing tests with proven learning outcomes.

## Owner outcome
Make the English and Swedish language areas discoverable and delightful, preserve content and grade separation, and offer both contextual gaps and **explain words/concepts** using 10/15/20/30 different words per round with 3 selectable difficulties, categories/subcategories, clear support and useful examples. No new student accounts, approval/sync burden, or automatic oral exam grade.

## Critical original defects
1. The former Word Game had 61 Swedish and 61 English words and hardcoded 12 questions; its distractors were just unrelated offsets into the word array, rather than thoughtful topic/level matches.
2. English Word Game screen was mostly Swedish, even when user selected English; English meanings in the original 61-term bank were predominantly Swedish, making the game incoherent as a monolingual English learning experience.
3. No topic/subtopic selection, no 10–30 round size control and no real free explanation/reveal/self-comparison.
4. The speaking Word Boost had much excellent original English conversational vocabulary, but it was hidden in one specific game, not reusable for contextual written vocabulary.
5. Opening a new game with new account/permission rules or resetting learning history would create unnecessary risk; preserve the existing schema/version, key and grade isolation.

## Release design
- **Reuse existing MO_ORDLEK engine and all original Word Game routes**. Existing stored matteos.ordlek.v1 data, grade8/grade9 attempts and original :word:meaning/:word:sentence IDs continue to work. All old backups can still be imported.
- A curated **450+ different words or phrases** after duplicate removal. The original candidate had 127 Swedish and 323 English items; two inflected Swedish legacy entries were restored with grammatically correct cloze examples, so the final bank count is checked dynamically by tests rather than hardcoded. Includes 72 authored Swedish expansions before deduplication, 61 old Swedish and 61 old English entries, plus context-valid English Speak Quest concepts. The English legacy bank's meanings are now explained in English, not Swedish.
- **Six top-level subjects** and **two relevant subtopics each** (Speaking/Opinions, School/Texts, Society/Fairness, Media/Technology, Life/Relationships, Nature/Future); three difficulties, with at least 30 different words on each level in each language.
- One entry link in **each existing Swedish/English Studio hub** directly to Word Quest/Ordjakten. Hero followed by two primary CTAs: “Fill the gaps” and “Explain a word”. Other exercises and advanced category/level/round-length controls are optional and collapsed. No forced student selection of account or profile.
- **10 / 15 / 20 / 30 different words** in a round when the selected bank contains enough. Topic filters show the actual available count, and a clear notice when fewer words are available.
- **Contextual fill-in**: one complete correct original sentence with a cloze, plus short meaning clue and three plausible candidates preferentially from same category/level. The selected word fills the visible blank; checking shows what fits, why, a real usage example, and the semantic meaning of a wrong choice. The grading is for matching **the authored sentence in context**, not an exhaustive judgment of all grammatically possible responses.
- **Explain a word**: pupil says or types what they think the word means, reveals a concrete definition and actual sentence, and self-reports mastery; **raw typed text is not saved or sent**. No automated evaluation of free text and no false “AI has assessed you”.
- A second *What does it mean?* multiple-choice exercise, mixed practice and mistake revisits remain available by a clearly labeled optional section. Existing capture of objective choice attempts remains unchanged in scope; no new Supabase API or RLS migration.
- Premium responsive ordlab.css: readable hierarchies, natural light/dark palette per grade, keyboard focus, 44px touch targets, progress feedback and reduced-motion support. New combined content, CSS and engine cached in separate version-bumped root (6.12.2-20261130-vocab) and child (5.8.0-wordlab) service workers.

## Why this should help (hypotheses, not proven effects)
Teaching explicit meanings and a real example and then asking learners to recognise and produce a word can promote meaningful retrieval and active use. Short rounds avoid demanding that students read a wall of words; differentiating difficulty creates attainable challenges. Practice after mistakes is formative, not penalty-driven. Unambiguous, concrete contexts are more educational than random distractors. Pupil/teacher validation is still required to establish actual learning improvement and suitability.

## Scope of audit and anti-overclaim
Source-level audit covered both language studio hubs (19 Swedish, 20 English modules), existing vocabulary Word Game, original PACE Word Boost bank, reading/workshop corpus (18 SV and 15 EN books; 279 tasks), language switching and app/profile storage/security boundary. **The 33 reading books and 39 original language modules were reviewed for architecture and metadata but NOT individually reauthored**, and this release does not redesign Mathematics, the parent/mentor dashboard, authentication or Supabase. No signed-in production data were read or changed. Marketing words “best pedagogy” and test totals do not prove measured student outcomes.

## Gates / rollback
1. Review exact GitHub diff and static QA coverage for every term: matching contextual sentence, 3 distinct choices, 10–30 distinct word sessions, vocabulary meanings and same-language UI; no stored private student explanation.
2. Browser acceptance in Chromium + WebKit at narrow mobile and desktop for hub → Word Quest, categories/subcategories, size, difficulty, fill-in, reveal/self-rate, reuse of old stored progress, no sideways scrolling, light/night appearance; also PWA cache presence and actual offline Chromium reload. No claim of physical iPhone Safari/VoiceOver.
3. All five existing GitHub quality jobs and private NP workflow must be green on exact PR HEAD SHA. Then merge; verify successful Pages publication of exact merge SHA and live public new assets/entrypoints. Do NOT ship on a failing check.
4. **Human falsification exercise:** have pupils pick e.g. Media → News and a 10-word round without coaching. Can they identify the category, choose a word from a clue, explain it, see why distractors do not fit, return to where they started, and repeat without support? If they are confused, decrease navigation and revise actual unclear terms. For “Explain”, require two original pupil statements and look for actual correct use weeks later rather than celebrating score or dwell time.
5. **Rollback**: revert the PR/frontend commit, redeploy previous Pages release, validate offline upgrade through existing updater. Never delete or reset old matteos.ordlek.v1, cloud history, mentor links, parent snapshots or grades.

## Follow-up correction addendum · 2026-11-30 · PR #67 pre-release
Scope: current source, not a production or classroom acceptance receipt.

Four review findings were corrected on the same PR branch: language selectors now bind to the visible Swedish or English screen (rather than the last session); open self-explanations remain visible beside the model until self-assessment but are not persisted; the legacy Swedish terms "tydlig" and "representativ" use natural cloze sentences that preserve existing v1 progress keys; and the night-mode E2E test parses actual paired quotation marks. Additional content/browser regression tests now assert those invariants.

The visual treatment now uses separate teal (contextual gaps) and violet (explanation) controls, calm topic accents, and distinctive subject-group cues in both language studio hubs while keeping grade-specific light/dark palettes. The four controlled icon/accent color pair contrasts were calculated independently as 5.65:1 and 5.27:1 (light), 7.41:1 and 6.87:1 (dark). This is contrast arithmetic on selected CSS tokens, not a full WCAG or actual-device audit.

Remaining explicit bounds: the previously inventoried 19 Swedish + 20 English modules and 33 reading texts/279 tasks have NOT all been line-edited or independently assessed for authentic learning effects. The inherited term classification still partly uses simple word-pattern heuristics; every distractor is not manually proven semantically exclusive. The word-gap mode is a three-choice, one-sentence-at-a-time exercise, not free-text grading. No pupil speech or writing is auto-scored. No production pupil accounts, real data, real iPhone Safari/VoiceOver, or physical classroom acceptance were used.

Do not merge until all five regular CI jobs plus private NP pass on the exact final PR HEAD, and the published GitHub Pages result is verified after the merge; otherwise keep HOLD. Roll back by reverting the release commit without deleting the old `matteos.ordlek.v1` history or mentor permissions.

Release-gate clarification: dark theme's pale primary accent buttons require dark foreground ink; a targeted WebKit/Chromium synthetic check now validates that exact computed label color. Full contrast, real devices and all focus states still need human/automated acceptance.

CI finding (2026-11-30): the parent index test initially hardcoded exactly 450 terms, so restoring the two previously discarded legacy terms correctly raised the corpus and exposed a stale test expectation. The updated assertion requires at least 450 terms and complete parity with the runtime bank; the exact last-commit CI result must still be verified before merge.
