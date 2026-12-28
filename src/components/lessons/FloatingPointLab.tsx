import { useMemo, useState } from 'react';
import { add, fraction, isEqual, roundToBits, RoundedValue, subtract, times, toDecimal, toNumber } from '../../utils/floatingPoint';

type ModeId = 'store' | 'sum' | 'mix';
type MixResult = 'close' | 'wrong' | 'zero';

const formats = [
  { bits: 4, label: '4 bits', detail: 'Tiny example' },
  { bits: 8, label: '8 bits', detail: 'Small example' },
  { bits: 24, label: '24 bits', detail: 'Single (float)' },
  { bits: 53, label: '53 bits', detail: 'Double' },
];

const modes: { id: ModeId; label: string; detail: string }[] = [
  { id: 'store', label: 'Store', detail: 'One number' },
  { id: 'sum', label: 'Add', detail: 'Again and again' },
  { id: 'mix', label: 'Mix sizes', detail: 'Big and small' },
];

const storeNumbers = [
  { label: '0.1', value: fraction(1n, 10n) },
  { label: '0.5', value: fraction(1n, 2n) },
  { label: '2.7', value: fraction(27n, 10n) },
  { label: '4.625', value: fraction(37n, 8n) },
  { label: '6.5', value: fraction(13n, 2n) },
];

const sumSteps = [
  { label: '0.1', value: fraction(1n, 10n) },
  { label: '0.25', value: fraction(1n, 4n) },
];

const bigNumbers = [
  { label: '1', value: fraction(1n) },
  { label: '100', value: fraction(100n) },
  { label: '1 million', value: fraction(1000000n) },
  { label: '10¹⁶', value: fraction(10n ** 16n) },
];

const mixGuesses: { id: MixResult; label: string }[] = [
  { id: 'close', label: 'Close to 0.3' },
  { id: 'wrong', label: 'Clearly off' },
  { id: 'zero', label: 'Exactly 0' },
];

const small = fraction(3n, 10n);
const zero = fraction(0n);
const maxCount = 40;
const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';

const formatSize = (value: number) => {
  const size = Math.abs(value);
  if (size === 0) return '0';
  if (size >= 0.001 && size < 1e6) return `${value < 0 ? '−' : ''}${Number(size.toPrecision(6))}`;
  const [digits, exponent] = size.toExponential(1).split('e');
  const power = [...exponent.replace('+', '')].map((mark) => mark === '-' ? '⁻' : superscripts[Number(mark)]).join('');
  return `${value < 0 ? '−' : ''}${digits} × 10${power}`;
};

// All 4-bit values from 0.5 to 8, used to draw the ruler.
const rulerTicks = [0.5, 1, 2, 4].flatMap((start) => Array.from({ length: 8 }, (_, index) => start + (start / 8) * index)).concat(8);

function GapChart({ rounded, id }: { rounded: RoundedValue; id: string }) {
  const toX = (position: number) => 12 + position * 76;
  const exactX = toX(rounded.position);
  const storedX = toX(isEqual(rounded.value, rounded.below) ? 0 : 1);
  return <svg viewBox="0 0 100 40" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby={`${id}-title ${id}-description`}>
    <title id={`${id}-title`}>The exact value between two neighbors</title>
    <desc id={`${id}-description`}>{rounded.isExact ? 'The exact value is on a tick, so nothing is rounded.' : `The exact value is ${Math.round(rounded.position * 100)}% of the way from the lower neighbor to the upper neighbor. It is rounded ${storedX > 50 ? 'up' : 'down'}.`}</desc>
    <line x1="4" y1="22" x2="96" y2="22" strokeWidth="0.6" className="stroke-base-content/40" />
    {[0, 1].map((position) => <line key={position} x1={toX(position)} y1="17" x2={toX(position)} y2="27" strokeWidth="1" className="stroke-base-content" />)}
    {rounded.isExact ? null : <line x1={exactX} y1="22" x2={storedX} y2="22" strokeWidth="1.8" className="stroke-warning" />}
    <circle cx={storedX} cy="22" r="3" className="fill-primary" />
    <path d={`M ${exactX} 18 l -2.6 -5 h 5.2 z`} className="fill-secondary" />
    <text x={exactX} y="9.5" textAnchor="middle" fontSize="4.6" fontWeight="700" className="fill-base-content">exact</text>
    <text x={storedX} y="34" textAnchor="middle" fontSize="4.6" fontWeight="700" className="fill-base-content">stored</text>
  </svg>;
}

