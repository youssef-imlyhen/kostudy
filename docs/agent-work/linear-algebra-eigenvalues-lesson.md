# Linear Algebra: Eigenvalues & Geometric Transformations Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `linear-algebra-eigenvalues-and-geometric-transformations` with a new `eigen-directions` lab and four practice questions (`math_eigen_1` to `math_eigen_4`).

In the lab, learners turn an arrow and look for the directions that a 2×2 matrix keeps on their own line. There are four presets and editable matrix entries. The lesson follows `transformations-reveal-what-stays-the-same`.

## Files

- `src/data/linearAlgebraLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/EigenvectorLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings.
- `src/data/curriculumPaths.ts` — added to `structure-invariants-and-release`, after the introductory transformations lesson.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- All 6,561 matrices the lab can show were checked against a separate direction sweep. Every eigenvector line can be reached with the whole-degree slider.
- Headless Chrome completed the lesson with no console errors, including dragging the arrow. There was no horizontal page overflow or clipped lab text at 1280 px or 375 px. The arrow labels did not overlap or leave the diagram in any preset, tested every 15°.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Known repository issue

`npm run lint` across the whole repository reports 127 existing problems (105 errors, 22 warnings), none in the files for this lesson. Lint is not part of `npm run check`.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
