import { useState } from 'react';

const TRADERS = 8;
const MAX_PRICE = 30;
const SHIFT_MIN = -4;
const SHIFT_MAX = 8;
const START_PRICE = 6;
const START_CAP = 8;

const PLOT_LEFT = 32;
const PLOT_BOTTOM = 206;
const COLUMN = 35;
const PLOT_RIGHT = PLOT_LEFT + TRADERS * COLUMN;
const PRICE_TICKS = [0, 10, 20, 30];

const scenarios = [
  { label: 'Normal day', demandShift: 0, costShift: 0 },
  { label: 'Festival in town', demandShift: 4, costShift: 0 },
  { label: 'Fuel costs jump', demandShift: 0, costShift: 4 },
  { label: 'Both at once', demandShift: 4, costShift: 4 },
];

const toX = (position: number) => PLOT_LEFT + position * COLUMN;
const toY = (price: number) => PLOT_BOTTOM - price * 6.4;
const formatShift = (value: number) => (value === 0 ? 'no change' : `${value > 0 ? '+' : '−'}$${Math.abs(value)}`);
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const buildMarket = (demandShift: number, costShift: number) => ({
  // Buyers run from the highest limit to the lowest, and sellers from the lowest to the highest.
  buyers: Array.from({ length: TRADERS }, (_, index) => 20 - index * 2 + demandShift),
  sellers: Array.from({ length: TRADERS }, (_, index) => 4 + index * 2 + costShift),
});

type Market = ReturnType<typeof buildMarket>;

const tradeAt = ({ buyers, sellers }: Market, price: number) => {
  const demanded = buyers.filter((limit) => limit >= price).length;
  const supplied = sellers.filter((limit) => limit <= price).length;
  const sold = Math.min(demanded, supplied);
  const buyerGain = sum(buyers.slice(0, sold).map((limit) => limit - price));
  const sellerGain = sum(sellers.slice(0, sold).map((limit) => price - limit));
  return { demanded, supplied, sold, gap: demanded - supplied, buyerGain, sellerGain, totalGain: buyerGain + sellerGain };
};

// Shifts come in steps of $4, so exactly one whole-dollar price makes the two counts equal.
const settle = (market: Market, from: number, ceiling: number) => {
  let price = from;
  for (let step = 0; step < MAX_PRICE; step += 1) {
    const next = Math.min(ceiling, price + Math.sign(tradeAt(market, price).gap));
    if (next === price) break;
    price = next;
  }
  return price;
};

const stepPath = (limits: number[]) => limits.map((limit, index) => `${index === 0 ? 'M' : 'L'}${toX(index)} ${toY(limit)}H${toX(index + 1)}`).join('');

