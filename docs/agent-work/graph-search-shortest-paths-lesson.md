# Graph Search: BFS, DFS & Shortest Paths Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `graph-search-bfs-dfs-and-shortest-paths` with a new `graph-search` lab and four practice questions (`cs_graph_1` to `cs_graph_4`, existing category `Computer Science`).

In the lab, learners search an eight-place road map with breadth-first, depth-first, or Dijkstra's search. They predict the next place from the waiting list, then compare routes. From A to H, the methods return 3 roads/16 minutes, 5 roads/24 minutes, and 4 roads/8 minutes.

The existing network lesson covers random spread through a network. This lesson covers systematic search and route finding.

## Files

- `src/data/graphSearchLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/GraphSearchLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question.
- `src/data/curriculumPaths.ts` — added to `uncertainty-information-networks`, after the network lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- Headless Chrome completed the lesson at 1280 px and 375 px with no console errors, page overflow, or clipped lab text. The reduced-motion control also works.
- For all seven goals, breadth-first and Dijkstra results matched the best of all enumerated routes, and depth-first results matched a separate recursive search.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
