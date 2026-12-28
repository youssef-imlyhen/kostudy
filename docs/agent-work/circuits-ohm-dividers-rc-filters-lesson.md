# Circuits: Ohm Law, Voltage Dividers & RC Filters Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `circuits-ohm-law-voltage-dividers-and-rc-filters` with a new `divider-filter` lab and four practice questions (`physics_circuits_1` to `physics_circuits_4`, existing category `Electricity`).

The lab has four experiments: drive a current through a resistor, split a voltage and connect a device, charge or discharge a capacitor, and filter a sine wave.

The lesson follows `circuits-are-constraints-on-flow`, which covers series and parallel circuits. That lesson and its `electric-circuit` lab are unchanged. The model uses ideal parts, a source with no internal resistance, and no load on the filter.

## Files

- `src/data/circuitLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/DividerFilterLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/utils/circuits.ts` — divider, loading, time constant, cutoff, and filter response formulas used by the lab.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question and one checkpoint.
- `src/data/curriculumPaths.ts` — added to `structure-invariants-and-release`, after the existing circuits lesson; path description updated.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-28

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the new and changed source files. The repo-wide `npm run lint` was not run here and has existing errors in other files.
- The lesson catalog and question mapping checks report no issues, and all curriculum path lesson IDs resolve.
- Step-by-step simulation of the RC circuit agrees with the lab formulas for charging and for both filter outputs at 200 Hz, 796 Hz, and 8 kHz.
- Headless Chrome completed the lesson at 1280 px, 375 px, and 376 px with reduced motion: 1,167 checks, no console errors, and no detected overflow, clipping, or overlapping diagram labels.
- Not verified: visual appearance. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
