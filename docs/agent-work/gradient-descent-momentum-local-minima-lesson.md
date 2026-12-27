# Gradient Descent, Momentum & Local Minima Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `gradient-descent-momentum-and-local-minima` with a new `gradient-descent` lab and four practice questions (`cs_descent_1` to `cs_descent_4`, existing category `Computer Science`).

In the lab, learners choose one of three loss curves (bowl, flat stretch, two valleys) and set the start, learning rate, and momentum. They predict where the run will settle, then run it or take single steps. A table splits the next step into push and carry. Another table keeps the latest five runs.

The existing lesson `neural-networks-and-backpropagation-intuition` covers how gradients are calculated. This lesson covers how they are used: step size, overshooting, momentum, local minima, and starting points.

## Files

- `src/data/gradientDescentLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/GradientDescentLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to the end of `local-rules-large-patterns`; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed files. Repository-wide `npm run lint` still reports 105 errors, the same count as before this work.
- The curriculum assertions that run when the app loads pass, and all curriculum path lesson IDs resolve.
- A separate calculation using finite-difference slopes confirmed the step counts, final positions, and valley heights quoted in the lesson.
- Headless Chrome completed the lesson at 1280 px and 375 px, and at 375 px with reduced motion. There were no console errors, page overflow, clipped lab button text, or chart elements outside the chart in the tested states. Ten lab settings gave the expected results.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured. At 375 px, chart labels render at about 8 px, so check that they are readable.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
