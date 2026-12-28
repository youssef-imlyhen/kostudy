# Queueing Theory: Little Law & Bottlenecks Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `queueing-theory-littles-law-and-bottlenecks` with a new `queue-flow` lab and four practice questions (`cs_queue_1` to `cs_queue_4`, existing category `Computer Science`).

The lab has three experiments: compare each person's time inside with the number of people inside, predict and explore the wait at different loads, and place two helpers in a three-station kitchen.

The wait curve uses exact long-run formulas for one server. Single days are simulated from an empty line with repeatable random numbers. The kitchen uses steady flow rates, not single orders.

## Files

- `src/data/queueingLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/QueueFlowLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/queueing.ts` — service in arrival order, wait formulas, day simulation, and station flow used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `uncertainty-information-networks`, before the TCP lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files.
- The lesson catalog and question mapping checks report no issues, and all curriculum path lesson IDs resolve.
- A separate script confirmed Little's law for all 12 arrival and service settings in the lab, matched long simulations to the wait formulas within 5%, and confirmed the kitchen outputs for every placement of the helpers at 70 orders per hour.
- Headless Chrome completed the lesson at 1280 px, 375 px, and 376 px with reduced motion: 1,131 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
