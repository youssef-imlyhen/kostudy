# Floating-Point Numbers & Precision Pitfalls Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `floating-point-numbers-and-precision-pitfalls` with a new `floating-point` lab and four practice questions (`cs_float_1` to `cs_float_4`, existing category `Computer Science`).

In the lab, learners choose 4, 8, 24, or 53 significant bits and run three experiments: store one number, add 0.1 or 0.25 up to 40 times, and add 0.3 to a big number before subtracting the big number again. They predict the result in the first and third experiments.

The lab uses exact BigInt fractions and rounds to nearest, ties to even. It has no exponent limits, so it does not show overflow, underflow, infinity, or NaN.

## Files

- `src/data/floatingPointLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/FloatingPointLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/floatingPoint.ts` — exact fractions, rounding, and decimal output used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `boundaries-counterexamples-stability`, before the cryptography lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed files.
- The curriculum assertions that run when the app loads pass, and all curriculum path lesson IDs resolve.
- The rounding code matched JavaScript double and single precision in 60,000 randomized comparisons.
- Headless Chrome completed the lesson at 1280 px and 375 px, and at 375 px with reduced motion, with the expected lab results, no console errors, and no detected overflow, clipping, or overlapping chart labels.
- The first browser run failed at the lab step with the lab missing from the page. The cause was not found. Every later run passed.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
