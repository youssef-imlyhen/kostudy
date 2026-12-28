import { useState } from 'react';
import { priceBasket, priceLevel, realChange, toRealValue, type BasketItem } from '../../utils/inflation';

const formatMoney = (value: number) => `$${Math.round(value).toLocaleString('en-US')}`;
const formatCents = (value: number) => `$${value.toFixed(2)}`;
const signed = (value: number, digits = 0) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(digits)}`;

function Slider({ label, value, display, min, max, step, onChange }: { label: string; value: number; display: string; min: number; max: number; step: number; onChange: (next: number) => void }) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="shrink-0 font-bold tabular-nums">{display}</span></span>
    <input className="range range-primary range-sm" type="range" min={min} max={max} step={step} value={value} aria-valuetext={display} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}

function Choices<T extends string | number>({ label, options, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  onChange: (next: T) => void;
}) {
  return <div>
    <div className="mb-2 text-sm">{label}</div>
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => <button key={option.id} type="button" className="btn btn-outline h-auto min-h-11 flex-1 px-3 py-2 text-xs normal-case" onClick={() => onChange(option.id)}>{option.label}</button>)}
    </div>
  </div>;
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-base-100 p-3"><dt className="text-xs">{label}</dt><dd className="mt-1 text-lg font-bold tabular-nums">{value}</dd></div>;
}

function Result({ label, value, children }: { label: string; value: string; children: string }) {
  return <div className="text-center" role="status" aria-live="polite">
    <div className="text-xs font-bold uppercase tracking-wider text-primary">{label}</div>
    <div className="mt-1 text-4xl font-black tabular-nums">{value}</div>
    <p className="mt-2 min-h-16 text-sm leading-5">{children}</p>
  </div>;
}

const BAR_LEFT = 10;
const BAR_WIDTH = 320;

const basket: BasketItem[] = [
  { id: 'rent', label: 'Rent', cost: 600 },
  { id: 'food', label: 'Food', cost: 300 },
  { id: 'bus', label: 'Bus fares', cost: 100 },
];
const itemColors: Record<string, { fill: string; swatch: string }> = {
  rent: { fill: 'fill-primary', swatch: 'bg-primary' },
  food: { fill: 'fill-secondary', swatch: 'bg-secondary' },
  bus: { fill: 'fill-accent', swatch: 'bg-accent' },
};
const NO_CHANGES: Record<string, number> = { rent: 0, food: 0, bus: 0 };
const HIGHEST_BASKET = 2000;

const basketGuesses = [
  { id: 10, label: 'By 10%' },
  { id: 33, label: 'By about 33%' },
  { id: 100, label: 'By 100%' },
];

function CostBar({ y, label, parts }: { y: number; label: string; parts: { id: string; cost: number }[] }) {
  let used = 0;
  return <g>
    <text x={BAR_LEFT} y={y - 7} fontSize="12" fontWeight="700" className="fill-base-content">{label}</text>
    {parts.map((part) => {
      const x = BAR_LEFT + used / HIGHEST_BASKET * BAR_WIDTH;
      used += part.cost;
      return <rect key={part.id} x={x} y={y} width={part.cost / HIGHEST_BASKET * BAR_WIDTH} height="26" className={itemColors[part.id].fill} />;
    })}
  </g>;
}

function BasketPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [changes, setChanges] = useState(NO_CHANGES);
  const priced = priceBasket(basket, changes);
  const inflation = priced.index - 100;

  const answer = (next: number) => {
    setGuess(next);
    setChanges({ ...NO_CHANGES, bus: 100 });
  };

  const explain = () => {
    if (guess === null) return 'The basket costs $1,000 a month. We call that level 100. Now predict what one price change does.';
    if (inflation === 0) return 'The basket costs the same as at the start, so there is no inflation overall.';
    return `The same basket now costs ${formatMoney(priced.newCost)} instead of ${formatMoney(priced.startCost)}, so prices ${inflation > 0 ? 'rose' : 'fell'} by ${Math.abs(inflation).toFixed(0)}% overall.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 128" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="inflation-basket-title inflation-basket-description">
        <title id="inflation-basket-title">Cost of the same monthly basket at the start and now</title>
        <desc id="inflation-basket-description">{`At the start: ${priced.items.map((item) => `${item.label} ${formatMoney(item.cost)}`).join(', ')}. Now: ${priced.items.map((item) => `${item.label} ${formatMoney(item.newCost)}`).join(', ')}.`}</desc>
        <CostBar y={28} label={`Start: ${formatMoney(priced.startCost)}`} parts={basket} />
        <CostBar y={88} label={`Now: ${formatMoney(priced.newCost)}`} parts={priced.items.map((item) => ({ id: item.id, cost: item.newCost }))} />
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {basket.map((item) => <span key={item.id} className="flex items-center gap-2"><span className={`h-3 w-5 rounded ${itemColors[item.id].swatch}`} aria-hidden="true" />{item.label}</span>)}
      </div>
      {guess !== null && basket.map((item) => <Slider key={item.id} label={`${item.label}: price change`} value={changes[item.id]} display={`${signed(changes[item.id])}%`} min={-50} max={100} step={10} onChange={(next) => setChanges({ ...changes, [item.id]: next })} />)}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Price index" value={priced.index.toFixed(0)}>{explain()}</Result>
      {guess === null && <Choices label="Predict: bus fares double, and the other prices stay the same. How much does the cost of the basket rise?" options={basketGuesses} onChange={answer} />}
      {guess !== null && <>
        <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 10 ? 'Right: doubling bus fares adds 10%.' : `You chose ${guess}%. Doubling bus fares adds 10%.`}</strong> Bus fares are only a tenth of the spending. A price counts more when more money is spent on it.</p>
        <div className="rounded-2xl bg-base-100 p-4">
          <table className="w-full text-right text-sm tabular-nums">
            <caption className="pb-2 text-left text-sm font-bold">Share × price change = effect</caption>
            <thead><tr><th scope="col" className="py-2 text-left font-semibold">Item</th><th scope="col">Share</th><th scope="col">Change</th><th scope="col">Effect</th></tr></thead>
            <tbody>
              {priced.items.map((item) => <tr key={item.id} className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">{item.label}</th><td>{item.share.toFixed(0)}%</td><td>{signed(item.change)}%</td><td>{signed(item.points)}</td></tr>)}
              <tr className="border-t border-base-300 font-bold"><th scope="row" className="py-2 text-left">Basket</th><td>100%</td><td /><td>{signed(inflation)}</td></tr>
            </tbody>
          </table>
        </div>
      </>}
      <p className="text-xs leading-5 text-base-content/60">The basket always holds the same things in the same amounts. Real price indexes follow hundreds of items and update the basket from time to time.</p>
    </div>
  </div>;
}

