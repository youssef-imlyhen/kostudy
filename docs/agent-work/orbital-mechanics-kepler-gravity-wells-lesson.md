# Orbital Mechanics: Kepler Laws & Gravity Wells Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `orbital-mechanics-kepler-laws-and-gravity-wells` with a new `kepler-orbit` lab and four practice questions (`astronomy_kepler_1` to `astronomy_kepler_4`, existing category `Astronomy`).

The lab has three experiments: trace an ellipse and measure the area swept in one month, compare orbital periods, and launch a probe inside a gravity well.

The model has one fixed star and one small object. It leaves out other planets, air, and relativity. The older `orbit-motion` lab is unchanged. It draws the star at the center of the ellipse, so it was not reused here.

## Files

- `src/data/orbitalMechanicsLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/KeplerOrbitLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/orbitalMechanics.ts` — Kepler's equation, periods, swept areas, and launch energy used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `boundaries-counterexamples-stability`, between the two existing orbit lessons; path description updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files.
- The lesson catalog and question mapping checks report no issues, and all curriculum path lesson IDs resolve.
- Direct integration of the motion agrees with the lab formulas for the turning points and period of a sideways and a tilted launch at 120% of circular speed.
- Headless Chrome completed the lesson at 1280 px, 375 px, and 376 px with reduced motion: 841 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
