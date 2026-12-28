// Price indexes, purchasing power, and real values. Rates and changes are in percent.

export interface BasketItem {
  id: string;
  label: string;
  cost: number; // dollars per month at the start
}

export interface PricedItem extends BasketItem {
  share: number; // percent of the starting basket
  change: number;
  newCost: number;
  points: number; // how much this item moves the price index
}

export interface PricedBasket {
  items: PricedItem[];
  startCost: number;
  newCost: number;
  index: number;
}

// The quantities stay fixed, so each price change counts in proportion to the money spent on the item.
export const priceBasket = (basket: BasketItem[], changes: Record<string, number>): PricedBasket => {
  const startCost = basket.reduce((total, item) => total + item.cost, 0);
  const items = basket.map((item) => {
    const share = item.cost * 100 / startCost;
    const change = changes[item.id] ?? 0;
    return { ...item, share, change, newCost: item.cost * (100 + change) / 100, points: share * change / 100 };
  });
  const newCost = items.reduce((total, item) => total + item.newCost, 0);
  return { items, startCost, newCost, index: newCost * 100 / startCost };
};

// How many times as high prices are after some years of steady inflation.
export const priceLevel = (inflation: number, years: number): number => (1 + inflation / 100) ** years;

// Converts an amount into dollars of the starting date.
export const toRealValue = (nominal: number, level: number): number => nominal / level;

// Percent change in what the money can buy.
export const realChange = (nominalChange: number, inflation: number): number =>
  ((100 + nominalChange) / (100 + inflation) - 1) * 100;
