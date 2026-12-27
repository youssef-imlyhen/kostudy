# Cryptography & Public-Key Math Lesson

Project ID: `kostudy`
Status: `verification`
Temperature: `active`

## Scope

Built-in lesson `cryptography-and-public-key-math` with a new `public-key-ring` lab and four practice questions (`cs_crypto_1` to `cs_crypto_4`, category `Cryptography`).

The lab has two parts. In "Find the private key", learners lock a number on a ring of 33 and look for the unlocking power that returns every number. In "Break the lock", they split four public numbers by testing divisors and compare the work needed.

The lesson teaches unpadded RSA with tiny numbers. It says that real systems add random data, use far larger primes, and usually protect a short shared key.

## Files

- `src/data/cryptographyLessons.ts` — lesson content; registered in `src/data/crossDomainLessons.ts`.
- `src/components/lessons/PublicKeyLab.tsx` — lab; registered in `LessonVisual.tsx`, `src/types/lesson.ts`, and the `LessonCreatorScreen.tsx` allowlist.
- `src/data/crossDomainQuestions.ts`, `src/data/questionConceptMap.ts` — questions and concept mappings. All five lesson concepts have at least one question.
- `src/data/curriculumPaths.ts` — added to `boundaries-counterexamples-stability`, after the Big-O lesson.
- `scripts/validate-learning-labs.mjs` — new lab added to the checked file list.

## Verification result — 2026-12-27

- `npm run check` passes (all four validators, type-check, production build). ESLint passes on the changed areas.
- Curriculum assertions report no issues, and all curriculum path lesson IDs resolve.
- A separate script with exact integer arithmetic confirms the lesson's worked examples, the calculated answers to questions 1, 3 and 4, and the primes and private powers of all four lab keys. It also confirms that 7 is the only power from 2 to 9 that returns all 33 numbers.
- Headless Chrome completed the lesson at 1280 px and 375 px with no console errors. In all 240 ring states at each width, there was no page overflow, clipped text, or overlapping number label. All four keys can be broken in the lab.
- Not verified: visual appearance has not been reviewed. The agent could not view the screenshots it captured.

## Next action

Review the lab visually on desktop and mobile, then commit and mark this workstream `shipped`.
