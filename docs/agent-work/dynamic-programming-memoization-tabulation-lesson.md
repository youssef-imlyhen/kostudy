# Dynamic Programming: Memoization vs Tabulation Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `dynamic-programming-memoization-vs-tabulation` with a new `memo-table` lab and four practice questions (`cs_dp_1` to `cs_dp_4`, existing category `Computer Science`).

In the lab, learners pay an amount with the fewest coins using plain recursion, memoization, and tabulation. They predict whether each memoized question needs work or a look-up, predict each table cell, and compare how many answers each method works out. The second problem (pay 8 with coins 2 and 4) shows memoization skipping amounts that the table fills.

## Files

- `src/data/dynamicProgrammingLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/MemoTableLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `boundaries-counterexamples-stability`, after the Big-O lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed code files.
- The curriculum assertions that run when the app loads pass, and all curriculum path lesson IDs resolve.
- A separate script confirmed the work counts (plain, memoized, table): 24, 7, 7 for paying 6 with coins 1, 3, 4; 12, 5, 9 for paying 8 with coins 2, 4. It also confirmed the 20,736 figure and the numbers in questions 1, 2, and 4.
- Headless Chrome completed the lesson at 1280 px and 375 px, and at 375 px with reduced motion, with no console errors or page overflow. Wrong predictions never advanced the lab.
- The first browser run found the "Memoization" button label clipped at 375 px. The method buttons now stack on small screens, and chart text was enlarged (smallest is about 11.6 px at 375 px). No chart labels or shapes overlap in the finished states.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
