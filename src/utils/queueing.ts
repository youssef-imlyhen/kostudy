// One server that works in arrival order, long-run waiting formulas, and a line of stations. Times are in minutes.

export interface Visit {
  arrival: number;
  start: number;
  finish: number;
}

export interface CountStep {
  time: number;
  inside: number;
}

// Arrival times must be in increasing order.
export const serveInOrder = (arrivals: number[], serviceTimes: number[]): Visit[] => {
  let freeAt = 0;
  return arrivals.map((arrival, index) => {
    const start = Math.max(arrival, freeAt);
    freeAt = start + serviceTimes[index];
    return { arrival, start, finish: freeAt };
  });
};

const average = (values: number[]): number =>
  (values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length);

export const averageStay = (visits: Visit[]): number => average(visits.map((visit) => visit.finish - visit.arrival));

export const averageWait = (visits: Visit[]): number => average(visits.map((visit) => visit.start - visit.arrival));

export const countInside = (visits: Visit[], time: number): number =>
  visits.filter((visit) => visit.arrival <= time && time < visit.finish).length;

// Each step holds the number of people inside from its time until the next step.
export const countOverTime = (visits: Visit[], end: number): CountStep[] => {
  const times = [0, ...visits.flatMap((visit) => [visit.arrival, visit.finish])].filter((time) => time < end);
  return [...new Set(times)].sort((a, b) => a - b).map((time) => ({ time, inside: countInside(visits, time) }));
};

// Measured from the count alone, so it can be compared with rate × time.
export const averageInside = (steps: CountStep[], end: number): number =>
  steps.reduce((sum, step, index) => sum + step.inside * ((steps[index + 1]?.time ?? end) - step.time), 0) / end;

export type Variation = 'none' | 'arrivals' | 'both';

// Exact for one server with evenly spaced or fully random (Poisson) arrivals and equal or exponential service times.
const variationFactor: Record<Variation, number> = { none: 0, arrivals: 0.5, both: 1 };

// Average time in line before service starts. The load is the busy share of the server and must be below 1.
export const longRunWait = (serviceTime: number, load: number, variation: Variation): number =>
  variationFactor[variation] * serviceTime * load / (1 - load);

const createRandom = (seed: number) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

const exponential = (random: () => number, mean: number): number => -Math.log(1 - random()) * mean;

// Everyone who arrives before `end`. The same seed gives the same visits, and the day starts with an empty line.
export const simulateArrivals = (serviceTime: number, load: number, variation: Variation, seed: number, end: number): Visit[] => {
  const arrivalRandom = createRandom(seed * 7919);
  const serviceRandom = createRandom(seed * 104729);
  const gap = serviceTime / load;
  const arrivals: number[] = [];
  const serviceTimes: number[] = [];
  let time = variation === 'none' ? 0 : exponential(arrivalRandom, gap);
  while (time < end) {
    arrivals.push(time);
    serviceTimes.push(variation === 'both' ? exponential(serviceRandom, serviceTime) : serviceTime);
    time += variation === 'none' ? gap : exponential(arrivalRandom, gap);
  }
  return serveInOrder(arrivals, serviceTimes);
};

export interface StationFlow {
  capacity: number;
  arriving: number;
  passing: number;
  waiting: number;
}

// Steady flow through stations in a row. All rates are per hour and every pile starts empty.
export const runLine = (demand: number, capacities: number[], hours: number): StationFlow[] => {
  let arriving = demand;
  return capacities.map((capacity) => {
    const passing = Math.min(arriving, capacity);
    const station = { capacity, arriving, passing, waiting: (arriving - passing) * hours };
    arriving = passing;
    return station;
  });
};
