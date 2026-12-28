# Memory Hierarchy: CPU Caches, Locality & Latency Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `memory-hierarchy-cpu-caches-locality-and-latency` with a new `memory-hierarchy` lab and four practice questions (`cs_cache_1` to `cs_cache_4`, existing category `Computer Science`).

The lab has three experiments, each with a prediction: read a grid row by row or column by column and count the misses; give a loop one line more than the cache can hold and compare three ways of working; and see how the L1 hit rate changes the average time of a read, with and without L2 and L3.

## Files

- `src/data/memoryHierarchyLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/MemoryHierarchyLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/memoryHierarchy.ts` — fully associative least-recently-used cache, access patterns, and average access time. Latencies are rounded, typical values (1, 4, 16, and 100 ns).
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `boundaries-counterexamples-stability` after the hash table lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files.
- A script checked the lesson numbers against the model, the load-time curriculum validators, and all concept, path, and answer references: 182 checks, no failures.
- Headless Chrome used all three experiments and answered all checkpoints at 1280 px, 375 px, and 376 px with reduced motion: 450 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels.
- Not verified: visual appearance and the dark theme. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, in light and dark themes, then commit and mark this workstream `shipped`.
