// Ideal low-voltage circuits. Every function uses base units: volts, amperes, ohms, farads, seconds, and hertz.

export const current = (voltage: number, resistance: number): number => voltage / resistance;

export const parallel = (a: number, b: number): number => a * b / (a + b);

export interface Divider {
  output: number;
  // The output with nothing connected to it.
  unloadedOutput: number;
  sourceCurrent: number;
}

// The load is connected across the lower resistor. Null means nothing is connected.
export const divide = (input: number, upper: number, lower: number, load: number | null): Divider => {
  const effectiveLower = load === null ? lower : parallel(lower, load);
  const sourceCurrent = current(input, upper + effectiveLower);
  return {
    output: sourceCurrent * effectiveLower,
    unloadedOutput: input * lower / (upper + lower),
    sourceCurrent,
  };
};

export const timeConstant = (resistance: number, capacitance: number): number => resistance * capacitance;

// Share of the total change that is complete, from 0 to 1. It is the same for charging and discharging.
export const settledShare = (time: number, tau: number): number => 1 - Math.exp(-time / tau);

export const cutoffFrequency = (resistance: number, capacitance: number): number =>
  1 / (2 * Math.PI * timeConstant(resistance, capacitance));

export const capacitorReactance = (frequency: number, capacitance: number): number =>
  1 / (2 * Math.PI * frequency * capacitance);

export type FilterOutput = 'capacitor' | 'resistor';

export interface FilterResponse {
  // Output amplitude divided by input amplitude.
  gain: number;
  // Radians. Positive when the output peaks after the input.
  lag: number;
}

export const filterResponse = (frequency: number, cutoff: number, output: FilterOutput): FilterResponse => {
  const ratio = frequency / cutoff;
  const capacitorGain = 1 / Math.sqrt(1 + ratio ** 2);
  return output === 'capacitor'
    ? { gain: capacitorGain, lag: Math.atan(ratio) }
    : { gain: ratio * capacitorGain, lag: Math.atan(ratio) - Math.PI / 2 };
};
