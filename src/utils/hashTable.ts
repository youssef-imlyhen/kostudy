// Small hash tables with chains or linear probing, the cost of a search, and the copying caused by growth.

export type Method = 'chains' | 'probing';

// One list of keys per slot. With probing, a list never holds more than one key.
export type Table = string[][];

// a = 1, b = 2, ..., z = 26. Words must use lowercase letters only.
export const letterSum = (word: string): number =>
  [...word].reduce((sum, letter) => sum + letter.charCodeAt(0) - 96, 0);

export const homeSlot = (hash: number, slots: number): number => hash % slots;

export const emptyTable = (slots: number): Table => Array.from({ length: slots }, () => []);

// The slot where a new key ends up. With probing, the table must have a free slot.
export const landingSlot = (table: Table, home: number, method: Method): number => {
  let slot = home;
  if (method === 'probing') while (table[slot].length > 0) slot = (slot + 1) % table.length;
  return slot;
};

export const addKey = (table: Table, key: string, slot: number): Table =>
  table.map((keys, index) => (index === slot ? [...keys, key] : keys));

export interface Search {
  found: boolean;
  compared: string[];
  visited: number[];
}

export const search = (table: Table, key: string, home: number, method: Method): Search => {
  const compared: string[] = [];
  const visited: number[] = [];
  for (let step = 0; step < (method === 'chains' ? 1 : table.length); step += 1) {
    const slot = (home + step) % table.length;
    visited.push(slot);
    for (const candidate of table[slot]) {
      compared.push(candidate);
      if (candidate === key) return { found: true, compared, visited };
    }
    if (table[slot].length === 0) break;
  }
  return { found: false, compared, visited };
};

// Average number of keys compared before a search for a missing key ends, if every slot is equally likely for every key.
// Chains: the average chain length. Probing: Knuth's exact result for a table of this size, without the final empty slot.
export const missingKeyCost = (keys: number, slots: number, method: Method): number => {
  if (method === 'chains') return keys / slots;
  let term = 1;
  let sum = 0;
  for (let k = 0; k <= keys; k += 1) {
    sum += (k + 1) * term;
    term *= (keys - k) / slots;
  }
  return (sum - 1) / 2;
};

const createRandom = (seed: number) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

// Number of keys in each slot after adding random keys. The same seed always gives the same keys in the same order.
export const fillSlots = (keys: number, slots: number, method: Method, seed: number): number[] => {
  const random = createRandom(seed * 7919);
  const counts = Array<number>(slots).fill(0);
  for (let key = 0; key < keys; key += 1) {
    let slot = Math.floor(random() * slots);
    if (method === 'probing') while (counts[slot] > 0) slot = (slot + 1) % slots;
    counts[slot] += 1;
  }
  return counts;
};

// Longest run of full slots. The last slot is followed by the first one.
export const longestRun = (counts: number[]): number => {
  if (counts.every((count) => count > 0)) return counts.length;
  let longest = 0;
  let run = 0;
  for (const count of [...counts, ...counts]) {
    run = count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  return longest;
};

export type Growth = 'double' | 'add';

export const START_SLOTS = 8;
export const LOAD_LIMIT = 0.75;

export interface GrowthRun {
  slots: number;
  // Keys copied to a new table just before each key was added.
  copies: number[];
  totalCopies: number;
}

// The table grows just before a new key would push the load factor above the limit.
export const growTable = (keys: number, growth: Growth): GrowthRun => {
  let slots = START_SLOTS;
  const copies = Array.from({ length: keys }, (_, stored) => {
    if (stored + 1 <= slots * LOAD_LIMIT) return 0;
    slots = growth === 'double' ? slots * 2 : slots + START_SLOTS;
    return stored;
  });
  return { slots, copies, totalCopies: copies.reduce((sum, count) => sum + count, 0) };
};
