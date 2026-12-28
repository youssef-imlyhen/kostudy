# Options, Payoffs & Hedging Intuition Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `options-payoffs-and-hedging-intuition` with a new `option-payoff` lab and four practice questions (`finance_option_1` to `finance_option_4`, existing category `Finance`).

The lab has three experiments: move the final share price for one call or put (bought or sold), match four mystery profit lines, and protect a share with a put or a fixed selling price.

The lab shows only the last day of each contract. Premiums are example prices that satisfy put-call parity at a 0% rate. Interest, dividends, fees, taxes, and pricing before expiry are left out. The lesson teaches how the contracts work and gives no financial advice.

## Files

- `src/data/optionPayoffLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/OptionPayoffLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/optionPayoff.ts` — premiums, payoffs, profits, and hedge results used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `scale-time-thresholds`, after the present value lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed files.
- The curriculum assertions that run when the app loads pass, and all curriculum path lesson IDs resolve.
- A separate script confirmed the main numbers in the lesson, tutor brief, and practice questions.
- Headless Chrome completed the lesson at 1280 px and 375 px with the expected lab results, no console errors, and no detected overflow, clipping, or overlapping chart labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
