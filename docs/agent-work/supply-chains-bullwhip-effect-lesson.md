# Supply Chains & The Bullwhip Effect Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `supply-chains-and-the-bullwhip-effect` with a new `supply-chain` lab and four practice questions (`econ_bullwhip_1` to `econ_bullwhip_4`, existing category `Economics`).

The lab has three experiments, each with a prediction: follow one rise in sales through four stages, calm a chain with chance variation in sales, and group or spread the orders of four shops.

## Files

- `src/data/supplyChainLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/SupplyChainLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/supplyChain.ts` — ordering model, sales simulation, and grouped orders used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `growth-feedback-limits` after the predator–prey lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files. Repository-wide `npm run lint` still reports 105 errors, the same count as before this work.
- A script checked the lesson numbers against the model, the first stage against the known variance formula, and all concept, lesson, and answer references.
- Headless Chrome used all three experiments and answered all checkpoints at 1280 px, 375 px, and 376 px with reduced motion: 642 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
