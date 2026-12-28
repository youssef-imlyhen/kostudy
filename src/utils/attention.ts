// Single-query attention: scores from query and keys, softmax weights, and a weighted mix of values.

export const dotProduct = (a: number[], b: number[]): number => a.reduce((sum, value, index) => sum + value * b[index], 0);

// Softmax over the visible positions. Hidden positions get a weight of exactly 0. At least one must be visible.
export const attentionWeights = (scores: number[], isVisible: (index: number) => boolean = () => true): number[] => {
  const top = Math.max(...scores.filter((_, index) => isVisible(index)));
  const parts = scores.map((score, index) => (isVisible(index) ? Math.exp(score - top) : 0));
  const total = parts.reduce((sum, part) => sum + part, 0);
  return parts.map((part) => part / total);
};

export const mixValues = (weights: number[], values: number[][]): number[] =>
  values[0].map((_, dimension) => weights.reduce((sum, weight, index) => sum + weight * values[index][dimension], 0));
