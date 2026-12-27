# Central Limit Theorem & Sampling Distributions Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `central-limit-theorem-and-sampling-distributions` with a new `sampling-distribution` lab and four practice questions (`stats_clt_1` to `stats_clt_4`, existing category `Statistics`).

In the lab, learners choose one of three patterns of café waits and a sample size of 1, 4, 16, or 64. They set a range that should catch 95% of the averages, then draw 1 to 1,000 samples at a time, up to 10,000. One chart shows single waits and the latest sample. The other shows the averages on the same scale. A bell curve can be shown after 100 samples. A table compares the center and spread with theory.

The existing lesson `monte-carlo-simulation-and-random-walks` covers sampling error in estimated chances. This lesson covers averages: sampling distributions, standard error, the bell shape, the two-standard-error range, and bias that a larger sample does not fix.

## Files

- `src/data/samplingDistributionLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/SamplingDistributionLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to the end of `uncertainty-information-networks`; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed files. Repository-wide `npm run lint` still reports 105 errors, the same count recorded before this work; none are in the new files.
- The curriculum assertions that run when the app loads pass, and all curriculum path lesson IDs resolve.
- Exact distributions, calculated separately, confirmed the 2.15 average, the 2.34 standard deviation, and the standard errors in the lesson. For samples of 4, 16, and 64, the two-standard-error range holds 95.4% to 96.0% of averages in all three patterns.
- Headless Chrome completed the lesson at 1280 px and 375 px with no console errors, page overflow, clipped lab button text, or overlapping chart labels in the tested states. In all 12 lab settings, 10,000 samples matched the theoretical center and spread within the test limits.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured. At 375 px, chart labels render at about 8 px, so check that they are readable.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
