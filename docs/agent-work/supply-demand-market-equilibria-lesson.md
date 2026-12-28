# Supply, Demand & Market Equilibria Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `supply-demand-and-market-equilibria` with a new `market-traders` lab and four practice questions (`econ_market_1` to `econ_market_4`).

In the lab, eight buyers and eight growers each have a personal price limit. Learners set a price, see who trades and who is left out, let the price settle, shift either side, and add a price cap.

The existing foundation lesson `price-is-a-coordination-signal` and its `supply-demand` lab are unchanged. This lesson follows it and adds individual limits, price adjustment, two shifts at once, gains from trade, and price caps.

## Files

- `src/data/marketLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/MarketTradersLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings.
- `src/data/curriculumPaths.ts` — added to `signals-decisions-patterns`, after the foundation price lesson.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- A separate brute-force check confirms that each of the 16 shift combinations in the lab has exactly one whole-dollar equilibrium. It also confirms the main lab figures in the lesson, the first checkpoint, and the numbers in questions 1 and 4.
- Headless Chrome completed the lesson with no console errors. There was no horizontal page overflow or clipped lab text at 1280 px or 375 px. Diagram labels did not overlap or leave the diagram in 96 tested states.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
