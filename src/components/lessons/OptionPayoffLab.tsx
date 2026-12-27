import { useState } from 'react';
import {
  START_PRICE,
  STRIKES,
  breakEvenPrice,
  hedgedResult,
  optionProfit,
  payoffAtExpiry,
  premiumOf,
  type HedgePlan,
  type OptionPosition,
  type OptionStrike,
} from '../../utils/optionPayoff';

const MIN_PRICE = 50;
const MAX_PRICE = 150;
const CHART_LEFT = 40;
const CHART_RIGHT = 330;
const CHART_TOP = 18;
const CHART_BOTTOM = 198;
const ZERO_Y = 108;
const PIXELS_PER_DOLLAR = 1.5;

const xOf = (price: number) => CHART_LEFT + (price - MIN_PRICE) / (MAX_PRICE - MIN_PRICE) * (CHART_RIGHT - CHART_LEFT);
const yOf = (result: number) => ZERO_Y - result * PIXELS_PER_DOLLAR;
const formatResult = (value: number) => (value === 0 ? '$0' : `${value < 0 ? '−' : '+'}$${Math.abs(value)}`);
// Every line in this lab is straight except for one bend at the strike.
const linePoints = (strike: number, resultAt: (price: number) => number) =>
  [MIN_PRICE, strike, MAX_PRICE].map((price) => `${xOf(price)},${yOf(resultAt(price))}`).join(' ');

const targets: OptionPosition[] = [
  { kind: 'put', side: 'buy', strike: 100 },
  { kind: 'call', side: 'sell', strike: 110 },
  { kind: 'call', side: 'buy', strike: 90 },
  { kind: 'put', side: 'sell', strike: 100 },
];

const plans: { id: HedgePlan; label: string }[] = [
  { id: 'none', label: 'No hedge' },
  { id: 'put', label: 'Buy a put' },
  { id: 'lock', label: 'Lock $100' },
];

interface ChartLine {
  points: string;
  className: string;
  dashed?: boolean;
}

interface ResultChartProps {
  id: string;
  title: string;
  description: string;
  lines: ChartLine[];
  strike?: number;
  marker?: { price: number; result: number };
}

function ResultChart({ id, title, description, lines, strike, marker }: ResultChartProps) {
  return <svg viewBox="0 0 340 230" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby={`${id}-title ${id}-description`}>
    <title id={`${id}-title`}>{title}</title>
    <desc id={`${id}-description`}>{description}</desc>
    <rect x={CHART_LEFT} y={CHART_TOP} width={CHART_RIGHT - CHART_LEFT} height={ZERO_Y - CHART_TOP} className="fill-success/10" />
    <rect x={CHART_LEFT} y={ZERO_Y} width={CHART_RIGHT - CHART_LEFT} height={CHART_BOTTOM - ZERO_Y} className="fill-error/10" />
    {[50, 0, -50].map((value) => <g key={value}>
      <line x1={CHART_LEFT} x2={CHART_RIGHT} y1={yOf(value)} y2={yOf(value)} strokeWidth={value === 0 ? 1.2 : 0.6} className={value === 0 ? 'stroke-base-content/60' : 'stroke-base-content/20'} />
      <text x={CHART_LEFT - 5} y={yOf(value) + 3.5} textAnchor="end" fontSize="10" className="fill-base-content/70">{formatResult(value)}</text>
    </g>)}
    {strike !== undefined && <>
      <line x1={xOf(strike)} x2={xOf(strike)} y1={CHART_TOP} y2={CHART_BOTTOM} strokeWidth="1" strokeDasharray="2 3" className="stroke-base-content/50" />
      <text x={xOf(strike)} y={CHART_TOP - 6} textAnchor="middle" fontSize="10" className="fill-base-content/70">strike ${strike}</text>
    </>}
    {lines.map((line, index) => <polyline key={index} points={line.points} fill="none" strokeWidth={line.dashed ? 2 : 3} strokeDasharray={line.dashed ? '6 4' : undefined} strokeLinejoin="round" className={line.className} />)}
    {marker && <>
      <line x1={xOf(marker.price)} x2={xOf(marker.price)} y1={ZERO_Y} y2={yOf(marker.result)} strokeWidth="1.2" className="stroke-base-content/60" />
      <circle cx={xOf(marker.price)} cy={yOf(marker.result)} r="5.5" strokeWidth="2" className="fill-primary stroke-base-100" />
    </>}
    {[50, 75, 100, 125, 150].map((price) => <text key={price} x={Math.min(xOf(price), 322)} y={CHART_BOTTOM + 14} textAnchor="middle" fontSize="10" className="fill-base-content/70">${price}</text>)}
    <text x={(CHART_LEFT + CHART_RIGHT) / 2} y={CHART_BOTTOM + 27} textAnchor="middle" fontSize="9" className="fill-base-content/70">share price on the last day</text>
  </svg>;
}

