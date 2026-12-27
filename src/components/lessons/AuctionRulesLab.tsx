import { useState } from 'react';
import {
  MAX_VALUE,
  MY_VALUE,
  auctionGain,
  averageRevenue,
  equilibriumFraction,
  exampleSales,
  firstPriceExpectedGain,
  firstPriceWinChance,
  salePrice,
  unsoldChance,
  type BidderCount,
  type PriceRule,
  type RivalCount,
} from '../../utils/auction';

const CHART_LEFT = 40;
const CHART_RIGHT = 330;
const CHART_TOP = 20;
const CHART_BOTTOM = 198;

type Point = [x: number, y: number];

const formatGain = (value: number) => (value === 0 ? '$0' : `${value < 0 ? '−' : '+'}$${Math.abs(value)}`);
const formatPrice = (value: number) => `$${Number.isInteger(value) ? value : value.toFixed(1)}`;
const sampleCurve = (max: number, resultAt: (x: number) => number): Point[] =>
  Array.from({ length: 101 }, (_, index) => [index / 100 * max, resultAt(index / 100 * max)]);

interface AuctionChartProps {
  id: string;
  title: string;
  description: string;
  xLabel: string;
  xTicks: number[];
  yTicks: number[];
  yRange: [min: number, max: number];
  lines: { points: Point[]; className: string; dashed?: boolean }[];
  marker: Point;
  guide?: { x: number; label: string };
}

function AuctionChart({ id, title, description, xLabel, xTicks, yTicks, yRange, lines, marker, guide }: AuctionChartProps) {
  const xMax = xTicks[xTicks.length - 1];
  const xOf = (x: number) => CHART_LEFT + x / xMax * (CHART_RIGHT - CHART_LEFT);
  const yOf = (y: number) => CHART_BOTTOM - (y - yRange[0]) / (yRange[1] - yRange[0]) * (CHART_BOTTOM - CHART_TOP);

  return <svg viewBox="0 0 340 230" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby={`${id}-title ${id}-description`}>
    <title id={`${id}-title`}>{title}</title>
    <desc id={`${id}-description`}>{description}</desc>
    {yTicks.map((tick) => <g key={tick}>
      <line x1={CHART_LEFT} x2={CHART_RIGHT} y1={yOf(tick)} y2={yOf(tick)} strokeWidth={tick === 0 ? 1.2 : 0.6} className={tick === 0 ? 'stroke-base-content/60' : 'stroke-base-content/20'} />
      <text x={CHART_LEFT - 5} y={yOf(tick) + 3.5} textAnchor="end" fontSize="10" className="fill-base-content/70">{tick < 0 ? `−$${-tick}` : `$${tick}`}</text>
    </g>)}
    {guide && <>
      <line x1={xOf(guide.x)} x2={xOf(guide.x)} y1={CHART_TOP} y2={CHART_BOTTOM} strokeWidth="1" strokeDasharray="2 3" className="stroke-base-content/50" />
      <text x={Math.min(xOf(guide.x), 302)} y={CHART_TOP - 7} textAnchor="middle" fontSize="10" className="fill-base-content/70">{guide.label}</text>
    </>}
    {lines.map((line, index) => <polyline key={index} points={line.points.map(([x, y]) => `${xOf(x)},${yOf(y)}`).join(' ')} fill="none" strokeWidth={line.dashed ? 2 : 3} strokeDasharray={line.dashed ? '6 4' : undefined} strokeLinejoin="round" className={line.className} />)}
    <circle cx={xOf(marker[0])} cy={yOf(marker[1])} r="5.5" strokeWidth="2" className="fill-primary stroke-base-100" />
    {xTicks.map((tick) => <text key={tick} x={Math.min(xOf(tick), 322)} y={CHART_BOTTOM + 14} textAnchor="middle" fontSize="10" className="fill-base-content/70">${tick}</text>)}
    <text x={(CHART_LEFT + CHART_RIGHT) / 2} y={CHART_BOTTOM + 27} textAnchor="middle" fontSize="9" className="fill-base-content/70">{xLabel}</text>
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

function MoneySlider({ label, value, max, step = 1, onChange }: { label: string; value: number; max: number; step?: number; onChange: (next: number) => void }) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="font-bold">${value}</span></span>
    <input className="range range-primary range-sm" type="range" min="0" max={max} step={step} value={value} aria-valuetext={`$${value}`} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}

