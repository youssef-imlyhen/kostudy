// Exact fractions, so the floating-point lab does not suffer from the errors it demonstrates.
export interface Fraction {
  n: bigint;
  d: bigint; // always positive
}

export interface RoundedValue {
  value: Fraction;
  below: Fraction;
  gap: Fraction;
  // Position of the exact value between the two neighbors, from 0 to 1.
  position: number;
  isExact: boolean;
}

const gcd = (a: bigint, b: bigint): bigint => {
  let x = a < 0n ? -a : a;
  let y = b;
  while (y > 0n) [x, y] = [y, x % y];
  return x;
};

export const fraction = (n: bigint, d = 1n): Fraction => {
  const shared = gcd(n, d);
  return { n: n / shared, d: d / shared };
};

export const add = (a: Fraction, b: Fraction) => fraction(a.n * b.d + b.n * a.d, a.d * b.d);
export const subtract = (a: Fraction, b: Fraction) => add(a, { n: -b.n, d: b.d });
export const times = (a: Fraction, count: number) => fraction(a.n * BigInt(count), a.d);
export const isEqual = (a: Fraction, b: Fraction) => a.n === b.n && a.d === b.d;
export const toNumber = (value: Fraction) => Number(value.n) / Number(value.d);

const bitLength = (value: bigint) => value.toString(2).length;
const powerOfTwo = (exponent: number): Fraction => exponent >= 0 ? { n: 2n ** BigInt(exponent), d: 1n } : { n: 1n, d: 2n ** BigInt(-exponent) };

/** Rounds a value >= 0 to the given number of significant bits. Ties go to the even neighbor. The exponent has no limits. */
export const roundToBits = (exact: Fraction, bits: number): RoundedValue => {
  if (exact.n === 0n) return { value: exact, below: exact, gap: exact, position: 0, isExact: true };

  let exponent = bitLength(exact.n) - bitLength(exact.d) - bits;
  const scale = () => {
    const unit = powerOfTwo(exponent);
    return { top: exact.n * unit.d, bottom: exact.d * unit.n };
  };
  while (scale().top >= scale().bottom * 2n ** BigInt(bits)) exponent += 1;

  const { top, bottom } = scale();
  const whole = top / bottom;
  const rest = top % bottom;
  const roundsUp = rest * 2n > bottom || (rest * 2n === bottom && whole % 2n === 1n);
  const gap = powerOfTwo(exponent);
  const multiple = (count: bigint) => fraction(count * gap.n, gap.d);
  return {
    value: multiple(roundsUp ? whole + 1n : whole),
    below: multiple(whole),
    gap,
    position: Number(rest) / Number(bottom),
    isExact: rest === 0n,
  };
};

/** Writes a fraction as a decimal. An ellipsis marks digits that were cut off. */
export const toDecimal = (value: Fraction, significantDigits = 20): string => {
  const sign = value.n < 0n ? '−' : '';
  const size = value.n < 0n ? -value.n : value.n;
  const whole = (size / value.d).toString();
  let rest = size % value.d;
  let digits = '';
  let used = whole === '0' ? 0 : whole.length;
  while (rest > 0n && used < significantDigits) {
    rest *= 10n;
    const digit = rest / value.d;
    digits += digit.toString();
    rest %= value.d;
    if (used > 0 || digit > 0n) used += 1;
  }
  return `${sign}${whole}${digits ? `.${digits}` : ''}${rest > 0n ? '…' : ''}`;
};
