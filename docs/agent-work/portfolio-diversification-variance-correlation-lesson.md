# Portfolio Diversification, Variance & Correlation Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `portfolio-diversification-variance-and-correlation` with a new `portfolio-mix` lab and four practice questions (`finance_portfolio_1` to `finance_portfolio_4`, existing category `Finance`).

The lab has three experiments, each with a prediction: mix two equally risky funds and change their correlation; move money from a calm fund to a bold one and watch the average and the risk; and add up to 50 stocks to find the shared risk that stays.

All returns, risks, and correlations are invented and treated as known. Costs, taxes, and estimation error are left out. The lesson teaches how risks combine and gives no financial advice.

## Files

- `src/data/portfolioLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/PortfolioMixLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/portfolioRisk.ts` — risk and average of a mix, lowest-risk share, eight invented years with an exact correlation, and the risk of equal stocks.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `scale-time-thresholds` after the options lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed files in `src/`. The repository-wide `npm run lint` already failed before this work (105 errors in other files).
- A script checked the lesson numbers against independent calculations, the load-time curriculum validators, and all concept, path, and answer references: 244 checks, no failures.
- Headless Chrome used all three experiments and answered all checkpoints at 1280 px, 375 px, and 376 px with reduced motion: 648 checks, no console errors, and no detected overflow, clipping, or overlapping chart labels.
- Not verified: visual appearance and the dark theme. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, in light and dark themes, then commit and mark this workstream `shipped`.
