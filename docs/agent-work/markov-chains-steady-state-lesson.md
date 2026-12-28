# Markov Chains & Steady-State Distributions Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `markov-chains-and-steady-state-distributions` with a new `markov-chain` lab and four practice questions (`stats_markov_1` to `stats_markov_4`, existing category `Statistics`).

The lab has three experiments: follow a weather chain for ten days from different starts, balance the flow of shared bikes between two places, and test rules that stop a chain from settling or make it remember its start. Each has a prediction.

All shares are calculated exactly from the transition chances, not simulated. The chances are made up. The lab covers chains with two or three states and chances that do not change over time.

## Files

- `src/data/markovLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/MarkovChainLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/markov.ts` — chain steps, share history, and the two-state balance rule used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `uncertainty-information-networks` after the Monte Carlo lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files.
- The lesson catalog and question mapping checks that the app runs at startup report no issues, and all curriculum path lesson IDs resolve.
- A separate script confirmed the main shares and steady states quoted in the lesson and questions.
- Headless Chrome completed the lesson at 1280 px, 375 px, and 376 px with reduced motion: 1,284 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels. An overflowing table on mobile was found and fixed.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
