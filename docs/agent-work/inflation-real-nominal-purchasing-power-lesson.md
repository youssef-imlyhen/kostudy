# Inflation, Real vs Nominal Value & Purchasing Power Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `inflation-real-vs-nominal-value-and-purchasing-power` with a new `inflation-basket` lab and four practice questions (`finance_inflation_1` to `finance_inflation_4`, existing category `Finance`).

The lab has three experiments, each starting with a prediction: change three prices and see the cost of a basket react, leave $100 in a drawer while prices rise, and find out what a raise is worth after inflation.

The model uses a fixed basket, steady yearly inflation, and no taxes. The existing `compound-growth` lab shows inflation as one line on a savings chart, and the present value lesson separates inflation from the cost of waiting. This lesson covers how inflation is measured and how to convert amounts between years.

## Files

- `src/data/inflationLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/InflationLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/inflation.ts` — price index, price level, real value, and real change used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `growth-feedback-limits`, after the compound interest lesson; path description updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files.
- The lesson catalog and question mapping checks report no issues, and all curriculum path lesson IDs resolve.
- A separate script ran 13,426 number checks on the lab calculations and the main lesson and question figures.
- Headless Chrome completed the lesson at 1280 px, 375 px, and 376 px with reduced motion: 894 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
