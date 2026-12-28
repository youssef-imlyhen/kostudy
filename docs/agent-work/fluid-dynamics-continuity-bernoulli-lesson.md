# Fluid Dynamics: Continuity & Bernoulli Principle Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `fluid-dynamics-continuity-and-bernoulli-principle` with a new `fluid-flow` lab and four practice questions (`physics_fluids_1` to `physics_fluids_4`, existing category `Physics`).

The lab has three experiments, each starting with a prediction: squeeze a pipe and compare speeds, track how pressure, motion, and height share the energy of each liter, and choose the hole that sends water farthest from a tank.

The model is steady flow of water without friction, with average speeds across the pipe. The tank is refilled to keep its level steady. Air resistance, viscosity, and turbulence are not modeled.

## Files

- `src/data/fluidDynamicsLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/FluidFlowLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/fluidFlow.ts` — continuity, energy balance, tank jets, and equal-volume water bands used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `structure-invariants-and-release`, after the voltage divider lesson; path description updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files.
- The lesson catalog and question mapping checks report no issues, and all curriculum path lesson IDs resolve.
- A separate script ran 391 number checks: lesson values, continuity and the energy balance across the lab settings, jet distances against a time-step simulation, and equal water volume in each band. The pressure at B stays above air pressure at every lab setting (lowest: 0.19 kPa).
- Headless Chrome completed the lesson at 1280 px, 375 px, and 376 px with reduced motion: 1,358 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
