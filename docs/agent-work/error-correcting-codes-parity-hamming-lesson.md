# Error-Correcting Codes: Parity Bits & Hamming Distance Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `error-correcting-codes-parity-bits-and-hamming-distance` with a new `error-correction` lab and four practice questions (`info_ecc_1` to `info_ecc_4`, existing category `Information Theory`).

The lab has three experiments: flip bits and see what one parity bit misses, choose codewords on a cube and see when a damaged word can be repaired, and find a wrong bit with the three overlapping checks of the 7-bit Hamming code. Each experiment includes a prediction.

## Files

- `src/data/errorCorrectionLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/ErrorCorrectionLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/errorCorrection.ts` — parity, Hamming distance, nearest codeword, and Hamming encoding and repair used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `uncertainty-information-networks`, after the compression lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files.
- A separate script ran 1,036 checks on the Hamming code (all 16 messages with every one-bit and two-bit error), the main lesson and question figures, and the catalog and concept mappings.
- Headless Chrome used all three experiments and answered all five checkpoints at 1280 px and 375 px: 123 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
