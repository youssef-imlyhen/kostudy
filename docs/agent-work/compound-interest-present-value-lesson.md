# Compound Interest, Discounting & Present Value Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `compound-interest-discounting-and-present-value` with a new `present-value` lab and four practice questions (`finance_pv_1` to `finance_pv_4`, category `Finance`).

The lab has two parts. In "Move one payment", learners view one $1,000 payment from any year between 0 and 20. In "Compare three offers", they change the discount rate and compare the net present value of three offers that each cost $4,000.

Two finance lessons already cover deposits, inflation, and contribution timing with the `compound-growth` lab. This lesson reviews compounding briefly and concentrates on discounting, present value, and net present value.

## Files

- `src/data/presentValueLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/PresentValueLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question.
- `src/data/curriculumPaths.ts` — added to `scale-time-thresholds`, after the contribution timing lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- A separate script recalculates the main figures in the lesson and questions, and the break-even and crossover rates in the tutor brief.
- Headless Chrome completed the lesson at 1280 px and 375 px with no console errors. At each width, 504 payment states and 93 offer states matched independently calculated results, with no page overflow, clipped text, or overlapping SVG labels.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
