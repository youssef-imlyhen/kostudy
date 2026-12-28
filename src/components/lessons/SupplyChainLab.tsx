import { useMemo, useState } from 'react';
import { STAGES, USUAL_SALES, batchOrders, runChain, simulateSales, typicalSwing } from '../../utils/supplyChain';

const boxes = (value: number) => Math.round(value).toLocaleString('en-US');

function Choices<T extends string | number>({ label, options, value = null, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  value?: T | null;
  onChange: (next: T) => void;
}) {
  return <div>
    <div className="mb-2 text-sm">{label}</div>
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => <button key={option.id} type="button" className={`btn h-auto min-h-11 flex-1 px-3 py-2 text-xs normal-case ${option.id === value ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={option.id === value} onClick={() => onChange(option.id)}>{option.label}</button>)}
    </div>
  </div>;
}

function Result({ label, value, children }: { label: string; value: string; children: string }) {
  return <div className="text-center" role="status" aria-live="polite">
    <div className="text-xs font-bold uppercase tracking-wider text-primary">{label}</div>
    <div className="mt-1 text-2xl font-black tabular-nums sm:text-3xl">{value}</div>
    <p className="mt-2 min-h-16 text-sm leading-5">{children}</p>
  </div>;
}

function Answer({ isRight, answer, children }: { isRight: boolean; answer: string; children: string }) {
  return <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{isRight ? `Right: ${answer}.` : `The answer is ${answer}.`}</strong> {children}</p>;
}

function Facts({ caption, heading, columns, rows }: { caption: string; heading: string; columns: string[]; rows: { label: string; values: string[] }[] }) {
  return <table className="w-full rounded-2xl bg-base-100 text-sm">
    <caption className="mb-2 text-left text-sm font-bold">{caption}</caption>
    <thead className="text-xs"><tr><th scope="col" className="px-2 pt-2 text-left">{heading}</th>{columns.map((column) => <th key={column} scope="col" className="px-2 pt-2 text-right">{column}</th>)}</tr></thead>
    <tbody>
      {rows.map((row) => <tr key={row.label}>
        <th scope="row" className="px-2 py-2 text-left font-normal">{row.label}</th>
        {row.values.map((value, index) => <td key={index} className="px-2 py-2 text-right font-bold tabular-nums">{value}</td>)}
      </tr>)}
    </tbody>
  </table>;
}

interface ChartRow {
  label: string;
  amounts: number[] | null; // null: hidden until the learner predicts
}

const ROW_HEIGHT = 52;
const BAR_HEIGHT = 32;
const CHART_LEFT = 10;
const CHART_WIDTH = 320;

// One row of weekly bars for each stage. All rows share one scale, so their heights can be compared.
function ChainChart({ id, title, rows }: { id: string; title: string; rows: ChartRow[] }) {
  const visible = rows.flatMap((row) => row.amounts ?? []);
  const top = Math.max(280, ...visible);
  const describe = rows.map(({ label, amounts }) => (amounts
    ? `${label}: between ${boxes(Math.min(...amounts))} and ${boxes(Math.max(...amounts))} boxes a week`
    : `${label}: hidden until you predict`)).join('. ');

  return <svg viewBox={`0 0 340 ${rows.length * ROW_HEIGHT + 20}`} className="w-full rounded-xl bg-base-100" role="img" aria-labelledby={`${id}-title ${id}-description`}>
    <title id={`${id}-title`}>{title}</title>
    <desc id={`${id}-description`}>{`${describe}.`}</desc>
    {rows.map(({ label, amounts }, row) => {
      const base = row * ROW_HEIGHT + 48;
      const slot = CHART_WIDTH / (amounts?.length ?? 1);
      return <g key={label}>
        <text x={CHART_LEFT} y={base - BAR_HEIGHT - 3} fontSize="12" fontWeight="700" className="fill-base-content">{label}</text>
        {amounts
          ? <text x={CHART_LEFT + CHART_WIDTH} y={base - BAR_HEIGHT - 3} fontSize="12" textAnchor="end" className="fill-base-content">{`${boxes(Math.min(...amounts))} to ${boxes(Math.max(...amounts))}`}</text>
          : <text x="170" y={base - 8} fontSize="20" fontWeight="700" textAnchor="middle" className="fill-secondary">?</text>}
        {amounts?.map((amount, week) => <rect key={week} x={CHART_LEFT + week * slot + slot * 0.1} y={base - amount / top * BAR_HEIGHT} width={slot * 0.8} height={amount / top * BAR_HEIGHT} className={row === 0 ? 'fill-secondary' : 'fill-primary'} />)}
        <line x1={CHART_LEFT} x2={CHART_LEFT + CHART_WIDTH} y1={base} y2={base} className="stroke-base-content" strokeOpacity="0.4" />
      </g>;
    })}
    <text x="170" y={rows.length * ROW_HEIGHT + 13} fontSize="12" textAnchor="middle" className="fill-base-content">Weeks →</text>
  </svg>;
}

const WEEKS = 12;
const CHANGE_WEEK = 2; // counted from 0, so this is week 3
const RAISED_SALES = 110;

type Change = 'stays' | 'once';

const changeOptions: { id: Change; label: string }[] = [
  { id: 'stays', label: 'The rise stays' },
  { id: 'once', label: 'One week only' },
];
const coverOptions = [
  { id: 0, label: 'None' },
  { id: 0.5, label: 'Half a week' },
  { id: 1, label: '1 week' },
];
const peakGuesses = [110, 150, 260].map((id) => ({ id, label: `${id} boxes` }));

function RipplePanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [change, setChange] = useState<Change>('stays');
  const [cover, setCover] = useState(1);
  const hasGuessed = guess !== null;

  const sales = Array.from({ length: WEEKS }, (_, week) => (week === CHANGE_WEEK || (week > CHANGE_WEEK && change === 'stays') ? RAISED_SALES : USUAL_SALES));
  const orders = runChain(sales, { coverWeeks: cover, forecastWeeks: 1, sharesSales: false });
  const factory = orders[STAGES.length - 1];
  const factoryPeak = Math.max(...factory);

  const explain = () => {
    if (!hasGuessed) return 'In week 3, customers buy 110 boxes instead of 100. The shop orders 120: 110 to replace what it sold, and 10 to raise its own stock.';
    if (cover === 0) return 'Nobody adjusts any stock, so every stage passes on exactly what was sold. The wave does not grow.';
    const nextWeek = factory[CHANGE_WEEK + 1];
    return `Customers bought only 10 boxes more, but the factory makes ${boxes(factoryPeak)} in week 3 and ${boxes(nextWeek)} in week 4.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <ChainChart id="chain-ripple" title="Weekly sales and orders over 12 weeks" rows={[
        { label: 'Customers buy', amounts: sales },
        ...STAGES.map((stage, index) => ({ label: index === STAGES.length - 1 ? 'Factory makes' : `${stage} orders`, amounts: hasGuessed || index === 0 ? orders[index] : null })),
      ]} />
      <p className="text-xs leading-5 text-base-content/70">One bar for each week. The numbers on the right show the lowest and highest week.</p>
      {hasGuessed && <>
        <Choices label="What happens to sales in week 3?" options={changeOptions} value={change} onChange={setChange} />
        <Choices label="How much stock does each stage want to keep?" options={coverOptions} value={cover} onChange={setCover} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={hasGuessed ? 'Factory, busiest week' : 'Customers, week 3'} value={hasGuessed ? `${boxes(factoryPeak)} boxes` : '100 → 110 boxes'}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: how many boxes does the factory make in its busiest week?" options={peakGuesses} onChange={setGuess} />}
      {hasGuessed && <>
        <Answer isRight={guess === 260} answer="260 boxes">With one week of stock, each stage doubles the extra amount: 10, 20, 40, 80, 160. Each one treats a stock top-up as if it were new demand.</Answer>
        <Facts caption="Week 3, stage by stage" heading="Stage" columns={['Sent out', 'For stock', 'Total']} rows={STAGES.map((stage, index) => {
          const received = (index === 0 ? sales : orders[index - 1])[CHANGE_WEEK];
          const total = orders[index][CHANGE_WEEK];
          return { label: stage, values: [boxes(received), `+${boxes(total - received)}`, boxes(total)] };
        })} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">Each stage expects next week to be like this week. Suppliers always deliver in full, and nobody can send boxes back.</p>
    </div>
  </div>;
}

const SHOWN_WEEKS = 40;
const LONG_RUN_WEEKS = 20000;
const SALES_SWING = 5;
const longRunSales = simulateSales(LONG_RUN_WEEKS, SALES_SWING, 1);
const swingGuesses = [
  { id: 5, label: 'About 5 boxes' },
  { id: 20, label: 'About 20 boxes' },
  { id: 90, label: 'About 90 boxes' },
];

type Fix = 'delivery' | 'forecast' | 'sharing';

const fixes: { id: Fix; label: string; detail: string }[] = [
  { id: 'delivery', label: 'Faster delivery', detail: 'Keep stock for 2 weeks, not 3' },
  { id: 'forecast', label: 'Calmer forecast', detail: 'Average 8 weeks, not 4' },
  { id: 'sharing', label: 'Shared sales data', detail: 'Everyone sees what customers buy' },
];
const noFixes: Record<Fix, boolean> = { delivery: false, forecast: false, sharing: false };
const toRules = (active: Record<Fix, boolean>) => ({ coverWeeks: active.delivery ? 2 : 3, forecastWeeks: active.forecast ? 8 : 4, sharesSales: active.sharing });

function CalmPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [active, setActive] = useState(noFixes);
  const [seed, setSeed] = useState(2);
  const hasGuessed = guess !== null;

  const sales = useMemo(() => simulateSales(SHOWN_WEEKS, SALES_SWING, seed), [seed]);
  const orders = runChain(sales, toRules(active));
  const swings = useMemo(() => runChain(longRunSales, toRules(active)).map(typicalSwing), [active]);
  const startSwings = useMemo(() => runChain(longRunSales, toRules(noFixes)).map(typicalSwing), []);
  const factorySwing = swings[STAGES.length - 1];
  const fixCount = fixes.filter(({ id }) => active[id]).length;

  const explain = () => {
    if (!hasGuessed) return 'Sales go up and down a little by chance. A typical week is about 5 boxes away from the average of 100.';
    if (fixCount === 0) return 'Nothing real has changed. Each stage reacts to chance, and the next one reacts to that reaction.';
    if (fixCount === fixes.length) return 'With all three changes, the factory still swings more than sales do, but it can plan its work.';
    return `The factory’s swing was about ${boxes(startSwings[STAGES.length - 1])} boxes before. Customers buy exactly the same as before.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <ChainChart id="chain-calm" title="Weekly sales and orders over 40 weeks" rows={[
        { label: 'Customers buy', amounts: sales },
        ...STAGES.map((stage, index) => ({ label: index === STAGES.length - 1 ? 'Factory makes' : `${stage} orders`, amounts: hasGuessed ? orders[index] : null })),
      ]} />
      {hasGuessed && <>
        <div>
          <div className="mb-2 text-sm">Change how the chain works</div>
          <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label="Change how the chain works">
            {fixes.map(({ id, label, detail }) => <button key={id} type="button" className={`btn h-auto min-h-11 flex-col gap-1 px-3 py-2 text-xs normal-case ${active[id] ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={active[id]} onClick={() => setActive({ ...active, [id]: !active[id] })}>
              <span>{label}</span>
              <span className="font-normal">{detail}</span>
            </button>)}
          </div>
        </div>
        <button type="button" className="btn btn-primary h-auto min-h-11 w-full px-3 py-2 text-sm normal-case" onClick={() => setSeed(seed + 1)}>Show 40 other weeks</button>
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={hasGuessed ? 'Typical swing at the factory' : 'Typical swing in sales'} value={`${boxes(hasGuessed ? factorySwing : SALES_SWING)} boxes`}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: how large is the typical swing at the factory?" options={swingGuesses} onChange={setGuess} />}
      {hasGuessed && <>
        <Answer isRight={guess === 90} answer="about 90 boxes">The swing roughly doubles at every stage. Which single change calms the factory most?</Answer>
        <Facts caption="Typical swing in boxes" heading="Stage" columns={['At first', 'Now']} rows={[
          { label: 'Customers', values: [boxes(SALES_SWING), boxes(SALES_SWING)] },
          ...STAGES.map((stage, index) => ({ label: stage, values: [boxes(startSwings[index]), boxes(swings[index])] })),
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">The typical swing is the standard deviation, measured over {LONG_RUN_WEEKS.toLocaleString('en-US')} simulated weeks. The 40 weeks in the chart are one short example.</p>
    </div>
  </div>;
}

const SHOPS = 4;
const SHOP_SALES = 25;
const BATCH_TOP = 400;
const BATCH_BASE = 150;
const batchY = (amount: number) => BATCH_BASE - amount / BATCH_TOP * 124;
const shopFills = ['fill-primary', 'fill-secondary', 'fill-accent', 'fill-base-content/60'];

const intervalOptions = [
  { id: 1, label: 'Every week' },
  { id: 2, label: 'Every 2 weeks' },
  { id: 4, label: 'Every 4 weeks' },
];
type Timing = 'same' | 'spread';
const timingOptions: { id: Timing; label: string }[] = [
  { id: 'same', label: 'All in the same week' },
  { id: 'spread', label: 'Spread over the weeks' },
];
const batchGuesses = [100, 200, 400].map((id) => ({ id, label: `${id} boxes` }));

function BatchPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [interval, setIntervalWeeks] = useState(1);
  const [timing, setTiming] = useState<Timing>('same');
  const hasGuessed = guess !== null;

  const orders = batchOrders(SHOPS, SHOP_SALES, interval, timing === 'spread', WEEKS);
  const totals = Array.from({ length: WEEKS }, (_, week) => orders.reduce((sum, shop) => sum + shop[week], 0));
  const busiest = Math.max(...totals);
  const quietest = Math.min(...totals);
  const slot = 288 / WEEKS;

  const answer = (next: number) => {
    setGuess(next);
    setIntervalWeeks(4);
  };

  const explain = () => {
    if (!hasGuessed) return `Each of the ${SHOPS} shops sells exactly ${SHOP_SALES} boxes every week, and orders them every week.`;
    if (interval === 1) return 'Small, frequent orders look just like sales. The price is more deliveries and more paperwork.';
    if (timing === 'spread') return `Each shop still orders only every ${interval} weeks, but the orders fall in different weeks. The wholesaler sees a steady flow.`;
    return `Sales never change, but the wholesaler jumps between ${busiest} boxes and none.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 190" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="chain-batch-title chain-batch-description">
        <title id="chain-batch-title">Orders that reach the wholesaler over 12 weeks</title>
        <desc id="chain-batch-description">{`Orders by week: ${totals.join(', ')} boxes. Customers buy ${USUAL_SALES} boxes every week.`}</desc>
        {[0, 100, 200, 300, 400].map((tick) => <text key={tick} x="32" y={batchY(tick) + 4} fontSize="12" textAnchor="end" className="fill-base-content">{tick}</text>)}
        {orders.map((shop, index) => shop.map((amount, week) => {
          if (amount === 0) return null;
          const below = orders.slice(0, index).reduce((sum, other) => sum + other[week], 0);
          return <rect key={`${index}-${week}`} x={38 + week * slot + 3} y={batchY(below + amount)} width={slot - 6} height={batchY(below) - batchY(below + amount)} strokeWidth="1" className={`${shopFills[index]} stroke-base-100`} />;
        }))}
        <line x1="38" x2="326" y1={batchY(USUAL_SALES)} y2={batchY(USUAL_SALES)} strokeWidth="2" strokeDasharray="5 4" className="stroke-base-content" />
        <line x1="38" x2="326" y1={BATCH_BASE} y2={BATCH_BASE} className="stroke-base-content" strokeOpacity="0.5" />
        {totals.map((_, week) => <text key={week} x={38 + (week + 0.5) * slot} y="166" fontSize="12" textAnchor="middle" className="fill-base-content">{week + 1}</text>)}
        <text x="182" y="184" fontSize="12" textAnchor="middle" className="fill-base-content">Week</text>
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Bars: boxes ordered from the wholesaler, one block for each shop. Dashed line: boxes that customers buy.</p>
      {hasGuessed && <>
        <Choices label="How often does each shop order?" options={intervalOptions} value={interval} onChange={setIntervalWeeks} />
        <Choices label="When do the shops order?" options={timingOptions} value={timing} onChange={setTiming} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Wholesaler, busiest week" value={`${busiest} boxes`}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: to save on delivery, every shop now orders once every 4 weeks, all in the same week. What is the wholesaler’s busiest week?" options={batchGuesses} onChange={answer} />}
      {hasGuessed && <>
        <Answer isRight={guess === 400} answer="400 boxes">Four shops each order four weeks of sales at once: 4 × 4 × 25. Can you make the flow steady again without more deliveries?</Answer>
        <Facts caption="What the wholesaler sees" heading="Week" columns={['Boxes']} rows={[
          { label: 'Busiest week', values: [`${busiest}`] },
          { label: 'Quietest week', values: [`${quietest}`] },
          { label: 'Average week', values: [boxes(totals.reduce((sum, total) => sum + total, 0) / WEEKS)] },
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">There is no chance and no forecast here. The swing comes only from how the orders are grouped.</p>
    </div>
  </div>;
}

type View = 'ripple' | 'calm' | 'batch';

const tabs: { id: View; label: string }[] = [
  { id: 'ripple', label: 'Follow one change' },
  { id: 'calm', label: 'Calm the chain' },
  { id: 'batch', label: 'Group the orders' },
];

export default function SupplyChainLab() {
  const [view, setView] = useState<View>('ripple');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'ripple' && <RipplePanel />}
    {view === 'calm' && <CalmPanel />}
    {view === 'batch' && <BatchPanel />}
  </div>;
}
