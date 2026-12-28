// A small cache that drops the line used longest ago, two access patterns, and the average time of a read.

export interface CacheRun {
  // One entry per read: was the line already in the cache?
  hits: boolean[];
  // The cached lines after each read, from used longest ago to used last.
  contents: number[][];
  misses: number;
}

// Each read names the cache line that it needs. The cache is fully associative and starts empty.
export const runCache = (lines: number[], capacity: number): CacheRun => {
  let cached: number[] = [];
  const hits: boolean[] = [];
  const contents: number[][] = [];
  for (const line of lines) {
    hits.push(cached.includes(line));
    cached = [...cached.filter((other) => other !== line), line].slice(-capacity);
    contents.push(cached);
  }
  return { hits, contents, misses: hits.filter((hit) => !hit).length };
};

// A grid of numbers in which every row fills exactly one cache line.
export const GRID_SIZE = 8;

export type GridOrder = 'rows' | 'columns';

export interface GridRead {
  row: number;
  column: number;
}

export const gridReads = (order: GridOrder): GridRead[] =>
  Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => {
    const outer = Math.floor(index / GRID_SIZE);
    const inner = index % GRID_SIZE;
    return order === 'rows' ? { row: outer, column: inner } : { row: inner, column: outer };
  });

export const LOOP_CAPACITY = 8;
export const LOOP_ROUNDS = 5;

// Start over each round, turn around at each end, or finish all rounds with one cache-sized portion at a time.
export type LoopPattern = 'restart' | 'turn' | 'portions';

export interface LoopRead {
  round: number;
  line: number;
}

export const loopReads = (lineCount: number, pattern: LoopPattern): LoopRead[] => {
  const lines = Array.from({ length: lineCount }, (_, line) => line);
  const rounds = Array.from({ length: LOOP_ROUNDS }, (_, round) => round);
  if (pattern === 'portions') {
    const portions = [lines.slice(0, LOOP_CAPACITY), lines.slice(LOOP_CAPACITY)];
    return portions.flatMap((portion) => rounds.flatMap((round) => portion.map((line) => ({ round, line }))));
  }
  return rounds.flatMap((round) => {
    const order = pattern === 'turn' && round % 2 === 1 ? [...lines].reverse() : lines;
    return order.map((line) => ({ round, line }));
  });
};

// Rounded, typical times until the value arrives, counted from the start of the read.
export const L1_TIME = 1;
export const L2_TIME = 4;
export const L3_TIME = 16;
export const MEMORY_TIME = 100;
// Share of the reads arriving at L2 or L3 that are found there.
export const LOWER_HIT_RATE = 0.8;

export type CacheSetup = 'one' | 'three';

export interface LevelLoad {
  name: string;
  nanoseconds: number;
  // Share of all reads that are answered here, from 0 to 1.
  readShare: number;
  // Share of the total time spent on these reads, from 0 to 1.
  timeShare: number;
}

export const readProfile = (l1HitPercent: number, setup: CacheSetup): { average: number; levels: LevelLoad[] } => {
  const missed = (100 - l1HitPercent) / 100;
  const lower = setup === 'three'
    ? [
      { name: 'L2', nanoseconds: L2_TIME, readShare: missed * LOWER_HIT_RATE },
      { name: 'L3', nanoseconds: L3_TIME, readShare: missed * (1 - LOWER_HIT_RATE) * LOWER_HIT_RATE },
      { name: 'Memory', nanoseconds: MEMORY_TIME, readShare: missed * (1 - LOWER_HIT_RATE) ** 2 },
    ]
    : [{ name: 'Memory', nanoseconds: MEMORY_TIME, readShare: missed }];
  const levels = [{ name: 'L1', nanoseconds: L1_TIME, readShare: l1HitPercent / 100 }, ...lower];
  const average = levels.reduce((sum, level) => sum + level.readShare * level.nanoseconds, 0);
  return { average, levels: levels.map((level) => ({ ...level, timeShare: level.readShare * level.nanoseconds / average })) };
};
