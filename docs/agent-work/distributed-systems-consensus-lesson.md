# Distributed Systems & Consensus Intuition Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `distributed-systems-and-consensus-intuition` with a new `consensus-votes` lab and four practice questions (`cs_consensus_1` to `cs_consensus_4`, category `Distributed Systems`).

The lab has two parts. In "Split the network", learners move 3 to 7 servers between two sides and change the number of votes needed to sell a seat. In "Lose the leader", they choose who stored a booking, crash servers, and hold an election.

The lesson teaches crash-tolerant consensus in a simplified Raft style, with one new entry and one election. Terms and Raft's rule about entries from older leaders are mentioned only in the tutor brief.

## Files

- `src/data/distributedSystemsLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/ConsensusLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question.
- `src/data/curriculumPaths.ts` — added to `uncertainty-information-networks`, after the network lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- A separate brute-force script confirms the smallest safe vote count for 3 to 7 servers, that no election loses a booking stored on a majority, and the election results in question 4 and the unconfirmed-booking checkpoint.
- Headless Chrome completed the lesson at 1280 px and 375 px with no console errors. At each width, 405 split states and 256 elections matched independently calculated results, with no page overflow, clipped text, or overlapping SVG labels.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
