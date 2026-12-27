# Cognitive Biases & Decision Traps Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `cognitive-biases-and-decision-traps` with a new `decision-traps` lab and four practice questions (`psych_bias_1` to `psych_bias_4`).

The lab has four situations. In the first three (opening price, money already spent, wording), learners compare a careful answer with a shortcut answer and find the control that should never move the careful one. The fourth is a hidden-rule puzzle about testing an idea in a way that could prove it wrong.

The size of each shortcut's pull is made up for teaching, and the lab says so.

## Files

- `src/data/decisionBiasLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/DecisionTrapsLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question.
- `src/data/curriculumPaths.ts` — added to `perception-evidence-action`, before `probability-is-not-a-decision`.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas. Repository-wide lint still reports the 127 problems that existed before this work.
- Curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- A separate script confirms that the hidden-rule puzzle has exactly one two-test solution (1, 2, 9 and 6, 4, 2) and no one-test solution. It also confirms the car figures, and the answers to questions 2 and 4.
- Headless Chrome completed the lesson at 1280 px and 375 px with no console errors. In 159 lab states at each width, there was no page overflow, clipped text, or overlapping diagram label. The concept quiz for `sunk-cost` shows its question.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
