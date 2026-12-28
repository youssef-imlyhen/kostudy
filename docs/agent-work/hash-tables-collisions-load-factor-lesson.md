# Hash Tables, Collisions & Load Factor Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `hash-tables-collisions-and-load-factor` with a new `hash-table` lab and four practice questions (`cs_hash_1` to `cs_hash_4`, existing category `Computer Science`).

The lab has three experiments: place five words and search for one with chains or linear probing, predict and explore the search cost as a 64-slot table fills, and compare doubling with adding 8 slots at a time.

The cost curves are exact averages for a hash function that makes every slot equally likely. The example tables use repeatable random keys. Deletion is mentioned but not modeled.

## Files

- `src/data/hashTableLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/HashTableLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/hashTable.ts` — letter-sum hash, insertion, search, cost formulas, example tables, and growth used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `boundaries-counterexamples-stability`, between the dynamic programming and database indexing lessons; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files.
- The lesson catalog and question mapping checks report no issues, and all curriculum path lesson IDs resolve.
- A separate script confirmed the slots of all lesson words and the search counts in the lab, matched the cost formulas to 4,000 random tables at each of 11 load levels within 5% (or 0.01 keys at very low cost), and confirmed that doubling stays below 2 copies per key for up to 5,000 keys.
- Headless Chrome completed the lesson at 1280 px, 375 px, and 376 px with reduced motion: 954 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
