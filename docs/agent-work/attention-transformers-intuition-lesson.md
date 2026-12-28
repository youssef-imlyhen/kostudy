# Attention Mechanism & Transformers Intuition Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `attention-mechanism-and-transformers-intuition` with a new `attention-heads` lab and four practice questions (`cs_attention_1` to `cs_attention_4`, existing category `Computer Science`).

The lab has three experiments: change the query of "bank" and watch its meaning move, find what "it" refers to with and without a mask, and test whether attention notices word order. Each starts with a prediction.

The weights are calculated with softmax from small made-up vectors or hand-set scores. They do not come from a trained model. The lab leaves out score scaling, multiple heads, and normalization; the tutor brief explains this.

## Files

- `src/data/attentionLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/AttentionLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/attention.ts` — dot product, masked softmax, and weighted mix used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to the end of `local-rules-large-patterns`; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files.
- The lesson catalog check and the mapping check for the four new questions report no issues, and all curriculum path lesson IDs resolve.
- A separate script confirmed the main weights and the mix quoted in the lesson.
- Headless Chrome completed the lesson at 1280 px, 375 px, and 376 px with reduced motion: 645 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
