# TCP Congestion Control & Packet Flow Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `tcp-congestion-control-and-packet-flow` with a new `congestion-window` lab and four practice questions (`cs_tcp_1` to `cs_tcp_4`, existing category `Computer Science`).

In the lab, learners set the link capacity, router queue, loss signal (duplicate ACKs or timeout), and number of senders. They predict the next window change one round trip at a time, or run all 40 rounds. One chart shows packets on the link, in the queue, and dropped. Another shows the window over time. A table keeps the latest five full runs.

The model follows the classic Reno rules in whole round trips. The lab note and `tutorBrief` list its limits.

## Files

- `src/data/congestionControlLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/CongestionWindowLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `uncertainty-information-networks`, before the distributed systems lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed files.
- The curriculum assertions that run when the app loads pass, and all curriculum path lesson IDs resolve.
- The simulation code was run separately. It confirmed the window sequences, link use, and round-trip times quoted in the lesson.
- Headless Chrome completed the lesson at 1280 px and 375 px, and at 375 px with reduced motion. There were no console errors, page overflow, clipped lab button text, or chart elements outside the charts in the tested states. Five lab settings gave the expected results.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured. Check that chart labels are readable at 375 px.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