function Choices<T extends string | number>({ label, options, value, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return <div>
    <div className="mb-2 text-sm">{label}</div>
    <div className={`grid gap-2 ${options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`} role="group" aria-label={label}>
      {options.map((option) => <button key={option.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${option.id === value ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={option.id === value} onClick={() => onChange(option.id)}>{option.label}</button>)}
    </div>
  </div>;
}

function StrikeChoices({ value, onChange }: { value: OptionStrike; onChange: (next: OptionStrike) => void }) {
  return <Choices label="Strike price" options={STRIKES.map((strike) => ({ id: strike, label: `$${strike}` }))} value={value} onChange={onChange} />;
}

function PositionControls({ position, onChange }: { position: OptionPosition; onChange: (next: OptionPosition) => void }) {
  return <>
    <Choices label="Contract" options={[{ id: 'call', label: 'Call (right to buy)' }, { id: 'put', label: 'Put (right to sell)' }]} value={position.kind} onChange={(kind) => onChange({ ...position, kind })} />
    <Choices label="Your side" options={[{ id: 'buy', label: 'Buy it' }, { id: 'sell', label: 'Sell it' }]} value={position.side} onChange={(side) => onChange({ ...position, side })} />
    <StrikeChoices value={position.strike} onChange={(strike) => onChange({ ...position, strike })} />
  </>;
}

function PriceSlider({ price, onChange }: { price: number; onChange: (next: number) => void }) {
  return <label className="block space-y-2"><span className="flex justify-between gap-3 text-sm"><span>Share price on the last day</span><span className="font-bold">${price}</span></span><input className="range range-primary range-sm" type="range" min={MIN_PRICE} max={MAX_PRICE} step="1" value={price} aria-valuetext={`$${price}`} onChange={(event) => onChange(Number(event.target.value))} /></label>;
}

function ExplorePanel() {
  const [position, setPosition] = useState<OptionPosition>({ kind: 'call', side: 'buy', strike: 100 });
  const [price, setPrice] = useState(105);

  const { kind, side, strike } = position;
  const premium = premiumOf(kind, strike);
  const payoff = payoffAtExpiry(kind, strike, price);
  const profit = optionProfit(position, price);
  const isBuyer = side === 'buy';
  const direction = isBuyer ? 1 : -1;

  const explain = () => {
    if (payoff === 0) return isBuyer
      ? `The ${kind} is not worth using, so you let it expire. You lose the $${premium} premium and nothing more.`
      : `The buyer does not use the ${kind}. You keep the $${premium} premium.`;
    const trade = kind === 'call' ? `buy at $${strike} what is worth $${price}` : `sell at $${strike} what is worth $${price}`;
    return isBuyer
      ? `You use the ${kind}: you ${trade}. That is worth $${payoff}, and you paid $${premium} for it.`
      : `The buyer uses the ${kind}, so you must take the other side. That costs you $${payoff}, and you were paid $${premium}.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <ResultChart
        id="option-explore"
        title={`Result of ${isBuyer ? 'buying' : 'selling'} one ${kind}`}
        description={`Strike $${strike}, premium $${premium}. If the share ends at $${price}, the profit is ${formatResult(profit)}. The profit is zero at $${breakEvenPrice(kind, strike)}.`}
        strike={strike}
        lines={[
          { points: linePoints(strike, (value) => direction * payoffAtExpiry(kind, strike, value)), className: 'stroke-secondary', dashed: true },
          { points: linePoints(strike, (value) => optionProfit(position, value)), className: 'stroke-primary' },
        ]}
        marker={{ price, result: profit }}
      />
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-primary" aria-hidden="true" />profit, with the premium</span>
        <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-secondary" aria-hidden="true" />payoff, without the premium</span>
      </div>
      <PriceSlider price={price} onChange={setPrice} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Your profit</div>
        <div className="mt-1 text-4xl font-black">{formatResult(profit)}</div>
        <div className="mt-2 text-sm font-bold">payoff {formatResult(direction * payoff)}, premium {formatResult(-direction * premium)}</div>
        <p className="mt-2 min-h-16 text-sm leading-5">{explain()}</p>
      </div>
      <PositionControls position={position} onChange={setPosition} />
      <p className="text-xs leading-5 text-base-content/60">The profit is zero when the share ends at ${breakEvenPrice(kind, strike)}. This is the break-even price for both sides.</p>
    </div>
  </div>;
}

function MatchPanel() {
  const [round, setRound] = useState(0);
  const [position, setPosition] = useState<OptionPosition>({ kind: 'call', side: 'buy', strike: 100 });

  const target = targets[round];
  const isMatch = position.kind === target.kind && position.side === target.side && position.strike === target.strike;

  const hint = () => {
    if (isMatch) return `You ${target.side} a ${target.kind} with a strike of $${target.strike}. The premium is $${premiumOf(target.kind, target.strike)}.`;
    if (position.kind !== target.kind) return 'Look at where the dashed line is flat. A call is flat at low prices, and a put is flat at high prices.';
    if (position.side !== target.side) return 'Look at the flat part of the dashed line. Below zero, someone paid the premium. Above zero, someone received it.';
    return 'The shape is right. Now move the bend to the correct strike.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <ResultChart
        id="option-match"
        title={`Mystery contract ${round + 1} of ${targets.length}`}
        description={`The dashed mystery line gives ${formatResult(optionProfit(target, MIN_PRICE))} at $${MIN_PRICE}, ${formatResult(optionProfit(target, target.strike))} at $${target.strike}, and ${formatResult(optionProfit(target, MAX_PRICE))} at $${MAX_PRICE}. Your line gives ${formatResult(optionProfit(position, MIN_PRICE))} at $${MIN_PRICE}, ${formatResult(optionProfit(position, position.strike))} at $${position.strike}, and ${formatResult(optionProfit(position, MAX_PRICE))} at $${MAX_PRICE}.`}
        lines={[
          { points: linePoints(position.strike, (value) => optionProfit(position, value)), className: isMatch ? 'stroke-success' : 'stroke-primary' },
          { points: linePoints(target.strike, (value) => optionProfit(target, value)), className: 'stroke-base-content', dashed: true },
        ]}
      />
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-base-content" aria-hidden="true" />mystery contract</span>
        <span className="flex items-center gap-2"><span className={`h-1 w-5 rounded-full ${isMatch ? 'bg-success' : 'bg-primary'}`} aria-hidden="true" />your contract</span>
      </div>
      <p className="text-xs leading-5 text-base-content/60">Both lines show profit, with the premium included.</p>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Mystery contract {round + 1} of {targets.length}</div>
        <div className="mt-1 text-2xl font-black">{isMatch ? 'It matches' : 'Not yet'}</div>
        <p className="mt-2 min-h-16 text-sm leading-5">{hint()}</p>
      </div>
      <PositionControls position={position} onChange={setPosition} />
      <button type="button" className="btn btn-primary min-h-11 normal-case" disabled={!isMatch} onClick={() => setRound((round + 1) % targets.length)}>{round === targets.length - 1 ? 'Start again' : 'Next contract'}</button>
    </div>
  </div>;
}

function HedgePanel() {
  const [plan, setPlan] = useState<HedgePlan>('none');
  const [strike, setStrike] = useState<OptionStrike>(90);
  const [price, setPrice] = useState(60);

  const premium = premiumOf('put', strike);
  const result = hedgedResult(plan, strike, price);
  const floor = hedgedResult('put', strike, MIN_PRICE);

  const explain = () => {
    if (plan === 'none') return `Your share goes from $${START_PRICE} to $${price}. Nothing softens a fall, and nothing reduces a gain.`;
    if (plan === 'lock') return `You agreed today to sell at $${START_PRICE}. The final price no longer matters to you, up or down.`;
    if (price < strike) return `Your share is worth $${price}, but the put lets you sell it for $${strike}. After the $${premium} premium, this is the most you can lose.`;
    return `Your share is worth $${price}, so you do not use the put. Your result is $${premium} lower than with no hedge, because of the premium.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <ResultChart
        id="option-hedge"
        title="Result for the owner of one share"
        description={`If the share ends at $${price}, your result is ${formatResult(result)}. Without a hedge it is ${formatResult(hedgedResult('none', strike, price))}.`}
        strike={plan === 'put' ? strike : undefined}
        lines={[
          { points: linePoints(strike, (value) => hedgedResult('none', strike, value)), className: 'stroke-base-content/50', dashed: true },
          { points: linePoints(strike, (value) => hedgedResult(plan, strike, value)), className: 'stroke-primary' },
        ]}
        marker={{ price, result }}
      />
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-primary" aria-hidden="true" />your plan</span>
        <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-base-content/50" aria-hidden="true" />share with no hedge</span>
      </div>
      <PriceSlider price={price} onChange={setPrice} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Your gain or loss</div>
        <div className="mt-1 text-4xl font-black">{formatResult(result)}</div>
        <p className="mt-2 min-h-16 text-sm leading-5">{explain()}</p>
      </div>
      <Choices label="Your plan" options={plans} value={plan} onChange={setPlan} />
      {plan === 'put' && <>
        <StrikeChoices value={strike} onChange={setStrike} />
        <p className="text-sm leading-5">This put costs ${premium}. Your worst result is {formatResult(floor)}, and you break even if the share ends at ${START_PRICE + premium}.</p>
      </>}
      <div>
        <div className="text-sm font-bold">If the share ends at ${price}</div>
        <ul className="mt-2 space-y-2 text-sm">
          {plans.map((item) => <li key={item.id} className={`flex justify-between gap-3 rounded-2xl border-2 bg-base-100 px-4 py-3 ${item.id === plan ? 'border-secondary' : 'border-transparent'}`}>
            <span>{item.id === 'put' ? `Buy the $${strike} put` : item.label}</span>
            <span className="font-bold">{formatResult(hedgedResult(item.id, strike, price))}</span>
          </li>)}
        </ul>
      </div>
    </div>
  </div>;
}

type View = 'explore' | 'match' | 'hedge';

const tabs: { id: View; label: string }[] = [
  { id: 'explore', label: 'One option' },
  { id: 'match', label: 'Match the shape' },
  { id: 'hedge', label: 'Hedge a share' },
];

export default function OptionPayoffLab() {
  const [view, setView] = useState<View>('explore');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'explore' && <ExplorePanel />}
    {view === 'match' && <MatchPanel />}
    {view === 'hedge' && <HedgePanel />}
    <p className="text-xs leading-5 text-base-content/60">The share costs ${START_PRICE} today, and each contract covers one share. The premiums are example prices. The model shows only the last day and leaves out interest, dividends, fees, and taxes. This is a teaching model, not financial advice.</p>
  </div>;
}
