// Markov chains with a finite number of states. Row i of a matrix holds the chances of moving from state i to each state.

export type TransitionMatrix = number[][];

export const stepShares = (shares: number[], matrix: TransitionMatrix): number[] =>
  matrix[0].map((_, to) => shares.reduce((sum, share, from) => sum + share * matrix[from][to], 0));

// The first entry is the start, so the result has steps + 1 entries.
export const sharesOverTime = (start: number[], matrix: TransitionMatrix, steps: number): number[][] => {
  const history = [start];
  for (let step = 0; step < steps; step += 1) history.push(stepShares(history[step], matrix));
  return history;
};

export const twoStateMatrix = (leaveFirst: number, leaveSecond: number): TransitionMatrix => [
  [1 - leaveFirst, leaveFirst],
  [leaveSecond, 1 - leaveSecond],
];

// Long-run share of the first state, from first × leaveFirst = second × leaveSecond. At least one chance must be above 0.
export const balancedFirstShare = (leaveFirst: number, leaveSecond: number): number => leaveSecond / (leaveFirst + leaveSecond);
