# Database Indexing & B-Tree Search Intuition Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `database-indexing-and-b-tree-search` with a new `index-tree` lab and four practice questions (`cs_index_1` to `cs_index_4`, existing category `Computer Science`).

In the lab, learners walk down a three-level B+ tree over 21 orders, search for ranges, and add rows that split pages. They count page reads and writes against a table with no index. A slider then scales the table to one billion rows.

The Big-O lesson covers binary search by counting checks. This lesson counts page reads and adds fan-out, range scans, and write cost.

## Files

- `src/data/databaseIndexLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/IndexTreeLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question.
- `src/data/curriculumPaths.ts` — added to `boundaries-counterexamples-stability`, after the Big-O lesson; path description updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.
- `vite.config.ts` — `src/data/` now builds into its own `curriculum` chunk. This lesson pushed the main chunk past the 2 MiB service worker precache limit, which failed the build.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas. Repository-wide `npm run lint` still reports 105 errors, the same count as before this work.
- Curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- Headless Chrome completed the lesson at 1280 px and 375 px with no console errors, page overflow, clipped button text, or overlapping diagram pages.
- Search results matched the table for every lab task. Inserting each unused number from 1 to 99 produced a valid, balanced tree.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
