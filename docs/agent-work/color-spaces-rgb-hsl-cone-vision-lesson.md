# Color Spaces, RGB vs HSL & Human Cone Vision Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `color-spaces-rgb-vs-hsl-and-human-cone-vision` with a new `color-space` lab and four practice questions (`vision_cones_1` to `vision_cones_4`, existing category `Visual Perception`).

The lab has three experiments, each with a prediction: mix red, green, and blue light and match a goal color; turn the hue at fixed HSL lightness and measure luminance; and match a yellow lamp with a red and a green lamp so that all cone signals agree.

## Files

- `src/data/colorVisionLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/ColorSpaceLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/colorVision.ts` — RGB/HSL conversion, relative luminance, and cone model (Wyman–Sloan–Shirley fit of the standard observer, Hunt–Pointer–Estévez cone matrix).
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `perception-evidence-action` before `color-is-relational`; path description and outcome updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files. Repository-wide `npm run lint` still fails on errors in other files.
- A script checked the lesson numbers against the model, the load-time curriculum validators, and all concept, path, and answer references: 133 checks, no failures.
- Headless Chrome used all three experiments and answered all checkpoints at 1280 px, 375 px, and 376 px with reduced motion: 414 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels.
- Not verified: visual appearance and the dark theme. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, in light and dark themes, then commit and mark this workstream `shipped`.
