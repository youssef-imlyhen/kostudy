# Voting Systems & Arrow Impossibility Theorem Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `voting-systems-and-arrow-impossibility-theorem` with a new `voting-rules` lab and four practice questions (`game_voting_1` to `game_voting_4`, existing category `Game Theory`).

The lab has three experiments: count the same ballots with four rules, explore a majority cycle and the order of votes, and move a third option to test Arrow's conditions.

The model uses three options, complete rankings without ties, and honest voters. Equal first-choice counts are separated by second-choice counts. The conditions table in the lab is fixed text for each rule; it is not calculated from the ballots on screen.

## Files

- `src/data/votingLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/VotingRulesLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/voting.ts` — first-choice, runoff, points, and head-to-head counting used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `local-rules-large-patterns`, after the auction lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files. The repo-wide `npm run lint` was not run.
- The lesson catalog and question mapping checks report no issues, and all curriculum path lesson IDs resolve.
- A separate script tested every set of ballots for 2 to 5 voters. The results match the conditions table in the lab for all five rules. It also confirmed the main vote counts in the lesson and practice questions.
- Headless Chrome completed the lesson at 1280 px, 375 px, and 376 px with reduced motion: 2,802 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