export default function MarketTradersLab() {
  const [price, setPrice] = useState(START_PRICE);
  const [demandShift, setDemandShift] = useState(0);
  const [costShift, setCostShift] = useState(0);
  const [hasCap, setHasCap] = useState(false);
  const [cap, setCap] = useState(START_CAP);
  const [isRevealed, setIsRevealed] = useState(false);

  const market = buildMarket(demandShift, costShift);
  const trade = tradeAt(market, price);
  const ceiling = hasCap ? cap : MAX_PRICE;
  const isBlocked = trade.gap > 0 && price >= ceiling;
  const canMove = trade.gap !== 0 && !isBlocked;
  const clearingPrice = settle(market, price, MAX_PRICE);
  const clearing = tradeAt(market, clearingPrice);

  const changeMarket = (nextDemandShift: number, nextCostShift: number) => {
    setDemandShift(nextDemandShift);
    setCostShift(nextCostShift);
    setIsRevealed(false);
  };

  const changeCap = (nextHasCap: boolean, nextCap: number) => {
    setHasCap(nextHasCap);
    setCap(nextCap);
    if (nextHasCap) setPrice(Math.min(price, nextCap));
  };

  const describePressure = () => {
    const leftOut = Math.abs(trade.gap);
    if (trade.gap === 0) return 'Every willing buyer finds a willing seller. Nobody has a reason to change the price.';
    if (isBlocked) return `${plural(leftOut, 'willing buyer')} left out. They would offer more, but the cap does not allow it.`;
    if (trade.gap > 0) return `${plural(leftOut, 'willing buyer')} left out. Offering a little more would beat going home with nothing.`;
    return `${plural(leftOut, 'willing seller')} left out. Accepting a little less would beat an unsold box.`;
  };

  const heading = trade.gap === 0 ? 'Equilibrium' : trade.gap > 0 ? `Shortage of ${trade.gap}` : `Surplus of ${-trade.gap}`;

  const groups = [
    { key: 'buyers', title: 'Buyers: the most each will pay', limits: market.buyers, willing: trade.demanded, done: 'buys', active: 'border-primary bg-primary/15', waiting: 'border-dashed border-primary bg-base-100' },
    { key: 'sellers', title: 'Growers: the least each will accept', limits: market.sellers, willing: trade.supplied, done: 'sells', active: 'border-secondary bg-secondary/15', waiting: 'border-dashed border-secondary bg-base-100' },
  ];

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Situation">
      {scenarios.map((scenario) => {
        const isActive = scenario.demandShift === demandShift && scenario.costShift === costShift;
        return <button key={scenario.label} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${isActive ? 'btn-primary' : 'btn-outline'}`} aria-pressed={isActive} onClick={() => changeMarket(scenario.demandShift, scenario.costShift)}>{scenario.label}</button>;
      })}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <svg viewBox="0 0 342 232" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="market-traders-title market-traders-description">
          <title id="market-traders-title">Supply and demand for boxes of strawberries</title>
          <desc id="market-traders-description">{`At a price of $${price}, ${plural(trade.demanded, 'buyer')} and ${plural(trade.supplied, 'grower')} say yes, and ${trade.sold} of 8 possible boxes are sold.`}</desc>
          {PRICE_TICKS.map((tick) => <g key={tick}>
            <line x1={PLOT_LEFT} x2={PLOT_RIGHT} y1={toY(tick)} y2={toY(tick)} strokeWidth="0.8" className={tick === 0 ? 'stroke-base-content/50' : 'stroke-base-content/15'} />
            <text x={PLOT_LEFT - 5} y={toY(tick) + 3.5} textAnchor="end" fontSize="10" className="fill-base-content/60">${tick}</text>
          </g>)}
          {Array.from({ length: trade.sold }, (_, index) => <g key={index}>
            <rect x={toX(index) + 3} width={COLUMN - 6} y={toY(market.buyers[index])} height={toY(price) - toY(market.buyers[index])} className="fill-primary/25" />
            <rect x={toX(index) + 3} width={COLUMN - 6} y={toY(price)} height={toY(market.sellers[index]) - toY(price)} className="fill-secondary/25" />
          </g>)}
          {market.buyers.map((_, index) => <text key={index} x={toX(index + 0.5)} y={PLOT_BOTTOM + 13} textAnchor="middle" fontSize="10" className="fill-base-content/60">{index + 1}</text>)}
          <text x={(PLOT_LEFT + PLOT_RIGHT) / 2} y={PLOT_BOTTOM + 24} textAnchor="middle" fontSize="9" className="fill-base-content/60">boxes</text>
          <path d={stepPath(market.buyers)} fill="none" strokeWidth="2.5" className="stroke-primary" />
          <path d={stepPath(market.sellers)} fill="none" strokeWidth="2.5" className="stroke-secondary" />
          <text x={PLOT_LEFT + 2} y={toY(market.buyers[0]) - 6} fontSize="11" fontWeight="700" className="fill-primary">Demand</text>
          <text x={PLOT_RIGHT} y={toY(market.sellers[TRADERS - 1]) - 6} textAnchor="end" fontSize="11" fontWeight="700" className="fill-secondary">Supply</text>
          {hasCap && <line x1={PLOT_LEFT} x2={PLOT_RIGHT} y1={toY(cap)} y2={toY(cap)} strokeWidth="5" className="stroke-error/40" />}
          <line x1={PLOT_LEFT} x2={PLOT_RIGHT} y1={toY(price)} y2={toY(price)} strokeWidth="1.8" strokeDasharray="6 4" className="stroke-base-content" />
          <text x={PLOT_RIGHT + 4} y={toY(price) + 4} fontSize="11" fontWeight="700" className="fill-base-content">${price}</text>
          {isRevealed && <circle cx={toX(clearing.sold)} cy={toY(clearingPrice)} r="5" strokeWidth="2.5" className="fill-base-100 stroke-base-content" />}
        </svg>
        <label className="block space-y-2">
          <span className="flex justify-between text-sm"><span>Price of a box</span><span className="font-bold">${price}</span></span>
          <input className="range range-accent range-sm" type="range" min="0" max={MAX_PRICE} step="1" value={price} aria-valuetext={`$${price}`} onChange={(event) => setPrice(Math.min(ceiling, Number(event.target.value)))} />
        </label>
        <p className="text-xs leading-5 text-base-content/60">Dashed line = price. Shaded columns = boxes sold. The part above the price is the buyer’s gain, and the part below is the grower’s.{hasCap ? ' Thick red line = price cap.' : ''}{isRevealed ? ' Circle = equilibrium.' : ''}</p>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">At ${price}</div>
          <div className="mt-2 text-3xl font-black">{heading}</div>
          <div className="mt-2 text-sm">{plural(trade.demanded, 'buyer')} · {plural(trade.supplied, 'grower')} · <strong>{trade.sold} sold</strong></div>
          <p className="mt-3 min-h-16 text-sm leading-5">{describePressure()}</p>
        </div>
        <div className="grid gap-2">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn btn-outline min-h-11 px-2 text-xs normal-case" disabled={!canMove} onClick={() => setPrice(price + Math.sign(trade.gap))}>Move price $1</button>
            <button type="button" className="btn btn-primary min-h-11 px-2 text-xs normal-case" disabled={!canMove} onClick={() => setPrice(settle(market, price, ceiling))}>Let it settle</button>
          </div>
          <button type="button" className="btn btn-ghost min-h-11 text-xs normal-case" aria-pressed={isRevealed} onClick={() => setIsRevealed(!isRevealed)}>{isRevealed ? 'Hide equilibrium' : 'Show equilibrium'}</button>
        </div>
        <div className="rounded-2xl bg-base-100 p-4">
          <div className="text-sm font-bold">Gains from trade</div>
          <dl className="mt-2 space-y-1 text-sm">
            {[['Buyers', trade.buyerGain], ['Growers', trade.sellerGain], ['Total', trade.totalGain]].map(([label, value]) => <div key={label} className="flex justify-between gap-3"><dt>{label}</dt><dd className="font-black">${value}</dd></div>)}
          </dl>
          {isRevealed && <p className="mt-2 text-xs leading-5 text-base-content/70">Without a cap, the price settles at ${clearingPrice} with {clearing.sold} sold and a total gain of ${clearing.totalGain}.</p>}
        </div>
      </div>
    </div>

    <div className="lab-grid lab-grid-wide">
      {groups.map((group) => <div key={group.key} className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="text-sm font-bold">{group.title}</div>
        <ul className="mt-3 grid grid-cols-4 gap-2 text-center">
          {group.limits.map((limit, index) => {
            const isTrading = index < trade.sold;
            const isWaiting = !isTrading && index < group.willing;
            return <li key={index} className={`rounded-xl border-2 px-1 py-2 ${isTrading ? group.active : isWaiting ? group.waiting : 'border-transparent bg-base-100/50 text-base-content/60'}`}>
              <span className="block text-sm font-black">${limit}</span>
              <span className="block text-[11px]">{isTrading ? group.done : isWaiting ? 'left out' : 'says no'}</span>
            </li>;
          })}
        </ul>
      </div>)}
    </div>

    <div className="lab-grid lab-grid-medium">
      <label className="block space-y-2"><span className="flex justify-between gap-3 text-sm"><span>Every buyer’s limit</span><span className="font-bold">{formatShift(demandShift)}</span></span><input className="range range-primary range-sm" type="range" min={SHIFT_MIN} max={SHIFT_MAX} step="4" value={demandShift} aria-valuetext={formatShift(demandShift)} onChange={(event) => changeMarket(Number(event.target.value), costShift)} /></label>
      <label className="block space-y-2"><span className="flex justify-between gap-3 text-sm"><span>Every grower’s limit</span><span className="font-bold">{formatShift(costShift)}</span></span><input className="range range-secondary range-sm" type="range" min={SHIFT_MIN} max={SHIFT_MAX} step="4" value={costShift} aria-valuetext={formatShift(costShift)} onChange={(event) => changeMarket(demandShift, Number(event.target.value))} /></label>
      <div className="space-y-2">
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm"><span>Price cap{hasCap ? <strong>: ${cap}</strong> : ''}</span><input type="checkbox" className="toggle toggle-error" checked={hasCap} onChange={(event) => changeCap(event.target.checked, cap)} /></label>
        <input className="range range-error range-sm" type="range" min="0" max={MAX_PRICE} step="1" value={cap} disabled={!hasCap} aria-label="Highest legal price" aria-valuetext={`$${cap}`} onChange={(event) => changeCap(true, Number(event.target.value))} />
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">A teaching model with one good and identical boxes. Each person trades one box at most, and a person whose limit equals the price still trades. In a shortage, the lab gives boxes to the buyers with the highest limits, so the total gain shown is the best case. Real shortages may be settled by queues, luck, or connections.</p>
  </div>;
}
