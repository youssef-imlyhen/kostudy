# Neural Networks & Backpropagation Intuition Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `neural-networks-and-backpropagation-intuition` with a new `backprop-network` step lab and four practice questions (`cs_neural_1` to `cs_neural_4`).

The lab uses one input, two ReLU hidden neurons, one output, no bias terms, and a loss of half the squared error. Learners step through the forward pass, backward pass, and weight update, and can compare each gradient with a measured nudge.

## Files

- `src/data/neuralNetworkLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/BackpropNetworkLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings.
- `src/data/curriculumPaths.ts` — added to `local-rules-large-patterns`.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Runtime curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- The opening gradients match a separate finite-difference calculation. One round takes the loss from 2.00 to 0.22 at learning rate 0.05, and to 6.06 at 0.20.
- Headless Chrome completed the lesson with no console errors. There was no horizontal page overflow at 1280 px or 375 px, and no overlapping or cut-off diagram labels at 1280 px.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Known repository issue

`npm run lint` across the whole repository reports 127 existing problems (105 errors, 22 warnings). The count was the same before and after this work. Lint is not part of `npm run check`.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
