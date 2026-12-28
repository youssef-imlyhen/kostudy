# Information Theory & Shannon Entropy Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `information-theory-and-shannon-entropy` with a new `question-plan` lab and four practice questions (`info_shannon_1` to `info_shannon_4`).

In the lab, learners build a plan of yes/no questions that finds lost keys, then compare its average length with the entropy. There are four sets of chances. The existing lesson `information-is-reduction-in-uncertainty` introduces surprise and entropy by changing symbol weights; this one follows it and covers bits as fair splits, calculating entropy, and the entropy limit.

## Files

- `src/data/informationTheoryLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/QuestionPlanLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings.
- `src/data/curriculumPaths.ts` — added to `uncertainty-information-networks`, after the introductory information lesson.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Load-time curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- A separate brute-force search over all question plans confirms the best averages shown in the lab: 2.00, 1.75, 1.15, and 2.25.
- Headless Chrome completed the lesson with no console errors. There was no horizontal page overflow or clipped lab text at 1280 px or 375 px.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
