# Mechanism Design & Auction Theory Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `mechanism-design-and-auction-theory` with a new `auction-rules` lab and four practice questions (`game_auction_1` to `game_auction_4`, existing category `Game Theory`).

The lab has three experiments: compare bids under the second-price and first-price rules, find the best first-price bid against 1, 2, or 4 others, and choose a reserve price as the seller.

The model uses sealed bids, independent private values that are uniform from $0 to $100, and bidders who do not mind risk or work together. An unsold item is worth nothing to the seller. The five example auctions in the seller view were chosen so that both price rules have equal averages without a reserve; the lab says so.

## Files

- `src/data/auctionLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/AuctionRulesLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/auction.ts` — gains, equilibrium bids, sale prices, and average income used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `local-rules-large-patterns`, after the repeated game lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the three new files.
- The lesson catalog and question mapping checks report no issues, and all curriculum path lesson IDs resolve.
- A separate script confirmed the main numbers in the lesson, tutor brief, and practice questions. Simulated auctions agree with the formulas for average gain, average income, and unsold items.
- Headless Chrome completed the lesson at 1280 px and 375 px with the expected lab results, no console errors, and no detected overflow, clipping, or overlapping chart labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
