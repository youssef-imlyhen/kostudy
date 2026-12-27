# Thermodynamics: Heat, Work & Efficiency Limits Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `thermodynamics-heat-work-and-efficiency-limits` with a new `heat-engine` lab and four practice questions (`physics_thermo_1` to `physics_thermo_4`, existing category `Physics`).

In the lab, learners set two temperatures and the work per 1,000 J of heat, then watch an energy flow diagram and an entropy ledger. They find the most work an engine can give, or the least work a heat pump needs, and collect the limits in a table.

The climate lesson covers energy balance for a planet. This lesson adds work, entropy, and the Carnot limit.

## Files

- `src/data/thermodynamicsLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/HeatEngineLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question.
- `src/data/curriculumPaths.ts` — added to `change-through-time`, before the climate lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas. Repository-wide `npm run lint` still reports 105 errors, the same count as before this work.
- Curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- Headless Chrome completed the lesson at 1280 px and 375 px with no console errors. At each width, 58 lab states matched independently calculated entropy totals and limits, with no page overflow, clipped button text, or overlapping diagram labels.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
