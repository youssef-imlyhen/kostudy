export type OptionKind = 'call' | 'put';
export type OptionSide = 'buy' | 'sell';
export type OptionStrike = 90 | 100 | 110;
export type HedgePlan = 'none' | 'put' | 'lock';

export interface OptionPosition {
  kind: OptionKind;
  side: OptionSide;
  strike: OptionStrike;
}

export const START_PRICE = 100;
export const LOCKED_PRICE = 100;
export const STRIKES: OptionStrike[] = [90, 100, 110];

// Call premium minus put premium equals START_PRICE minus strike, so no mix of these contracts is free money at a 0% rate.
const premiums: Record<OptionKind, Record<OptionStrike, number>> = {
  call: { 90: 14, 100: 8, 110: 4 },
  put: { 90: 4, 100: 8, 110: 14 },
};

export const premiumOf = (kind: OptionKind, strike: OptionStrike): number => premiums[kind][strike];

// What the contract is worth to its buyer on the last day, before the premium.
export const payoffAtExpiry = (kind: OptionKind, strike: number, price: number): number =>
  Math.max(0, kind === 'call' ? price - strike : strike - price);

export const optionProfit = ({ kind, side, strike }: OptionPosition, price: number): number => {
  const buyerProfit = payoffAtExpiry(kind, strike, price) - premiumOf(kind, strike);
  return side === 'buy' ? buyerProfit : -buyerProfit;
};

export const breakEvenPrice = (kind: OptionKind, strike: OptionStrike): number =>
  kind === 'call' ? strike + premiumOf(kind, strike) : strike - premiumOf(kind, strike);

// Gain or loss for someone who already owns one share worth START_PRICE.
export const hedgedResult = (plan: HedgePlan, strike: OptionStrike, price: number): number => {
  if (plan === 'lock') return LOCKED_PRICE - START_PRICE;
  const shareResult = price - START_PRICE;
  return plan === 'none' ? shareResult : shareResult + optionProfit({ kind: 'put', side: 'buy', strike }, price);
};