function Ruler({ marker }: { marker: number }) {
  const toX = (value: number) => 5 + (value / 8) * 90;
  return <div>
    <div className="mb-2 text-xs text-base-content/70">Every 4-bit number from 0.5 to 8. The gap doubles at 1, 2, and 4. Ticks below 0.5 are even closer together and are not drawn.</div>
    <svg viewBox="0 0 100 22" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="float-ruler-title">
      <title id="float-ruler-title">Ruler with ticks close together near 0.5 and far apart near 8</title>
      <line x1={toX(0)} y1="10" x2={toX(8)} y2="10" strokeWidth="0.4" className="stroke-base-content/40" />
      {rulerTicks.map((tick) => <line key={tick} x1={toX(tick)} y1="6.5" x2={toX(tick)} y2="13.5" strokeWidth="0.35" className="stroke-base-content" />)}
      <path d={`M ${toX(marker)} 6 l -1.6 -4 h 3.2 z`} className="fill-secondary" />
      {[0, 1, 2, 4, 8].map((label) => <text key={label} x={toX(label)} y="19.5" textAnchor="middle" fontSize="4.6" className="fill-base-content/70">{label}</text>)}
    </svg>
  </div>;
}

function Readout({ rows }: { rows: [string, string][] }) {
  return <dl className="space-y-2 text-sm">
    {rows.map(([label, value]) => <div key={label} className="rounded-xl bg-base-100 px-3 py-2"><dt className="text-xs text-base-content/60">{label}</dt><dd className="break-all font-mono text-sm font-semibold">{value}</dd></div>)}
  </dl>;
}