const CASH = 100;
const LOAF_PRICE = 2;
const START_LOAVES = CASH / LOAF_PRICE;
const LOAVES_PER_ROW = 10;

const cashGuesses = [
  { id: 'all', label: 'All of it' },
  { id: 'half', label: 'Half of it' },
  { id: 'quarter', label: 'A quarter of it' },
];

function CashPanel() {
  const [guess, setGuess] = useState<string | null>(null);
  const [rate, setRate] = useState(0);
  const [years, setYears] = useState(0);
  const level = priceLevel(rate, years);
  const loaves = toRealValue(START_LOAVES, level);

  const answer = (next: string) => {
    setGuess(next);
    setRate(2);
    setYears(35);
  };

  const explain = () => {
    if (guess === null) return `A loaf costs ${formatCents(LOAF_PRICE)}, so ${formatMoney(CASH)} buys ${START_LOAVES} loaves. The cash then stays in a drawer.`;
    if (level === 1) return 'Prices have not changed, so the cash buys as much as before.';
    return `Prices are ${level.toFixed(2)} times as high, so ${formatMoney(CASH)} buys ${START_LOAVES} ÷ ${level.toFixed(2)} loaves.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 150" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="inflation-cash-title inflation-cash-description">
        <title id="inflation-cash-title">Loaves of bread that {formatMoney(CASH)} can buy</title>
        <desc id="inflation-cash-description">{`${loaves.toFixed(1)} of the ${START_LOAVES} loaves are filled in.`}</desc>
        {Array.from({ length: START_LOAVES }, (_, index) => {
          const x = 12 + index % LOAVES_PER_ROW * 32;
          const y = 12 + Math.floor(index / LOAVES_PER_ROW) * 26;
          const filled = Math.min(1, Math.max(0, loaves - index));
          return <g key={index}>
            <rect x={x} y={y} width="28" height="20" rx="4" className="fill-base-content/10" />
            {filled > 0 && <rect x={x} y={y} width={28 * filled} height="20" rx={Math.min(4, 14 * filled)} className="fill-primary" />}
          </g>;
        })}
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Filled: loaves you can still buy. Pale: loaves that the same {formatMoney(CASH)} could buy at the start.</p>
      {guess !== null && <>
        <Slider label="Inflation per year" value={rate} display={`${rate}%`} min={0} max={10} step={0.5} onChange={setRate} />
        <Slider label="Years in the drawer" value={years} display={`${years}`} min={0} max={40} step={1} onChange={setYears} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={`${formatMoney(CASH)} buys`} value={`${loaves.toFixed(1)} loaves`}>{explain()}</Result>
      {guess === null && <Choices label="Predict: prices double. How much of its purchasing power does the cash lose?" options={cashGuesses} onChange={answer} />}
      {guess !== null && <>
        <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 'half' ? 'Right: it loses half.' : 'It loses half.'}</strong> When everything costs twice as much, the same cash buys half as much. At 2% a year, prices take about 35 years to double.</p>
        <dl className="grid grid-cols-2 gap-2 text-center text-sm">
          <Stat label="Nominal value" value={formatMoney(CASH)} />
          <Stat label="Real value (starting dollars)" value={formatCents(toRealValue(CASH, level))} />
          <Stat label="Price of a loaf" value={formatCents(LOAF_PRICE * level)} />
          <Stat label="Price index" value={(100 * level).toFixed(0)} />
        </dl>
      </>}
      <p className="text-xs leading-5 text-base-content/60">The model uses the same inflation every year, and bread follows the overall price level. Real inflation changes from year to year. Displayed values are rounded.</p>
    </div>
  </div>;
}

const START_PAY = 2000;
const HIGHEST_PAY = 2300;
const payWidth = (pay: number) => pay / HIGHEST_PAY * BAR_WIDTH;

const payGuesses = [
  { id: 'more', label: 'More than last year' },
  { id: 'same', label: 'The same' },
  { id: 'less', label: 'Less than last year' },
];

function PayPanel() {
  const [guess, setGuess] = useState<string | null>(null);
  const [raise, setRaise] = useState(5);
  const [inflation, setInflation] = useState(8);
  const pay = START_PAY * (100 + raise) / 100;
  const realPay = toRealValue(pay, priceLevel(inflation, 1));
  const change = realChange(raise, inflation);
  const hasGuessed = guess !== null;

  const bars = [
    { label: `Last year: ${formatMoney(START_PAY)}`, pay: START_PAY, fill: 'fill-base-content/40' },
    { label: `This year, as paid: ${formatMoney(pay)}`, pay, fill: 'fill-secondary' },
    ...(hasGuessed ? [{ label: `This year, in last year’s dollars: ${formatMoney(realPay)}`, pay: realPay, fill: 'fill-primary' }] : []),
  ];

  const explain = () => {
    if (!hasGuessed) return `Your pay rises by ${raise}%, from ${formatMoney(START_PAY)} to ${formatMoney(pay)} a month. Over the same year, prices rise by ${inflation}%.`;
    if (raise === inflation) return 'Pay and prices rose by the same percentage, so your pay buys exactly as much as before.';
    const sum = `${formatMoney(pay)} ÷ ${(1 + inflation / 100).toFixed(2)} is ${formatMoney(realPay)} in last year’s dollars.`;
    return `${sum} Your pay buys ${change > 0 ? 'more' : 'less'} than last year.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 160" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="inflation-pay-title inflation-pay-description">
        <title id="inflation-pay-title">Monthly pay before and after a raise</title>
        <desc id="inflation-pay-description">{`${bars.map((bar) => bar.label).join('. ')}.`}</desc>
        {bars.map((bar, index) => <g key={index}>
          <text x={BAR_LEFT} y={22 + index * 48} fontSize="12" fontWeight="700" className="fill-base-content">{bar.label}</text>
          <rect x={BAR_LEFT} y={29 + index * 48} width={payWidth(bar.pay)} height="20" className={bar.fill} />
        </g>)}
        <line x1={BAR_LEFT + payWidth(START_PAY)} x2={BAR_LEFT + payWidth(START_PAY)} y1="26" y2="150" strokeWidth="1.5" strokeDasharray="4 3" className="stroke-base-content" />
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Dashed line: last year’s pay.</p>
      {hasGuessed && <>
        <Slider label="Raise" value={raise} display={`${raise}%`} min={0} max={15} step={1} onChange={setRaise} />
        <Slider label="Inflation" value={inflation} display={`${inflation}%`} min={0} max={15} step={1} onChange={setInflation} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Real change in pay" value={hasGuessed ? `${signed(change, 1)}%` : '?'}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: how much can this year’s pay buy?" options={payGuesses} onChange={setGuess} />}
      {hasGuessed && <>
        <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 'less' ? 'Right: a 5% raise with 8% inflation buys less.' : 'A 5% raise with 8% inflation buys less.'}</strong> The number on the payslip went up, but prices went up faster.</p>
        <div className="space-y-2 rounded-2xl bg-base-100 p-4 text-center text-sm tabular-nums">
          <div>Exact: {(1 + raise / 100).toFixed(2)} ÷ {(1 + inflation / 100).toFixed(2)} − 1 = <strong>{signed(change, 1)}%</strong></div>
          <div>Shortcut: {raise}% − {inflation}% = <strong>{signed(raise - inflation)}%</strong></div>
        </div>
      </>}
      <p className="text-xs leading-5 text-base-content/60">Taxes are left out. The shortcut is close when both rates are small. The same calculation works for interest on savings.</p>
    </div>
  </div>;
}

type View = 'basket' | 'cash' | 'pay';

const tabs: { id: View; label: string }[] = [
  { id: 'basket', label: 'Price a basket' },
  { id: 'cash', label: 'Leave cash idle' },
  { id: 'pay', label: 'Test a raise' },
];

export default function InflationLab() {
  const [view, setView] = useState<View>('basket');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'basket' && <BasketPanel />}
    {view === 'cash' && <CashPanel />}
    {view === 'pay' && <PayPanel />}
  </div>;
}
