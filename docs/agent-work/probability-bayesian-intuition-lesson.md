# Probability & Bayesian Intuition Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `probability-and-bayesian-intuition` with a new `bayes-sequence` lab and four practice questions (`stats_intuition_1` to `stats_intuition_4`).

It follows `evidence-changes-belief`, which covers a single test result in a population. This lesson adds conditional probability as area, clue strength as a likelihood ratio, sequential updating, and independent versus repeated evidence.

## Files

- `src/data/probabilityLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/BayesSequenceLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings.
- `src/data/curriculumPaths.ts` — added to `scale-time-thresholds` and `uncertainty-information-networks`.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Runtime curriculum assertions pass, and all curriculum path lesson IDs resolve.
- Headless Chrome completed the lesson with no console errors. Lab updates matched hand calculations (10% → 30.8% → 64.0%), and there was no horizontal page overflow at 375 px.
- Not verified: visual appearance has not been reviewed by a person.

## Known repository issue

`package-lock.json` is out of sync with `package.json` (`@google/genai` 1.10.0 versus ^2.0.1), so `npm ci` fails. Dependencies were installed with `npm install --no-package-lock`; the lockfile was left unchanged.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
