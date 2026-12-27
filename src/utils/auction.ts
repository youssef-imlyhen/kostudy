export type PriceRule = 'second' | 'first';
export type RivalCount = 1 | 2 | 4;
export type BidderCount = 2 | 3;

// Every bidder's value is equally likely to be anywhere from $0 to MAX_VALUE.
export const MAX_VALUE = 100;
export const MY_VALUE = 60;

// A bid must be higher than every other bid to win.
export const auctionGain = (rule: PriceRule, value: number, bid: number, highestRivalBid: number): number => {
  if (bid <= highestRivalBid) return 0;
  return value - (rule === 'second' ? highestRivalBid : bid);
};

// First-price equilibrium without a reserve: everyone bids this fraction of their value.
export const equilibriumFraction = (rivals: number): number => rivals / (rivals + 1);

export const firstPriceWinChance = (bid: number, rivals: number): number =>
  Math.min(1, bid / (MAX_VALUE * equilibriumFraction(rivals))) ** rivals;

export const firstPriceExpectedGain = (value: number, bid: number, rivals: number): number =>
  (value - bid) * firstPriceWinChance(bid, rivals);

// First-price equilibrium bid when the seller refuses bids below the reserve.
export const firstPriceBid = (value: number, bidders: number, reserve: number): number =>
  value - (value ** bidders - reserve ** bidders) / (bidders * value ** (bidders - 1));

// Returns null when nobody's value reaches the reserve, so the item is not sold.
export const salePrice = (rule: PriceRule, values: number[], reserve: number): number | null => {
  const [highest, second] = [...values].sort((a, b) => b - a);
  if (highest < reserve) return null;
  return rule === 'second' ? Math.max(second, reserve) : firstPriceBid(highest, values.length, reserve);
};

export const unsoldChance = (bidders: number, reserve: number): number => (reserve / MAX_VALUE) ** bidders;

// Long-run average income per auction. It is the same for both price rules.
export const averageRevenue = (bidders: number, reserve: number): number => {
  const r = reserve / MAX_VALUE;
  return MAX_VALUE * ((bidders - 1) / (bidders + 1) + r ** bidders - (2 * bidders) / (bidders + 1) * r ** (bidders + 1));
};

// Chosen so that both rules earn the same total without a reserve, with either two or three bidders.
const exampleValues = [
  [80, 60, 75],
  [90, 20, 40],
  [70, 10, 55],
  [40, 30, 90],
  [60, 50, 45],
];

export const exampleSales = (bidders: BidderCount): number[][] => exampleValues.map((values) => values.slice(0, bidders));
