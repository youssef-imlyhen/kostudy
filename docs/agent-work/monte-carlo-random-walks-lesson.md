# Monte Carlo Simulation & Random Walks Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `monte-carlo-simulation-and-random-walks` with a new `random-walk` lab and four practice questions (`stats_montecarlo_1` to `stats_montecarlo_4`, existing category `Statistics`).

In the lab, learners set the number of steps and the chance of an upward step. They predict how many walks touch +10, then add 1 to 1,000 walks at a time, up to 10,000. One chart shows the latest walks, and the other shows the estimate settling. The exact answer can be shown after 100 walks. A table compares the average end and typical distance with theory.

The existing lesson `evolutionary-dynamics-and-natural-selection` shows genetic drift with simulated populations. This lesson covers simulation as a method: estimates, sampling error, random walk spread, drift, and wrong assumptions.

## Files

- `src/data/monteCarloLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/RandomWalkLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to the end of `uncertainty-information-networks`; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new lab and the changed files. Repository-wide `npm run lint` still reports 105 errors, the same count as before this work.
- The curriculum assertions that run when the app loads pass, and all curriculum path lesson IDs resolve.
- Separate calculations confirmed the 32.0% and 18.4% figures for 100 fair steps, and that the 1 ÷ √runs range holds at least 95% of the time for the lab's chances at the run counts tested. A simulation confirmed that streaks raise the 2% in `stats_montecarlo_4`.
- Headless Chrome completed the lesson at 1280 px and 375 px with no console errors, page overflow, clipped lab button text, or overlapping chart labels in the tested states. In all nine lab settings, the exact answer matched the separate calculation and 10,000 walks came within 1.5 points of it.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured. At 375 px, chart labels render at about 8 px, so check that they are readable.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
