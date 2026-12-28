// Steady flow of water without friction: continuity, Bernoulli's principle, and jets from a tank.

const GRAVITY = 9.81; // m/s²

// Area of a round pipe in cm², from its diameter in cm.
export const pipeArea = (diameter: number): number => Math.PI * diameter ** 2 / 4;

// Liters per second, from an area in cm² and a speed in m/s.
export const flowRate = (area: number, speed: number): number => area * speed / 10;

// The same flow passes both sections, so area × speed is equal.
export const speedAfter = (speed: number, diameter: number, nextDiameter: number): number =>
  speed * (diameter / nextDiameter) ** 2;

// Energy in one liter of water, in joules. For pressure, 1 kPa is the same as 1 J per liter.
export interface EnergyBudget {
  pressure: number;
  motion: number;
  height: number;
  total: number;
}

const motionEnergy = (speed: number): number => speed ** 2 / 2;
const heightEnergy = (height: number): number => GRAVITY * height;

export const budgetAtStart = (pressure: number, speed: number): EnergyBudget => {
  const motion = motionEnergy(speed);
  return { pressure, motion, height: 0, total: pressure + motion };
};

// Bernoulli: the total stays the same, so pressure is what motion and height leave over.
export const budgetAfter = (start: EnergyBudget, speed: number, rise: number): EnergyBudget => {
  const motion = motionEnergy(speed);
  const height = heightEnergy(rise);
  return { pressure: start.total - motion - height, motion, height, total: start.total };
};

export interface Jet {
  depth: number;
  speed: number;
  fallTime: number;
  distance: number;
}

// A small hole in the side of an open tank that stands on the ground. Lengths in meters.
export const jetFromTank = (level: number, hole: number): Jet => {
  const depth = level - hole;
  const speed = Math.sqrt(2 * GRAVITY * depth);
  const fallTime = Math.sqrt(2 * hole / GRAVITY);
  return { depth, speed, fallTime, distance: speed * fallTime };
};

// Height of the jet above the ground after it has moved sideways by the given distance.
export const jetHeight = (jet: Jet, hole: number, sideways: number): number =>
  hole - GRAVITY * (sideways / jet.speed) ** 2 / 2;

export const WIDE_DIAMETER = 10; // cm
export const PIPE_LENGTH = 1.2; // m
const TAPER_START = 0.3;
const TAPER_LENGTH = 0.1;
const SLICES = 240;

// Diameter along a pipe with a different middle part: wide, taper, middle, taper, wide.
export const diameterAt = (x: number, middle: number): number => {
  const fromEnd = Math.min(x, PIPE_LENGTH - x);
  const share = Math.min(1, Math.max(0, (fromEnd - TAPER_START) / TAPER_LENGTH));
  return WIDE_DIAMETER + (middle - WIDE_DIAMETER) * share;
};

// Splits the water in the pipe into bands of equal volume and returns every second one as [start, end] in meters.
// The offset, in liters, moves the bands along the pipe.
export const waterBands = (middle: number, bandLiters: number, offset: number): [number, number][] => {
  const step = PIPE_LENGTH / SLICES;
  const filled = [0];
  for (let slice = 0; slice < SLICES; slice += 1) {
    // cm² × m is 0.1 liters.
    filled.push(filled[slice] + pipeArea(diameterAt((slice + 0.5) * step, middle)) * step / 10);
  }
  const total = filled[SLICES];
  const positionOf = (liters: number): number => {
    if (liters <= 0) return 0;
    if (liters >= total) return PIPE_LENGTH;
    const next = filled.findIndex((volume) => volume >= liters);
    return (next - 1 + (liters - filled[next - 1]) / (filled[next] - filled[next - 1])) * step;
  };

  const bands: [number, number][] = [];
  const period = 2 * bandLiters;
  for (let start = offset % period - period; start < total; start += period) {
    if (start + bandLiters > 0) bands.push([positionOf(start), positionOf(start + bandLiters)]);
  }
  return bands;
};