export default function FloatingPointLab() {
  const [bits, setBits] = useState(4);
  const [modeId, setModeId] = useState<ModeId>('store');
  const [storeIndex, setStoreIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [bigIndex, setBigIndex] = useState(0);
  const [count, setCount] = useState(0);
  const [guess, setGuess] = useState<string | null>(null);

  const change = (update: () => void) => {
    update();
    setGuess(null);
    setCount(0);
  };

  const picked = storeNumbers[storeIndex];
  const stored = roundToBits(picked.value, bits);

  const step = sumSteps[stepIndex];
  const totals = useMemo(() => {
    const storedStep = roundToBits(step.value, bits).value;
    const values = [zero];
    for (let index = 1; index <= maxCount; index += 1) values.push(roundToBits(add(values[index - 1], storedStep), bits).value);
    return values;
  }, [step, bits]);
  const total = totals[count];
  const exactTotal = times(step.value, count);
  const errors = totals.slice(0, count + 1).map((value, index) => toNumber(subtract(value, times(step.value, index))));
  const largestError = Math.max(...errors.map(Math.abs));
  const passesEqual = isEqual(total, roundToBits(exactTotal, bits).value);
  const passesTolerance = Math.abs(errors[count]) <= toNumber(exactTotal) / 1e6;
  const isStuck = count > 0 && isEqual(total, totals[count - 1]);

  const big = bigNumbers[bigIndex];
  const storedBig = roundToBits(big.value, bits).value;
  const storedSmall = roundToBits(small, bits).value;
  const mixed = roundToBits(add(storedBig, storedSmall), bits);
  const left = subtract(mixed.value, storedBig);
  const mixResult: MixResult = left.n === 0n ? 'zero' : Math.abs(toNumber(left) - 0.3) <= 0.006 ? 'close' : 'wrong';

  const verdict = (isRight: boolean) => isRight ? 'Correct.' : 'Not this time.';

  const status = () => {
    if (modeId === 'store') {
      if (!guess) return `Can ${bits} bits hold ${picked.label} exactly?`;
      return `${verdict((guess === 'exact') === stored.isExact)} ${stored.isExact ? `${picked.label} is on a tick, so nothing is lost.` : `${picked.label} is between two ticks, so the nearest one is stored.`}`;
    }
    if (modeId === 'sum') {
      if (count === 0) return `Start at 0 and add ${step.label}. When will the total stop being exact?`;
      if (isStuck) return `The total did not move. ${step.label} is too small compared with the gap between ticks here.`;
      return errors[count] === 0 ? `After ${count}: the total is exact.` : `After ${count}: the total is off by ${formatSize(errors[count])}.`;
    }
    if (!guess) return `Add 0.3 to ${big.label}, then subtract ${big.label}. What is left?`;
    const reason = {
      close: 'The ticks are close enough here to keep most of 0.3.',
      wrong: 'The ticks are too far apart here to keep 0.3 well.',
      zero: 'The sum was rounded back to the big number, so 0.3 disappeared.',
    }[mixResult];
    return `${verdict(guess === mixResult)} ${reason}`;
  };

  const errorX = (index: number) => 6 + (index / maxCount) * 88;
  const errorY = (error: number) => 22 - (largestError > 0 ? (error / largestError) * 15 : 0);
  const optionClass = (isActive: boolean) => `btn h-auto min-h-11 px-1 py-2 text-xs normal-case ${isActive ? 'btn-secondary' : 'btn-outline'}`;

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {modes.map((mode) => <button key={mode.id} type="button" className={`btn h-auto min-h-11 flex-col gap-0.5 px-1 py-2 text-xs normal-case ${mode.id === modeId ? 'btn-primary' : 'btn-outline'}`} aria-pressed={mode.id === modeId} onClick={() => change(() => setModeId(mode.id))}><span>{mode.label}</span><span className="font-normal">{mode.detail}</span></button>)}
    </div>

    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Precision">
      {formats.map((format) => <button key={format.bits} type="button" className={`btn h-auto min-h-11 flex-col gap-0.5 px-1 py-2 text-xs normal-case ${format.bits === bits ? 'btn-primary' : 'btn-outline'}`} aria-pressed={format.bits === bits} onClick={() => change(() => setBits(format.bits))}><span>{format.label}</span><span className="font-normal">{format.detail}</span></button>)}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-3 sm:p-5">
        {modeId === 'store' ? <>
          <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Number to store">
            {storeNumbers.map((item, index) => <button key={item.label} type="button" className={optionClass(index === storeIndex)} aria-pressed={index === storeIndex} onClick={() => change(() => setStoreIndex(index))}>{item.label}</button>)}
          </div>
          {bits === 4 ? <Ruler marker={toNumber(picked.value)} /> : null}
          {guess ? <>
            <div className="text-xs text-base-content/70">Zoomed in: the two ticks around {picked.label}</div>
            <GapChart rounded={stored} id="float-store" />
          </> : <p className="rounded-xl bg-base-100 p-4 text-sm">Predict first. Then the zoomed view appears here.</p>}
        </> : null}

        {modeId === 'sum' ? <>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Number to add">
            {sumSteps.map((item, index) => <button key={item.label} type="button" className={optionClass(index === stepIndex)} aria-pressed={index === stepIndex} onClick={() => change(() => setStepIndex(index))}>Add {item.label}</button>)}
          </div>
          <div className="text-xs text-base-content/70">Error after each addition. The middle line means no error.</div>
          <svg viewBox="0 0 100 44" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="float-error-title float-error-description">
            <title id="float-error-title">Error of the running total</title>
            <desc id="float-error-description">{`${count} additions of ${step.label}. Current error ${formatSize(errors[count])}.`}</desc>
            <line x1="6" y1="22" x2="94" y2="22" strokeWidth="0.5" className="stroke-base-content/50" />
            {errors.map((error, index) => <g key={index}>
              <line x1={errorX(index)} y1="22" x2={errorX(index)} y2={errorY(error)} strokeWidth="0.8" className="stroke-warning" />
              <circle cx={errorX(index)} cy={errorY(error)} r="1" className={index === count ? 'fill-primary' : 'fill-base-content'} />
            </g>)}
            <text x="6" y="42" fontSize="4.4" className="fill-base-content/70">0</text>
            <text x="94" y="42" textAnchor="end" fontSize="4.4" className="fill-base-content/70">40 additions</text>
          </svg>
          <p className="text-xs text-base-content/70">Largest error so far: {formatSize(largestError)}. The chart height always fits this value.</p>
        </> : null}

        {modeId === 'mix' ? <>
          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Big number">
            {bigNumbers.map((item, index) => <button key={item.label} type="button" className={optionClass(index === bigIndex)} aria-pressed={index === bigIndex} onClick={() => change(() => setBigIndex(index))}>{item.label}</button>)}
          </div>
          <p className="rounded-xl bg-base-100 p-4 text-center font-mono text-sm font-semibold">({big.label} + 0.3) − {big.label}</p>
          {guess ? <>
            <div className="text-xs text-base-content/70">Zoomed in: where the sum {big.label} + 0.3 is stored</div>
            <GapChart rounded={mixed} id="float-mix" />
          </> : null}
        </> : null}
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <p className="min-h-16 text-sm font-semibold leading-5" role="status" aria-live="polite">{status()}</p>

        {modeId === 'store' && !guess ? <div className="grid grid-cols-2 gap-2" role="group" aria-label="Prediction">
          <button type="button" className="btn btn-outline min-h-11 normal-case" onClick={() => setGuess('exact')}>Exactly</button>
          <button type="button" className="btn btn-outline min-h-11 normal-case" onClick={() => setGuess('rounded')}>Rounded</button>
        </div> : null}
        {modeId === 'store' && guess ? <Readout rows={[['Stored value', toDecimal(stored.value)], ['Gap between ticks here', formatSize(toNumber(stored.gap))], ['Error', formatSize(toNumber(subtract(stored.value, picked.value)))]]} /> : null}

        {modeId === 'sum' ? <>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" className="btn btn-primary min-h-11 px-1 normal-case" disabled={count >= maxCount} onClick={() => setCount(count + 1)}>Add 1×</button>
            <button type="button" className="btn btn-outline min-h-11 px-1 normal-case" disabled={count >= maxCount} onClick={() => setCount(Math.min(maxCount, count + 10))}>Add 10×</button>
            <button type="button" className="btn btn-ghost min-h-11 px-1 normal-case" disabled={count === 0} onClick={() => setCount(0)}>Reset</button>
          </div>
          <Readout rows={[['Computed total', toDecimal(total)], ['Exact total', toDecimal(exactTotal)], [`Test: equal to ${toDecimal(exactTotal)} as stored?`, count === 0 ? '–' : passesEqual ? 'Yes' : 'No'], ['Test: within one millionth of the exact total?', count === 0 ? '–' : passesTolerance ? 'Yes' : 'No']]} />
        </> : null}

        {modeId === 'mix' && !guess ? <div className="grid gap-2" role="group" aria-label="Prediction">
          {mixGuesses.map((item) => <button key={item.id} type="button" className="btn btn-outline min-h-11 normal-case" onClick={() => setGuess(item.id)}>{item.label}</button>)}
        </div> : null}
        {modeId === 'mix' && guess ? <Readout rows={[[`${big.label} is stored as`, toDecimal(storedBig)], [`Stored sum of ${big.label} + 0.3`, toDecimal(mixed.value)], ['Gap between ticks here', formatSize(toNumber(mixed.gap))], ['What is left', toDecimal(left)], [`Other order: (${big.label} − ${big.label}) + 0.3`, toDecimal(storedSmall)]]} /> : null}

        {modeId !== 'sum' && guess ? <button type="button" className="btn btn-ghost min-h-11 normal-case" onClick={() => setGuess(null)}>Predict again</button> : null}
      </div>
    </div>

    <p className="text-xs leading-5 text-base-content/60">“Bits” counts the significant binary digits. The lab rounds to the nearest tick, and a tie goes to the tick whose last bit is 0. Real formats also limit how large or small a number can be. The lab leaves that out. “…” means that more digits follow.</p>
  </div>;
}
