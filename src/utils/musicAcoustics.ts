// Ideal strings and tuning. Frequencies are in hertz, and pitch distances are in cents (1,200 per octave).

export const CENTS_PER_OCTAVE = 1200;

// The vibrating length is a share of the full string, from 0 to 1. The tension does not change.
export const modeFrequency = (openFundamental: number, mode: number, lengthShare: number): number =>
  openFundamental * mode / lengthShare;

// Strength of one harmonic in the force on the bridge of an ideal plucked string, relative to harmonic 1.
// The position is a share of the string length. A negative value means that the harmonic starts upside down.
export const pluckStrength = (harmonic: number, position: number): number => {
  const strength = Math.sin(harmonic * Math.PI * position) / (harmonic * Math.sin(Math.PI * position));
  return Math.abs(strength) < 1e-12 ? 0 : strength;
};

// Average harmonic number, weighted by strength. A higher value usually sounds brighter.
export const averageHarmonic = (strengths: number[]): number => {
  const total = strengths.reduce((sum, strength) => sum + Math.abs(strength), 0);
  return strengths.reduce((sum, strength, index) => sum + (index + 1) * Math.abs(strength), 0) / total;
};

export const ratioToCents = (ratio: number): number => CENTS_PER_OCTAVE * Math.log2(ratio);

export const centsToRatio = (cents: number): number => 2 ** (cents / CENTS_PER_OCTAVE);

// For a pure ratio of upper:lower, harmonic number `upper` of the low note meets harmonic number `lower`
// of the high note. They beat at the difference between their frequencies.
export const beatRate = (lowNote: number, highNote: number, upper: number, lower: number): number =>
  Math.abs(lower * highNote - upper * lowNote);

export const PURE_FIFTH_CENTS = ratioToCents(3 / 2);
export const EQUAL_FIFTH_CENTS = 700;

export interface FifthStack {
  totalCents: number;
  // Position inside one octave after the whole octaves are removed.
  foldedCents: number;
  octavesRemoved: number;
  // Distance above the nearest equal-tempered note.
  drift: number;
}

export const stackFifths = (count: number, fifthCents: number): FifthStack => {
  const totalCents = count * fifthCents;
  const octavesRemoved = Math.floor(totalCents / CENTS_PER_OCTAVE);
  return {
    totalCents,
    foldedCents: totalCents - octavesRemoved * CENTS_PER_OCTAVE,
    octavesRemoved,
    drift: totalCents - count * EQUAL_FIFTH_CENTS,
  };
};
