# Fourier Intuition: Building Waves from Sine Harmonics Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `fourier-intuition-building-waves-from-sine-harmonics` with a new `harmonic-builder` lab and four practice questions (`math_fourier_1` to `math_fourier_4`, new category `Signal Processing`).

In the lab, learners choose a target (square, sawtooth, or triangle wave) and set the strengths of five harmonics by hand, or follow the exact recipe up to harmonic 49. The lab shows the sum, its spectrum, the mismatch, and the highest point, and can play the wave as a tone.

The existing music lesson already covers whole-number harmonics and tone colour. This lesson concentrates on adding waves, choosing strengths, reading a spectrum, and the spike beside a jump.

## Files

- `src/data/fourierLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/HarmonicBuilderLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All four lesson concepts have at least one question.
- `src/data/questions.ts` — emoji for the `Signal Processing` category.
- `src/data/curriculumPaths.ts` — added to `sound-societies-and-human-wellness`, after the music lesson; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- Headless Chrome completed the lesson at 1280 px and 375 px, with reduced motion on and no console errors. At each width, 36 lab states matched mismatches and highest points calculated by numerical integration, with no page overflow, clipped text, or overlapping SVG labels.
- The tone follows the sliders, stays at or below 0.12 of full scale, and stops when the learner stops it or leaves the step.
- Not verified: visual appearance and how the tone sounds. The agent could not view the screenshots or listen.

## Known related gap

The `music-interactive-wave` step in `src/data/societiesAndWellnessLessons.ts` says "Stack harmonics" but uses the `sound-wave` lab, which has only one sine wave. `harmonic-builder` might suit it better. Not changed here.

## Next action

Review the lab visually on desktop and mobile and listen to the tone, then commit and mark this workstream `shipped`.
