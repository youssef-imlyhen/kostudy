# Calculus: Derivatives as Local Linearization Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `calculus-derivatives-as-local-linearization` with a new `local-linearization` lab and four practice questions (`math_derivative_1` to `math_derivative_4`, new category `Calculus`).

In the lab, learners choose a curve (x², √x, sin x, or |x|), tune the slope of a line through one point, and zoom from 1× to 100×. Only the derivative makes miss ÷ Δx approach 0. At the corner of |x|, no slope does.

The neural network lesson already uses gradient × nudge. This lesson concentrates on zooming, how fast the error shrinks, and where linearization fails.

## Files

- `src/data/calculusLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/LocalLinearizationLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All four lesson concepts have at least one question.
- `src/data/questions.ts` — emoji for the `Calculus` category.
- `src/data/curriculumPaths.ts` — added to `local-rules-large-patterns`, before the neural network lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- Headless Chrome completed the lesson at 1280 px and 375 px with no console errors. At each width, 728 lab states matched misses calculated from separate closed-form formulas, with no page overflow, clipped text, or overlapping SVG labels.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