const ruleOptions: { id: PriceRule; label: string }[] = [
  { id: 'second', label: 'Pay the second-highest bid' },
  { id: 'first', label: 'Pay your own bid' },
];

// The gain line has one jump, at the point where the other bid reaches yours.
const gainLine = (rule: PriceRule, bid: number): Point[] => [
  [0, rule === 'second' ? MY_VALUE : MY_VALUE - bid],
  [bid, MY_VALUE - bid],
  [bid, 0],
  [MAX_VALUE, 0],
];

function BidPanel() {
  const [rule, setRule] = useState<PriceRule>('second');
  const [bid, setBid] = useState(80);
  const [rival, setRival] = useState(40);

  const gain = auctionGain(rule, MY_VALUE, bid, rival);
  const honestGain = auctionGain(rule, MY_VALUE, MY_VALUE, rival);
  const wins = bid > rival;

  const explain = () => {
    if (!wins) {
      if (rival >= MY_VALUE) return `You lose. To win, you would have to pay at least $${rival}, and the lamp is worth only $${MY_VALUE} to you.`;
      return rule === 'second'
        ? `You lose. A bid of $${MY_VALUE} would have won, and you would have paid only $${rival}.`
        : `You lose. A bid just above $${rival} would have won and left you a gain.`;
    }
    if (rule === 'second') return gain < 0
      ? `You win, but you pay $${rival} for a lamp worth $${MY_VALUE} to you.`
      : `You win and pay $${rival}. Your own bid does not change this price.`;
    if (gain < 0) return `You win, but you pay your bid of $${bid} for a lamp worth $${MY_VALUE} to you.`;
    if (gain === 0) return `You win, but you pay exactly what the lamp is worth to you, so you gain nothing.`;
    return `You win and pay your bid of $${bid}. Any bid above $${rival} would also have won.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <AuctionChart
        id="auction-bid"
        title={`Your gain when the winner pays ${rule === 'second' ? 'the second-highest bid' : 'their own bid'}`}
        description={`You bid $${bid}. If the highest other bid is $${rival}, your gain is ${formatGain(gain)}. With a bid of $${MY_VALUE} it is ${formatGain(honestGain)}.`}
        xLabel="highest other bid"
        xTicks={[0, 25, 50, 75, 100]}
        yTicks={[60, 30, 0, -30]}
        yRange={[-45, 65]}
        guide={{ x: bid, label: `your bid $${bid}` }}
        lines={[
          { points: gainLine(rule, bid), className: 'stroke-primary' },
          { points: gainLine(rule, MY_VALUE), className: 'stroke-secondary', dashed: true },
        ]}
        marker={[rival, gain]}
      />
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-primary" aria-hidden="true" />gain from your bid</span>
        <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-secondary" aria-hidden="true" />gain from bidding ${MY_VALUE}</span>
      </div>
      <MoneySlider label="Your bid" value={bid} max={MAX_VALUE} onChange={setBid} />
      <MoneySlider label="Highest other bid" value={rival} max={MAX_VALUE} onChange={setRival} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Choices label="If you win, you…" options={ruleOptions} value={rule} onChange={setRule} />
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Your gain</div>
        <div className="mt-1 text-4xl font-black">{formatGain(gain)}</div>
        <p className="mt-2 min-h-16 text-sm leading-5">{explain()}</p>
      </div>
      <div className="flex justify-between gap-3 rounded-2xl bg-base-100 px-4 py-3 text-sm">
        <span>With a bid of ${MY_VALUE}</span>
        <span className="font-bold">{formatGain(honestGain)}</span>
      </div>
      <p className="text-xs leading-5 text-base-content/60">The lamp is worth ${MY_VALUE} to you. Your gain is ${MY_VALUE} minus what you pay, or $0 if you lose. You must bid more than everyone else to win.</p>
    </div>
  </div>;
}

const rivalOptions: { id: RivalCount; label: string }[] = [
  { id: 1, label: '1 other' },
  { id: 2, label: '2 others' },
  { id: 4, label: '4 others' },
];

const fractionWords: Record<RivalCount, string> = { 1: 'half', 2: 'two thirds', 4: 'four fifths' };
const gainTicks: Record<RivalCount, number[]> = { 1: [0, 10, 20], 2: [0, 4, 8], 4: [0, 1, 2] };

function ShadePanel() {
  const [rivals, setRivals] = useState<RivalCount>(1);
  const [bid, setBid] = useState(55);

  const bestBid = Math.round(MY_VALUE * equilibriumFraction(rivals));
  const chance = firstPriceWinChance(bid, rivals);
  const average = firstPriceExpectedGain(MY_VALUE, bid, rivals);
  const ticks = gainTicks[rivals];

  const explain = () => {
    if (bid === bestBid) return `This is your best bid. It is ${fractionWords[rivals]} of your value, the same share that the others bid.`;
    return bid > bestBid
      ? 'You win often, but you keep little each time. Try a lower bid.'
      : 'You keep a lot when you win, but you win too rarely. Try a higher bid.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <AuctionChart
        id="auction-shade"
        title={`Average gain for each bid against ${rivals} other ${rivals === 1 ? 'bidder' : 'bidders'}`}
        description={`A bid of $${bid} wins ${Math.round(chance * 100)}% of the time and gains $${average.toFixed(2)} on average.`}
        xLabel="your bid"
        xTicks={[0, 20, 40, 60]}
        yTicks={ticks}
        yRange={[0, ticks[2]]}
        lines={[{ points: sampleCurve(MY_VALUE, (value) => firstPriceExpectedGain(MY_VALUE, value, rivals)), className: 'stroke-primary' }]}
        marker={[bid, average]}
      />
      <p className="text-xs leading-5 text-base-content/60">The line shows your average gain. Its scale changes with the number of bidders.</p>
      <MoneySlider label="Your bid" value={bid} max={MY_VALUE} onChange={setBid} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Choices label="Other bidders" options={rivalOptions} value={rivals} onChange={setRivals} />
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Average gain per auction</div>
        <div className="mt-1 text-4xl font-black">${average.toFixed(2)}</div>
        <p className="mt-2 min-h-16 text-sm leading-5">{explain()}</p>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-center text-sm">
        <div className="rounded-2xl bg-base-100 p-3"><dt className="text-xs">Gain if you win</dt><dd className="mt-1 text-lg font-bold">${MY_VALUE - bid}</dd></div>
        <div className="rounded-2xl bg-base-100 p-3"><dt className="text-xs">Chance to win</dt><dd className="mt-1 text-lg font-bold">{Math.round(chance * 100)}%</dd></div>
      </dl>
      <p className="text-xs leading-5 text-base-content/60">The winner pays their own bid. The lamp is worth ${MY_VALUE} to you. Each other bidder’s value is equally likely to be anywhere from $0 to ${MAX_VALUE}, and they bid {fractionWords[rivals]} of it.</p>
    </div>
  </div>;
}

const bidderOptions: { id: BidderCount; label: string }[] = [
  { id: 2, label: '2 bidders' },
  { id: 3, label: '3 bidders' },
];

function SellerPanel() {
  const [bidders, setBidders] = useState<BidderCount>(2);
  const [reserve, setReserve] = useState(0);

  const average = averageRevenue(bidders, reserve);
  const unsoldPercent = unsoldChance(bidders, reserve) * 100;
  const unsold = unsoldPercent > 0 && unsoldPercent < 1 ? 'less than 1%' : `${Math.round(unsoldPercent)}%`;
  const sales = exampleSales(bidders).map((values) => ({
    values,
    second: salePrice('second', values, reserve),
    first: salePrice('first', values, reserve),
  }));
  const averageOf = (rule: PriceRule) => sales.reduce((total, sale) => total + (sale[rule] ?? 0), 0) / sales.length;
  const showPrice = (price: number | null) => (price === null ? 'no sale' : formatPrice(price));

  const explain = () => {
    if (reserve === 0) return 'You accept any price, so you always sell.';
    if (reserve === 50) return `You lose ${unsold} of the sales, but the others earn more. No other lowest price has a higher average.`;
    return reserve < 50
      ? `You lose ${unsold} of the sales. A higher lowest price would still earn more on average.`
      : `You lose ${unsold} of the sales. That is now too many, so a lower price would earn more.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <AuctionChart
        id="auction-seller"
        title={`Average income for each lowest price with ${bidders} bidders`}
        description={`With a lowest price of $${reserve}, the average income is $${average.toFixed(1)} per auction and ${unsold} of the lamps are not sold.`}
        xLabel="lowest price you accept"
        xTicks={[0, 25, 50, 75, 100]}
        yTicks={[0, 20, 40, 60]}
        yRange={[0, 60]}
        lines={[{ points: sampleCurve(MAX_VALUE, (value) => averageRevenue(bidders, value)), className: 'stroke-primary' }]}
        marker={[reserve, average]}
      />
      <p className="text-xs leading-5 text-base-content/60">The line shows the average over very many auctions. It is the same for both price rules.</p>
      <MoneySlider label="Lowest price you accept" value={reserve} max={MAX_VALUE} step={5} onChange={setReserve} />
      <Choices label="Bidders" options={bidderOptions} value={bidders} onChange={setBidders} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Average income per auction</div>
        <div className="mt-1 text-4xl font-black">${average.toFixed(1)}</div>
        <p className="mt-2 min-h-16 text-sm leading-5">{explain()}</p>
      </div>
      <table className="w-full rounded-2xl bg-base-100 text-sm">
        <caption className="mb-2 text-left text-sm font-bold">Five example auctions</caption>
        <thead>
          <tr className="border-b border-base-300 text-xs">
            <th scope="col" className="px-3 py-2 text-left font-semibold">Values</th>
            <th scope="col" className="px-2 py-2 text-right font-semibold">Pay second bid</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">Pay own bid</th>
          </tr>
        </thead>
        <tbody>
          {sales.map(({ values, second, first }) => <tr key={values.join('-')}>
            <th scope="row" className="px-3 py-1.5 text-left font-normal">{values.map((value) => `$${value}`).join(', ')}</th>
            <td className="px-2 py-1.5 text-right">{showPrice(second)}</td>
            <td className="px-3 py-1.5 text-right">{showPrice(first)}</td>
          </tr>)}
        </tbody>
        <tfoot>
          <tr className="border-t border-base-300 font-bold">
            <th scope="row" className="px-3 py-2 text-left">Average</th>
            <td className="px-2 py-2 text-right">{formatPrice(averageOf('second'))}</td>
            <td className="px-3 py-2 text-right">{formatPrice(averageOf('first'))}</td>
          </tr>
        </tfoot>
      </table>
      <p className="text-xs leading-5 text-base-content/60">An auction with no sale counts as $0. We chose these five so that both averages match when you accept any price. Five real auctions would rarely match so well.</p>
    </div>
  </div>;
}

type View = 'bid' | 'shade' | 'seller';

const tabs: { id: View; label: string }[] = [
  { id: 'bid', label: 'Two price rules' },
  { id: 'shade', label: 'Find your best bid' },
  { id: 'seller', label: 'Be the seller' },
];

export default function AuctionRulesLab() {
  const [view, setView] = useState<View>('bid');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'bid' && <BidPanel />}
    {view === 'shade' && <ShadePanel />}
    {view === 'seller' && <SellerPanel />}
    <p className="text-xs leading-5 text-base-content/60">All bids are secret and made once. The model assumes that each bidder knows their own value, that values are independent, and that bidders do not work together.</p>
  </div>;
}
