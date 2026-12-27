# Evolutionary Dynamics & Natural Selection Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `evolutionary-dynamics-and-natural-selection` with a new `allele-dynamics` lab and four practice questions (`bio_evo_1` to `bio_evo_4`, existing category `Biology`).

In the lab, learners set genotype survival, the starting share of allele A, and the population size. They predict what selection will do, then compare selection alone with four simulated populations that also have chance. A slider shows births and survivors in any generation.

The existing lesson `selection-changes-populations` covers variation and differential reproduction for one trait. This lesson adds allele frequency, relative fitness, recessive masking, balancing selection, and genetic drift.

## Files

- `src/data/evolutionLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/AlleleDynamicsLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question.
- `src/data/curriculumPaths.ts` — added to `change-through-time`, after `selection-changes-populations`; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new lab, `src/data`, `src/types`, and the changed script. Repository-wide `npm run lint` still reports 105 errors, the same count as before this work.
- The curriculum assertions that run when the app loads pass, and all curriculum path lesson IDs resolve.
- A separate calculation of the selection model confirmed the figures quoted in the lesson: B takes 19 generations to fall from 50% to 10% and 182 more to reach 1%, and the sickle-cell example balances at 15.8%.
- Headless Chrome completed the lesson at 1280 px and 375 px with no console errors, page overflow, clipped lab button text, or overlapping chart labels in the tested states.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
