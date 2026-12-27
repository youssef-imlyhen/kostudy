# Causal Inference & Confounding Variables Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `causal-inference-and-confounding-variables` with a new `confounding-split` lab and four practice questions (`stats_causal_1` to `stats_causal_4`, existing category `Statistics`).

In the lab, learners guess whether tutoring helps, then split the totals by students' starting point. The opening numbers show a 14-point loss in the totals and a 10-point gain inside each group. Learners then change who joins, change the real effect, or let a coin decide.

The existing Bayesian lesson covers updating beliefs from evidence. This lesson covers when a comparison supports a causal claim.

## Files

- `src/data/causalInferenceLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/ConfoundingLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question.
- `src/data/curriculumPaths.ts` — added to `perception-evidence-action`, after `evidence-changes-belief`; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- Headless Chrome completed the lesson at 1280 px and 375 px with no console errors, page overflow, or clipped or overlapping lab text.
- A separate calculation confirmed the opening totals, whole-number pass counts at every slider setting, and matching gaps whenever both groups join at the same rate.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
