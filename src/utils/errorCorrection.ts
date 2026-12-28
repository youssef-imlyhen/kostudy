// Parity checks, Hamming distance, and the 7-bit Hamming code. Words are arrays of 0s and 1s.

export type Bit = 0 | 1;

export const toBits = (text: string): Bit[] => [...text].map((character) => (character === '1' ? 1 : 0));

export const countOnes = (bits: Bit[]): number => bits.filter((bit) => bit === 1).length;

// The bit that makes the total number of 1s even.
export const parityBit = (bits: Bit[]): Bit => (countOnes(bits) % 2 === 0 ? 0 : 1);

// Positions count from 1.
export const flipBits = (bits: Bit[], positions: number[]): Bit[] =>
  bits.map((bit, index) => (positions.includes(index + 1) ? (bit === 1 ? 0 : 1) : bit));

export const hammingDistance = (first: string, second: string): number =>
  [...first].filter((character, index) => character !== second[index]).length;

// The smallest distance between two different words of a code.
export const minimumDistance = (code: string[]): number =>
  Math.min(...code.flatMap((word, index) => code.slice(index + 1).map((other) => hammingDistance(word, other))));

export interface Nearest {
  distance: number;
  words: string[]; // more than one word if there is a tie
}

export const nearestWords = (code: string[], received: string): Nearest => {
  const distance = Math.min(...code.map((word) => hammingDistance(word, received)));
  return { distance, words: code.filter((word) => hammingDistance(word, received) === distance) };
};

// Each check covers the positions whose number contains its value: 5 = 4 + 1, so checks 1 and 4 cover bit 5.
export const CHECKS = [1, 2, 4] as const;
export const DATA_POSITIONS = [3, 5, 6, 7];
export const POSITIONS = [1, 2, 3, 4, 5, 6, 7];

export const checksOf = (position: number): number[] => CHECKS.filter((check) => (position & check) !== 0);

export const onesInCheck = (word: Bit[], check: number): number =>
  countOnes(word.filter((_, index) => ((index + 1) & check) !== 0));

export const failingChecks = (word: Bit[]): number[] => CHECKS.filter((check) => onesInCheck(word, check) % 2 === 1);

export const readData = (word: Bit[]): Bit[] => DATA_POSITIONS.map((position) => word[position - 1]);

export const encodeHamming = (data: Bit[]): Bit[] => {
  const word: Bit[] = [0, 0, 0, 0, 0, 0, 0];
  DATA_POSITIONS.forEach((position, index) => { word[position - 1] = data[index]; });
  // Each check bit sits in only one check, so the three can be filled in independently.
  return flipBits(word, failingChecks(word));
};

export interface Repair {
  changed: number | null; // the position that the decoder flips
  word: Bit[];
}

// The values of the failing checks add up to the position of a single flipped bit.
export const repairHamming = (received: Bit[]): Repair => {
  const position = failingChecks(received).reduce((sum, check) => sum + check, 0);
  return position === 0 ? { changed: null, word: received } : { changed: position, word: flipBits(received, [position]) };
};
