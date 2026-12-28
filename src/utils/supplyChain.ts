// A chain of stages that each order from the next one. Time moves in whole weeks, and all amounts are boxes.

export const STAGES = ['Shop', 'Wholesaler', 'Distributor', 'Factory'] as const;
export const USUAL_SALES = 100;

export interface ChainRules {
  coverWeeks: number; // each stage wants stock, on hand or on the way, for this many weeks
  forecastWeeks: number; // the forecast is the average of this many recent weeks
  sharesSales: boolean; // true: every stage forecasts from shop sales instead of the orders it receives
}

// Returns one list of weekly orders per stage. The factory's "orders" are what it decides to make.
// Every stage starts with exactly the stock it wants, and its supplier always delivers in full.
export const runChain = (sales: number[], { coverWeeks, forecastWeeks, sharesSales }: ChainRules): number[][] => {
  const recentAverage = (amounts: number[], week: number): number => {
    let total = 0;
    for (let back = 0; back < forecastWeeks; back += 1) total += amounts[week - back] ?? USUAL_SALES;
    return total / forecastWeeks;
  };

  let incoming = sales;
  return STAGES.map(() => {
    const received = incoming;
    let stock = coverWeeks * USUAL_SALES;
    const orders = received.map((amount, week) => {
      stock -= amount;
      const target = coverWeeks * recentAverage(sharesSales ? sales : received, week);
      const order = Math.max(0, target - stock);
      stock += order;
      return order;
    });
    incoming = orders;
    return orders;
  });
};

// Standard deviation: the typical distance from the average week.
export const typicalSwing = (amounts: number[]): number => {
  const mean = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
  return Math.sqrt(amounts.reduce((sum, amount) => sum + (amount - mean) ** 2, 0) / amounts.length);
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

// Independent weeks around the usual sales, from a bell curve. The same seed gives the same weeks.
export const simulateSales = (weeks: number, swing: number, seed: number): number[] => {
  const random = createRandom(seed * 7919);
  return Array.from({ length: weeks }, () => {
    const bell = Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
    return Math.max(0, Math.round(USUAL_SALES + swing * bell));
  });
};

// Orders that a wholesaler receives from shops with perfectly steady sales.
// Each shop orders once every `interval` weeks, for all the weeks until its next order.
export const batchOrders = (shops: number, weeklySales: number, interval: number, isSpread: boolean, weeks: number): number[][] =>
  Array.from({ length: shops }, (_, shop) => {
    const firstWeek = isSpread ? shop % interval : 0;
    return Array.from({ length: weeks }, (_, week) => (week % interval === firstWeek ? weeklySales * interval : 0));
  });
