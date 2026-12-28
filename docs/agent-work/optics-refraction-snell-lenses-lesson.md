# Optics: Refraction, Snell Law & Lenses Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `optics-refraction-snell-law-and-lenses` with a new `refraction-lens` lab and four practice questions (`physics_optics_1` to `physics_optics_4`, existing category `Physics`).

The lab has three experiments: bend a ray between two materials, shape a lens and change what surrounds it, and move an object to form a real or virtual image.

The model uses light of one color and typical refractive indexes. “Shape a lens” traces rays through both curved surfaces, so rays near the edge miss the thin-lens focus slightly. “Form an image” uses an ideal thin lens. The lab does not show brightness, color spreading, or diffraction.

## Files

- `src/data/opticsLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/RefractionLensLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/optics.ts` — Snell's law, critical angle, lens formulas, and ray tracing used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `structure-invariants-and-release`, after the eigenvalue lesson; path description updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files. Repository-wide `npm run lint` still reports 105 errors, the same count as before this work.
- The lesson catalog and question mapping checks report no issues, and all curriculum path lesson IDs resolve.
- Traced rays close to the middle of the lens agree with the thin-lens formula. The angles and focal lengths in the practice questions were recalculated separately.
- Headless Chrome completed the lesson at 1280 px and 375 px with the expected lab results, no console errors, and no detected overflow, clipping, or overlapping diagram labels. The first run timed out while loading the first block. The cause was not confirmed; the test cleared storage and reloaded at that point. The next six runs passed, four of them with storage cleared before loading instead.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
