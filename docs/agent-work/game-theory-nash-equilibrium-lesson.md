# Game Theory & Nash Equilibrium in Daily Decisions Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `game-theory-and-nash-equilibrium-in-daily-decisions` with a new `payoff-matrix` lab and four practice questions (`game_nash_1` to `game_nash_4`).

The lab has four two-player situations: a dilemma, a coordination game, a volunteer game, and hide and seek. Learners test one player's switch at a time, reveal best replies, and add a cost to the second choice. It covers one round with fixed choices; repeated play stays in `cooperation-depends-on-the-game-being-repeated`.

## Files

- `src/data/gameTheoryLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/PayoffMatrixLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings.
- `src/data/curriculumPaths.ts` — added to `local-rules-large-patterns`, before the repeated-game lesson.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Runtime curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- A separate brute-force solver confirms the equilibria in all four lab situations and in questions 3 and 4. In the kitchen, a cost of 2 creates ties and a cost of 3 is the smallest that leaves only Clean / Clean.
- Headless Chrome completed the lesson with no console errors. There was no horizontal page overflow or clipped control text at 1280 px or 375 px.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Known repository issue

`npm run lint` across the whole repository reports 127 existing problems (105 errors, 22 warnings), the same count recorded before this work. Lint is not part of `npm run check`.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
