import { useState } from 'react';

const PAYMENT = 1000;
const LAST_YEAR = 20;
const MAX_MOVE_RATE = 12;
const MAX_OFFER_RATE = 15;
const PRICE = 4000;
const TALLEST_PAYMENT = 6000;

const offers = [
  { name: 'Steady', payments: [1000, 1000, 1000, 1000, 1000] },
  { name: 'Early', payments: [2000, 1500, 1000, 500, 0] },
  { name: 'Late', payments: [0, 0, 0, 0, 6000] },
];

const YEAR_LEFT = 12;
const YEAR_COLUMN = 15;
const YEAR_BOTTOM = 186;
const YEAR_HEIGHT = 146;

const OFFER_LEFT = 10;
const OFFER_COLUMN = 64;
const OFFER_BOTTOM = 192;
const OFFER_HEIGHT = 146;

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const formatMoney = (value: number) => `$${Math.round(value).toLocaleString('en-US')}`;
const formatNet = (value: number) => `${value < 0 ? '−' : '+'}${formatMoney(Math.abs(value))}`;
// Positive years move money forward. Negative years divide by the same factor.
const moveMoney = (amount: number, rate: number, years: number) => amount * (1 + rate / 100) ** years;
const presentValues = (payments: number[], rate: number) => payments.map((payment, index) => moveMoney(payment, rate, -(index + 1)));

