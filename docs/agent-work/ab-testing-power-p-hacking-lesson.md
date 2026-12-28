# A/B Testing, Statistical Power & P-Hacking Traps Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `ab-testing-statistical-power-and-p-hacking-traps` with a new `ab-test` lab and four practice questions (`stats_abtest_1` to `stats_abtest_4`, existing category `Statistics`).

The lab has four experiments, each with a prediction: judge a gap with a p-value, see how often a test finds a real improvement, check a test of identical pages every day, and compare many measures at once. The last two run simulated tests, up to 10,000.

The existing central limit theorem lesson covers standard error, and the causal inference lesson covers random assignment. This lesson builds on both.

## Files

- `src/data/abTestingLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/AbTestLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/abTest.ts` — p-values, power, sample size, and the two simulations used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to the end of `uncertainty-information-networks`; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files. Repository-wide `npm run lint` still reports 105 errors, the same count as before this work.
- A separate visitor-by-visitor simulation of 4,000 tests agreed with the power (31% against 30%) and the average winning gap (3.6 points) in the lesson. 20,000 simulated tests of identical pages gave 5.0% false winners with one look, 13.8% with five looks, and 24.5% with daily looks.
- Headless Chrome used all four experiments and answered all five checkpoints at 1280 px and 375 px: 235 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
