# Compression: Huffman Coding & Prefix Trees Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `compression-huffman-coding-and-prefix-trees` with a new `huffman-tree` lab and four practice questions (`info_huffman_1` to `info_huffman_4`, existing category `Information Theory`).

In the lab, learners choose one of four messages and join groups of letters into a code tree. They compare the total bits with same-length codes and the entropy limit, then decode the message one bit at a time.

The existing lesson `information-theory-and-shannon-entropy` covers the entropy limit. This lesson follows it and covers how to build a code: unequal code lengths, the prefix rule, tree paths, Huffman's joining rule, and its limits.

## Files

- `src/data/compressionLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/HuffmanTreeLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `uncertainty-information-networks`, after the Shannon entropy lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed code files.
- The curriculum assertions that run when the app loads pass, and all curriculum path lesson IDs resolve.
- A separate brute-force search over all code trees confirmed the best totals: BANANA 9, CAUCASUS 16, MISSISSIPPI 21, SLEEPLESSNESS 27. It also confirmed the other checked numbers and code sets in the lesson and questions.
- Headless Chrome completed the lesson at 1280 px and 375 px with no console errors, page overflow, or clipped button text. All four messages decoded correctly.
- The first browser run found tree labels overlapping letter boxes. The spacing was changed, and no overlaps remain in the tested trees, including every join order for MISSISSIPPI at 375 px.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured. The smallest chart labels render at about 11 px at 375 px.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
