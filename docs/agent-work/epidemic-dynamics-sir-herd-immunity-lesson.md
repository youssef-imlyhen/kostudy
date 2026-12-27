# Epidemic Dynamics: SIR Models & Herd Immunity Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `epidemic-dynamics-sir-models-and-herd-immunity` with a new `epidemic-sir` lab and four practice questions (`bio_sir_1` to `bio_sir_4`, existing category `Biology`).

The lab has three experiments: run an outbreak and follow it day by day, vaccinate part of the town before the disease arrives, and cut contacts for a limited time.

The model is a standard SIR model of 1,000 people with one first case, even mixing, lasting immunity, and no chance. A vaccine that “protects 80%” makes 80 of every 100 vaccinated people fully immune. The numbers are for teaching and do not describe a real disease.

## Files

- `src/data/epidemicLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/EpidemicSirLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/epidemic.ts` — outbreak simulation, threshold, and final size used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `growth-feedback-limits`, after the predator and prey lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files.
- The lesson catalog check reports no issues, the question mapping check passes when the app loads, and all curriculum path lesson IDs resolve.
- A separate script confirmed the main lab numbers in the lesson, tutor brief, and practice questions. The day-by-day simulation agrees with the final size equation.
- Headless Chrome completed the lesson at 1280 px and 375 px with the expected lab results, no console errors, and no detected overflow, clipping, or overlapping chart labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
