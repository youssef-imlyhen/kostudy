# Algorithms & Big-O Visualized Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `algorithms-and-big-o-visualized` with a new `big-o-growth` step lab and four practice questions (`cs_bigo_1` to `cs_bigo_4`).

It follows `efficiency-is-how-work-scales`, which introduces input size and work growth using the sorting lab. This lesson adds worst-case step counts, the doubling test, halving search, and dominant terms in Big-O notation.

## Files

- `src/data/algorithmLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/BigOGrowthLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings.
- `src/data/curriculumPaths.ts` — added to `boundaries-counterexamples-stability`.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Runtime curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- Headless Chrome completed the lesson with no console errors. All 16 procedure and size combinations stopped at the expected step count. Play, replay, back, and reduced-motion controls worked. There was no horizontal page overflow at 1280 px or 375 px.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Known repository issue

`npm run lint` across the whole repository reports 127 existing problems (105 errors, 22 warnings). The count was the same before and after this work. Lint is not part of `npm run check`.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