function MovePanel() {
  const [rate, setRate] = useState(7);
  const [paidYear, setPaidYear] = useState(10);
  const [viewYear, setViewYear] = useState(10);

  const values = Array.from({ length: LAST_YEAR + 1 }, (_, year) => moveMoney(PAYMENT, rate, year - paidYear));
  const tallest = Math.max(...values);
  const worth = values[viewYear];
  const distance = viewYear - paidYear;
  const factor = (1 + rate / 100).toFixed(2);
  const centerX = (year: number) => YEAR_LEFT + (year + 0.5) * YEAR_COLUMN;
  const topY = (value: number) => YEAR_BOTTOM - value / tallest * YEAR_HEIGHT;
  const labelX = Math.min(Math.max(centerX(viewYear), 40), 300);

  const explain = () => {
    if (distance === 0) return 'You are looking from the year the payment arrives, so nothing needs to change.';
    if (rate === 0) return 'At 0%, money cannot grow, so the date makes no difference.';
    if (distance < 0) return `${formatMoney(worth)} in year ${viewYear} would grow to ${formatMoney(PAYMENT)} by year ${paidYear}. Each step back divides by ${factor}.`;
    return `${formatMoney(PAYMENT)} in year ${paidYear} would grow to ${formatMoney(worth)} by year ${viewYear}. Each step forward multiplies by ${factor}.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 214" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="present-value-move-title present-value-move-description">
        <title id="present-value-move-title">One payment seen from every year</title>
        <desc id="present-value-move-description">{`${formatMoney(PAYMENT)} paid in year ${paidYear} is worth ${formatMoney(worth)} in year ${viewYear} at ${rate}% a year.`}</desc>
        {values.map((value, year) => <rect key={year} x={YEAR_LEFT + year * YEAR_COLUMN + 1.5} width={YEAR_COLUMN - 3} y={topY(value)} height={YEAR_BOTTOM - topY(value)} rx="2" className={year === viewYear ? 'fill-primary' : year === paidYear ? 'fill-secondary' : 'fill-base-content/20'} />)}
        <line x1={YEAR_LEFT} x2={YEAR_LEFT + (LAST_YEAR + 1) * YEAR_COLUMN} y1={YEAR_BOTTOM} y2={YEAR_BOTTOM} strokeWidth="1" className="stroke-base-content/50" />
        <line x1={centerX(viewYear)} x2={centerX(viewYear)} y1="24" y2={topY(worth)} strokeWidth="1.2" strokeDasharray="3 3" className="stroke-primary" />
        <text x={labelX} y="18" textAnchor="middle" fontSize="13" fontWeight="700" className="fill-base-content">{formatMoney(worth)}</text>
        {[0, 5, 10, 15, 20].map((year) => <text key={year} x={centerX(year)} y={YEAR_BOTTOM + 14} textAnchor="middle" fontSize="10" className="fill-base-content/70">{year}</text>)}
        <text x="170" y={YEAR_BOTTOM + 25} textAnchor="middle" fontSize="9" className="fill-base-content/70">year (0 = today)</text>
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-primary" aria-hidden="true" />the year you look from</span>
        <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-secondary" aria-hidden="true" />the year it is paid</span>
      </div>
      <p className="text-xs leading-5 text-base-content/60">Every bar is the same payment, valued in a different year. The tallest bar always fills the chart, so compare bars with each other.</p>
    </div>

    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Worth in year {viewYear}</div>
        <div className="mt-1 text-4xl font-black">{formatMoney(worth)}</div>
        <div className="mt-2 text-sm font-bold">{distance === 0 ? `${formatMoney(PAYMENT)}, unchanged` : <>{formatMoney(PAYMENT)} {distance < 0 ? '÷' : '×'} {factor}<sup>{Math.abs(distance)}</sup></>}</div>
        <p className="mt-2 min-h-16 text-sm leading-5">{explain()}</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="btn btn-primary min-h-11 px-2 text-xs normal-case" disabled={viewYear === 0} onClick={() => setViewYear(viewYear - 1)}>1 year earlier</button>
        <button type="button" className="btn btn-primary min-h-11 px-2 text-xs normal-case" disabled={viewYear === LAST_YEAR} onClick={() => setViewYear(viewYear + 1)}>1 year later</button>
      </div>
      <label className="block space-y-2"><span className="flex justify-between gap-3 text-sm"><span>Look from year</span><span className="font-bold">{viewYear}</span></span><input className="range range-primary range-sm" type="range" min="0" max={LAST_YEAR} step="1" value={viewYear} aria-valuetext={`Year ${viewYear}`} onChange={(event) => setViewYear(Number(event.target.value))} /></label>
      <label className="block space-y-2"><span className="flex justify-between gap-3 text-sm"><span>{formatMoney(PAYMENT)} is paid in year</span><span className="font-bold">{paidYear}</span></span><input className="range range-secondary range-sm" type="range" min="0" max={LAST_YEAR} step="1" value={paidYear} aria-valuetext={`Year ${paidYear}`} onChange={(event) => setPaidYear(Number(event.target.value))} /></label>
      <label className="block space-y-2"><span className="flex justify-between gap-3 text-sm"><span>Yearly rate</span><span className="font-bold">{rate}%</span></span><input className="range range-accent range-sm" type="range" min="0" max={MAX_MOVE_RATE} step="1" value={rate} aria-valuetext={`${rate}%`} onChange={(event) => setRate(Number(event.target.value))} /></label>
    </div>
  </div>;
}

function OfferPanel() {
  const [rate, setRate] = useState(0);
  const [selected, setSelected] = useState(0);

  const results = offers.map((offer) => {
    const values = presentValues(offer.payments, rate);
    const worth = sum(values);
    return { ...offer, values, worth, net: worth - PRICE };
  });
  const offer = results[selected];
  const best = results.reduce((top, item) => (item.worth > top.worth ? item : top));
  const barX = (index: number) => OFFER_LEFT + index * OFFER_COLUMN + 9;
  const heightOf = (value: number) => value / TALLEST_PAYMENT * OFFER_HEIGHT;

  return <div className="space-y-5">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Offer">
      {offers.map((item, index) => <button key={item.name} type="button" className={`btn min-h-11 px-2 normal-case ${index === selected ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={index === selected} onClick={() => setSelected(index)}>{item.name}</button>)}
    </div>
    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <svg viewBox="0 0 340 214" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="present-value-offer-title present-value-offer-description">
          <title id="present-value-offer-title">Payments of the {offer.name} offer and their value today</title>
          <desc id="present-value-offer-description">{offer.payments.map((payment, index) => `Year ${index + 1}: ${formatMoney(payment)} paid, worth ${formatMoney(offer.values[index])} today.`).join(' ')}</desc>
          {offer.payments.map((payment, index) => {
            const x = barX(index);
            const middle = x + 23;
            const top = OFFER_BOTTOM - heightOf(payment);
            return <g key={index}>
              {payment > 0 && <>
                <rect x={x} width="46" y={top} height={heightOf(payment)} rx="3" strokeWidth="1.2" strokeDasharray="4 3" className="fill-base-content/5 stroke-base-content/50" />
                <rect x={x} width="46" y={OFFER_BOTTOM - heightOf(offer.values[index])} height={heightOf(offer.values[index])} rx="3" className="fill-secondary" />
                <text x={middle} y={top - 17} textAnchor="middle" fontSize="12" fontWeight="700" className="fill-base-content">{formatMoney(offer.values[index])}</text>
                <text x={middle} y={top - 5} textAnchor="middle" fontSize="9" className="fill-base-content/70">of {formatMoney(payment)}</text>
              </>}
              {payment === 0 && <text x={middle} y={OFFER_BOTTOM - 6} textAnchor="middle" fontSize="10" className="fill-base-content/60">nothing</text>}
              <text x={middle} y={OFFER_BOTTOM + 14} textAnchor="middle" fontSize="10" className="fill-base-content/70">year {index + 1}</text>
            </g>;
          })}
          <line x1={OFFER_LEFT} x2={OFFER_LEFT + offers[0].payments.length * OFFER_COLUMN} y1={OFFER_BOTTOM} y2={OFFER_BOTTOM} strokeWidth="1" className="stroke-base-content/50" />
        </svg>
        <p className="text-xs leading-5 text-base-content/60">Dashed outline = money paid that year. Solid bar = what it is worth today.</p>
        <label className="block space-y-2"><span className="flex justify-between gap-3 text-sm"><span>Rate you could earn elsewhere</span><span className="font-bold">{rate}%</span></span><input className="range range-accent range-sm" type="range" min="0" max={MAX_OFFER_RATE} step="0.5" value={rate} aria-valuetext={`${rate}%`} onChange={(event) => setRate(Number(event.target.value))} /></label>
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">{offer.name}: net present value</div>
          <div className="mt-1 text-4xl font-black">{formatNet(offer.net)}</div>
          <p className="mt-2 min-h-16 text-sm leading-5">Its payments are worth {formatMoney(offer.worth)} today, and it costs {formatMoney(PRICE)}. {offer.net < 0 ? `Earning ${rate}% elsewhere is better.` : `It beats earning ${rate}% elsewhere.`}</p>
        </div>
        <div>
          <div className="text-sm font-bold">All three offers cost {formatMoney(PRICE)} today</div>
          <ul className="mt-2 space-y-2 text-sm">
            {results.map((item) => <li key={item.name} className={`rounded-2xl border-2 bg-base-100 px-4 py-3 ${item === offer ? 'border-secondary' : 'border-transparent'}`}>
              <span className="flex justify-between gap-3 font-bold"><span>{item.name}{item === best ? ' (best)' : ''}</span><span>{formatNet(item.net)}</span></span>
              <span className="block text-xs leading-5 text-base-content/70">Pays {formatMoney(sum(item.payments))} in total, worth {formatMoney(item.worth)} today</span>
            </li>)}
          </ul>
        </div>
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">The model assumes that every payment arrives in full at the end of its year and that one rate fits all five years. It leaves out taxes and fees. This is a teaching model, not financial advice.</p>
  </div>;
}

export default function PresentValueLab() {
  const [view, setView] = useState<'move' | 'offers'>('move');
  const tabs = [{ id: 'move', label: 'Move one payment' }, { id: 'offers', label: 'Compare three offers' }] as const;

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'move' ? <MovePanel /> : <OfferPanel />}
  </div>;
}
