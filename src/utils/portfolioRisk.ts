// Averages and standard deviations of mixed investments. All returns and risks are in percent per year.

export interface Fund {
  average: number;
  risk: number;
}

// Standard deviation of a mix of two funds. The share of the second fund goes from 0 to 1.
export const mixRisk = (first: Fund, second: Fund, secondShare: number, correlation: number): number => {
  const a = (1 - secondShare) * first.risk;
  const b = secondShare * second.risk;
  // Rounding can push a perfect cancellation slightly below zero.
  return Math.sqrt(Math.max(0, a * a + b * b + 2 * correlation * a * b));
};

export const mixAverage = (first: Fund, second: Fund, secondShare: number): number =>
  (1 - secondShare) * first.average + secondShare * second.average;

// Share of the second fund that gives the lowest risk, without borrowing or betting against a fund.
export const lowestRiskShare = (first: Fund, second: Fund, correlation: number): number => {
  const covariance = correlation * first.risk * second.risk;
  const share = (first.risk ** 2 - covariance) / (first.risk ** 2 + second.risk ** 2 - 2 * covariance);
  return Math.min(1, Math.max(0, share));
};

export const TWIN_FUND: Fund = { average: 8, risk: 20 };

// Two patterns with an average of 0, the same spread, and a correlation of exactly 0.
const FIRST_PATTERN = [2, -3, 4, -1, -4, 3, 1, -2];
const OTHER_PATTERN = [-1, -4, -3, -2, 3, 4, 2, 1];
const PATTERN_RISK = Math.sqrt(7.5);

export interface YearReturns {
  first: number;
  second: number;
  mix: number;
}

// Eight years of two funds that have exactly the requested correlation, and a mix with half of the money in each.
export const twinYears = (correlation: number): YearReturns[] => {
  const scale = TWIN_FUND.risk / PATTERN_RISK;
  const rest = Math.sqrt(1 - correlation * correlation);
  return FIRST_PATTERN.map((value, year) => {
    const first = TWIN_FUND.average + scale * value;
    const second = TWIN_FUND.average + scale * (correlation * value + rest * OTHER_PATTERN[year]);
    return { first, second, mix: (first + second) / 2 };
  });
};

export const CALM_FUND: Fund = { average: 4, risk: 10 };
export const BOLD_FUND: Fund = { average: 10, risk: 20 };

export const STOCK_RISK = 30;

// Equal amounts in each stock, and the same correlation between every pair.
export const equalStocksRisk = (count: number, correlation: number): number =>
  STOCK_RISK * Math.sqrt(correlation + (1 - correlation) / count);

// The risk that is left with an unlimited number of such stocks.
export const sharedRisk = (correlation: number): number => STOCK_RISK * Math.sqrt(correlation);
