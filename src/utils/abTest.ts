// Two-group tests for sign-up rates. Rates and gaps are shares between 0 and 1.

export const THRESHOLD = 0.05;
const Z_THRESHOLD = 1.959964; // two-sided, 5%
const Z_POWER_80 = 0.841621;

export const bell = (z: number): number => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);

// Share of a bell curve below z (Abramowitz and Stegun 26.2.17, error below 0.0000001).
export const shareBelow = (z: number): number => {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const tail = bell(z) * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - tail : tail;
};

// Typical chance gap between two groups that share the same true rate.
export const chanceError = (rateA: number, rateB: number, visitors: number): number => {
  const pooled = (rateA + rateB) / 2;
  return Math.sqrt(2 * pooled * (1 - pooled) / visitors);
};

// The gap that a test must exceed to reach p < 0.05.
export const gapLimit = (rateA: number, rateB: number, visitors: number): number => Z_THRESHOLD * chanceError(rateA, rateB, visitors);

export const pValue = (rateA: number, rateB: number, visitors: number): number => {
  const error = chanceError(rateA, rateB, visitors);
  return error === 0 ? 1 : 2 * shareBelow(-Math.abs(rateB - rateA) / error);
};

export interface Plan {
  limit: number;
  error: number; // spread of the measured gap when the true rates are rateA and rateB
  power: number;
  averageWin: number; // average measured gap among the tests that find the effect
}

// Expects rateB > rateA. Counts only results that point in the right direction.
export const planTest = (rateA: number, rateB: number, visitors: number): Plan => {
  const gap = rateB - rateA;
  const limit = gapLimit(rateA, rateB, visitors);
  const error = Math.sqrt((rateA * (1 - rateA) + rateB * (1 - rateB)) / visitors);
  const z = (limit - gap) / error;
  const power = shareBelow(-z);
  return { limit, error, power, averageWin: gap + error * bell(z) / power };
};

// Visitors per group for 80% power.
export const visitorsNeeded = (rateA: number, rateB: number): number => {
  const pooled = (rateA + rateB) / 2;
  const root = Z_THRESHOLD * Math.sqrt(2 * pooled * (1 - pooled)) + Z_POWER_80 * Math.sqrt(rateA * (1 - rateA) + rateB * (1 - rateB));
  return Math.ceil((root / (rateB - rateA)) ** 2);
};

// Chance of at least one false alarm in independent comparisons without any real effect.
export const anyFalseAlarm = (comparisons: number, threshold = THRESHOLD): number => 1 - (1 - threshold) ** comparisons;

// The Bonferroni rule: share the 5% between all comparisons.
export const sharedThreshold = (comparisons: number): number => THRESHOLD / comparisons;

// Random numbers that carry their state along, so the same state always gives the same results.
const createRandom = (seed: number) => {
  let state = seed;
  return {
    next: (): number => {
      state = (state + 0x6d2b79f5) | 0;
      let value = Math.imul(state ^ (state >>> 15), 1 | state);
      value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    },
    state: (): number => state,
  };
};

export const DAYS = 20;
export const DAILY_VISITORS = 200; // per group
export const SAME_RATE = 0.1;

export interface Day {
  gap: number;
  limit: number;
  p: number;
}

export interface PeekingResults {
  randomState: number;
  tests: number;
  once: number; // false alarms when only the last day counts
  fiveLooks: number; // looking on days 4, 8, 12, 16, and 20
  daily: number;
  latest: Day[];
}

export const startPeeking = (seed: number): PeekingResults => ({ randomState: seed, tests: 0, once: 0, fiveLooks: 0, daily: 0, latest: [] });

// Runs tests of two identical pages and counts how often each way of looking finds a "winner".
export const runPeeking = (results: PeekingResults, count: number): PeekingResults => {
  const random = createRandom(results.randomState);
  const next = { ...results, tests: results.tests + count };
  const signUps = () => {
    let total = 0;
    for (let visitor = 0; visitor < DAILY_VISITORS; visitor += 1) if (random.next() < SAME_RATE) total += 1;
    return total;
  };

  for (let test = 0; test < count; test += 1) {
    let totalA = 0;
    let totalB = 0;
    const days: Day[] = [];
    for (let day = 1; day <= DAYS; day += 1) {
      totalA += signUps();
      totalB += signUps();
      const visitors = day * DAILY_VISITORS;
      const rateA = totalA / visitors;
      const rateB = totalB / visitors;
      days.push({ gap: rateB - rateA, limit: gapLimit(rateA, rateB, visitors), p: pValue(rateA, rateB, visitors) });
    }
    if (days[DAYS - 1].p < THRESHOLD) next.once += 1;
    if (days.some(({ p }, index) => (index + 1) % 4 === 0 && p < THRESHOLD)) next.fiveLooks += 1;
    if (days.some(({ p }) => p < THRESHOLD)) next.daily += 1;
    next.latest = days;
  }
  return { ...next, randomState: random.state() };
};

export interface MetricResults {
  randomState: number;
  tests: number;
  withWinner: number; // tests with at least one p-value below 0.05
  withStrictWinner: number; // the same, with the shared threshold
  latest: number[]; // one p-value per metric
}

export const startMetrics = (seed: number): MetricResults => ({ randomState: seed, tests: 0, withWinner: 0, withStrictWinner: 0, latest: [] });

// Without a real difference, every p-value from 0 to 1 is equally likely.
export const runMetrics = (results: MetricResults, metrics: number, count: number): MetricResults => {
  const random = createRandom(results.randomState);
  let { withWinner, withStrictWinner, latest } = results;
  for (let test = 0; test < count; test += 1) {
    latest = Array.from({ length: metrics }, random.next);
    if (latest.some((p) => p < THRESHOLD)) withWinner += 1;
    if (latest.some((p) => p < sharedThreshold(metrics))) withStrictWinner += 1;
  }
  return { randomState: random.state(), tests: results.tests + count, withWinner, withStrictWinner, latest };
};
