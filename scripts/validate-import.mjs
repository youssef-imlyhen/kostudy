import assert from 'node:assert/strict';
import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const importTsPath = path.resolve('src/utils/import.ts');
const tmpMjsPath = path.resolve('src/utils/.validate-import.tmp.mjs');

const source = await readFile(importTsPath, 'utf8');
const transpiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
});

await writeFile(tmpMjsPath, transpiled.outputText, 'utf8');

try {
  const { parseAndValidate } = await import(pathToFileURL(tmpMjsPath).href);

  // 1. JSON: single-answer multiple-choice
  const singleJson = parseAndValidate(
    JSON.stringify([
      {
        type: 'multiple-choice',
        category: 'Hangul',
        difficulty: 'easy',
        question: 'Which letter is ㄱ?',
        options: ['g/k', 'n', 'd/t'],
        correctAnswer: 'g/k',
        explanation: 'ㄱ represents g/k.',
      },
    ]),
    'json',
  );
  assert.equal(singleJson.errors.length, 0);
  assert.equal(singleJson.validQuestions.length, 1);

  // 2. JSON: multi-answer multiple-choice (Issue #11)
  const multiJson = parseAndValidate(
    JSON.stringify([
      {
        type: 'multiple-choice',
        category: 'Hangul',
        difficulty: 'medium',
        question: 'Select all basic vowels.',
        options: ['ㅏ', 'ㄱ', 'ㅓ', 'ㄴ'],
        correctAnswer: ['ㅏ', 'ㅓ'],
        explanation: 'ㅏ and ㅓ are basic vowels.',
      },
    ]),
    'json',
  );
  assert.equal(multiJson.errors.length, 0);
  assert.equal(multiJson.validQuestions.length, 1);
  assert.deepEqual(multiJson.validQuestions[0].correctAnswer, ['ㅏ', 'ㅓ']);

  // 3. JSON: empty correctAnswer array rejected
  const emptyArrayJson = parseAndValidate(
    JSON.stringify([
      {
        type: 'multiple-choice',
        category: 'Hangul',
        difficulty: 'easy',
        question: 'Empty answers',
        options: ['A', 'B'],
        correctAnswer: [],
        explanation: 'Should fail.',
      },
    ]),
    'json',
  );
  assert.equal(emptyArrayJson.validQuestions.length, 0);
  assert.ok(emptyArrayJson.errors.some((e) => e.includes('cannot be empty')));

  // 4. JSON: multi-answer with option mismatch rejected
  const badItemJson = parseAndValidate(
    JSON.stringify([
      {
        type: 'multiple-choice',
        category: 'Hangul',
        difficulty: 'easy',
        question: 'Invalid answer item',
        options: ['A', 'B'],
        correctAnswer: ['A', 'C'],
        explanation: 'Should fail.',
      },
    ]),
    'json',
  );
  assert.equal(badItemJson.validQuestions.length, 0);
  assert.ok(badItemJson.errors.some((e) => e.includes("must match one of the 'options'")));

  // 5. JSON: non-string element in correctAnswer array rejected
  const nonStringItemJson = parseAndValidate(
    JSON.stringify([
      {
        type: 'multiple-choice',
        category: 'Hangul',
        difficulty: 'easy',
        question: 'Non-string item',
        options: ['A', 'B'],
        correctAnswer: ['A', 42],
        explanation: 'Should fail.',
      },
    ]),
    'json',
  );
  assert.equal(nonStringItemJson.validQuestions.length, 0);
  assert.ok(nonStringItemJson.errors.some((e) => e.includes('must be strings')));

  // 6. CSV: semicolon-separated multi-answer multiple-choice
  const csvMultiSemicolon = [
    'type,category,difficulty,question,options,correctAnswer,explanation',
    'multiple-choice,Grammar,medium,Select particles,"은; 는; 가; 먹다","은; 는",Topic markers.',
  ].join('\n');
  const csvRes1 = parseAndValidate(csvMultiSemicolon, 'csv');
  assert.equal(csvRes1.errors.length, 0);
  assert.equal(csvRes1.validQuestions.length, 1);
  assert.deepEqual(csvRes1.validQuestions[0].correctAnswer, ['은', '는']);

  // 7. CSV: JSON-array multi-answer multiple-choice
  const csvMultiJson = [
    'type,category,difficulty,question,options,correctAnswer,explanation',
    'multiple-choice,Grammar,medium,Select particles,"[""은"",""는"",""먹다""]","[""은"",""는""]",Topic markers.',
  ].join('\n');
  const csvRes2 = parseAndValidate(csvMultiJson, 'csv');
  assert.equal(csvRes2.errors.length, 0);
  assert.equal(csvRes2.validQuestions.length, 1);
  assert.deepEqual(csvRes2.validQuestions[0].correctAnswer, ['은', '는']);

  // 8. CSV: literal semicolon inside a single valid option stays a string
  const csvLiteralSemi = [
    'type,category,difficulty,question,options,correctAnswer,explanation',
    'multiple-choice,Vocab,easy,Match exact,"[""a; b"",""c""]","a; b",Literal option.',
  ].join('\n');
  const csvRes3 = parseAndValidate(csvLiteralSemi, 'csv');
  assert.equal(csvRes3.errors.length, 0);
  assert.equal(csvRes3.validQuestions[0].correctAnswer, 'a; b');

  console.log('validate-import: all 8 import contract checks passed.');
} finally {
  await rm(tmpMjsPath, { force: true });
}
