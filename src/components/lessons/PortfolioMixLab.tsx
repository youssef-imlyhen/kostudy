import { useState } from 'react';
import {
  BOLD_FUND,
  CALM_FUND,
  STOCK_RISK,
  TWIN_FUND,
  equalStocksRisk,
  lowestRiskShare,
  mixAverage,
  mixRisk,
  sharedRisk,
  twinYears,
} from '../../utils/portfolioRisk';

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

function Slider({ label, value, display, min, max, onChange }: { label: string; value: number; display: string; min: number; max: number; onChange: (next: number) => void }) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="shrink-0 font-bold tabular-nums">{display}</span></span>
    <input className="range range-primary range-sm" type="range" min={min} max={max} step={1} value={value} aria-valuetext={display} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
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

function Facts({ caption, columns, rows }: { caption: string; columns: string[]; rows: { label: string; values: string[] }[] }) {
  return <table className="w-full rounded-2xl bg-base-100 text-sm">
    <caption className="mb-2 text-left text-sm font-bold">{caption}</caption>
    <thead className="text-xs"><tr>{columns.map((column, index) => <th key={column} scope="col" className={`px-2 pt-2 ${index === 0 ? 'text-left' : 'text-right'}`}>{column}</th>)}</tr></thead>
    <tbody>
      {rows.map((row) => <tr key={row.label}>
        <th scope="row" className="px-2 py-2 text-left font-normal">{row.label}</th>
        {row.values.map((value, index) => <td key={index} className="px-2 py-2 text-right font-bold tabular-nums">{value}</td>)}
      </tr>)}
    </tbody>
  </table>;
}

const percent = (value: number) => `${value.toFixed(1)}%`;
const signed = (value: number, digits: number) => {
  const text = Math.abs(value).toFixed(digits);
  if (Number(text) === 0) return text;
  return `${value < 0 ? '−' : '+'}${text}`;
};

const yearX = (index: number) => 58 + index * 37;
const returnY = (value: number) => 134 - value * 2.2;
const twinGuesses = [20, 14, 10, 0].map((id) => ({ id, label: `About ${id}%` }));

function PairPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [tenths, setTenths] = useState(0);
  const hasGuessed = guess !== null;
  const correlation = tenths / 10;
  const years = twinYears(correlation);
  const risk = mixRisk(TWIN_FUND, TWIN_FUND, 0.5, correlation);
  const line = (key: 'first' | 'second' | 'mix') => years.map((year, index) => `${yearX(index)},${returnY(year[key]).toFixed(1)}`).join(' ');

  const explain = () => {
    if (!hasGuessed) return 'Each fund earns 8% in an average year and has a standard deviation of 20%.';
    if (tenths === 10) return 'Both funds do exactly the same every year, so their lines lie on top of each other. Mixing them changes nothing.';
    if (tenths === -10) return 'When one fund is above its average, the other is below it by the same amount. The mix earns 8% every year.';
    if (tenths === 0) return 'The funds do not follow each other. In some years their swings add up, and in others they cancel.';
    if (tenths > 0) return 'The funds tend to swing in the same direction, so less of each swing is cancelled.';
    return 'The funds tend to swing in opposite directions, so more of each swing is cancelled.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 238" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="mix-pair-title mix-pair-description">
        <title id="mix-pair-title">Yearly returns of two funds{hasGuessed ? ' and their mix' : ''}</title>
        <desc id="mix-pair-description">{years.map((year, index) => `Year ${index + 1}: fund A ${signed(year.first, 0)}%, fund B ${signed(year.second, 0)}%${hasGuessed ? `, mix ${signed(year.mix, 0)}%` : ''}`).join('. ')}.</desc>
        <text x="10" y="15" fontSize="11" className="fill-base-content">Return in each year</text>
        {[-20, 0, 20, 40].map((tick) => <g key={tick}>
          <line x1="46" x2="328" y1={returnY(tick)} y2={returnY(tick)} className={tick === 0 ? 'stroke-base-content/60' : 'stroke-base-content/15'} />
          <text x="41" y={returnY(tick) + 4} fontSize="10" textAnchor="end" className="fill-base-content">{signed(tick, 0)}%</text>
        </g>)}
        <polyline points={line('first')} fill="none" strokeWidth="2" strokeLinejoin="round" className="stroke-primary" />
        <polyline points={line('second')} fill="none" strokeWidth="2" strokeDasharray="5 4" strokeLinejoin="round" className="stroke-accent" />
        {hasGuessed && <>
          <polyline points={line('mix')} fill="none" strokeWidth="4" strokeLinejoin="round" className="stroke-secondary" />
          {years.map((year, index) => <circle key={index} cx={yearX(index)} cy={returnY(year.mix)} r="4.5" className="fill-secondary" />)}
        </>}
        {years.map((_, index) => <text key={index} x={yearX(index)} y="216" fontSize="10" textAnchor="middle" className="fill-base-content">{index + 1}</text>)}
        <text x="187" y="231" fontSize="11" textAnchor="middle" className="fill-base-content">Year</text>
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Thin solid line: fund A. Dashed line: fund B.{hasGuessed ? ' Thick line with dots: half of the money in each.' : ''}</p>
      {hasGuessed && <Slider label="Correlation between the funds" value={tenths} display={signed(correlation, 1)} min={-10} max={10} onChange={setTenths} />}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={hasGuessed ? `Mix at correlation ${signed(correlation, 1)}` : 'Two funds, correlation 0'} value={hasGuessed ? `${percent(risk)} risk` : '? risk'}>{explain()}</Result>
      {!hasGuessed && <Choices label="You put half of your money in each fund. Predict: what is the standard deviation of the mix?" options={twinGuesses} onChange={setGuess} />}
      {hasGuessed && <>
        <Answer isRight={guess === 14} answer="about 14%">At correlation 0, some swings cancel, but not all of them. Now move the slider and watch the thick line.</Answer>
        <Facts caption="All eight years" columns={['Money in', 'Average', 'Risk']} rows={[
          { label: 'Only fund A', values: [percent(TWIN_FUND.average), percent(TWIN_FUND.risk)] },
          { label: 'Only fund B', values: [percent(TWIN_FUND.average), percent(TWIN_FUND.risk)] },
          { label: 'Half in each', values: [percent(mixAverage(TWIN_FUND, TWIN_FUND, 0.5)), percent(risk)] },
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">“Risk” in this lab is the standard deviation of the yearly returns. The eight years are invented, so that each correlation is exact. The money is split in half again at the start of each year.</p>
    </div>
  </div>;
}

const STEPS = 20;
const riskX = (risk: number) => 40 + risk * 12;
const averageY = (average: number) => 200 - average * 15;
const mixCorrelations = [-0.5, 0, 0.5, 1].map((id) => ({ id, label: signed(id, 1) }));
const mixGuesses = [
  { id: 'up', label: 'It rises to about 12%' },
  { id: 'same', label: 'It stays at 10%' },
  { id: 'down', label: 'It falls to about 9%' },
];
const mixCurve = (correlation: number) => Array.from({ length: STEPS * 2 + 1 }, (_, index) => {
  const share = index / (STEPS * 2);
  return `${riskX(mixRisk(CALM_FUND, BOLD_FUND, share, correlation)).toFixed(1)},${averageY(mixAverage(CALM_FUND, BOLD_FUND, share)).toFixed(1)}`;
}).join(' ');

function SharePanel() {
  const [guess, setGuess] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [correlation, setCorrelation] = useState(0);
  const hasGuessed = guess !== null;
  const share = step / STEPS;
  const sharePercent = Math.round(share * 100);
  const risk = mixRisk(CALM_FUND, BOLD_FUND, share, correlation);
  const average = mixAverage(CALM_FUND, BOLD_FUND, share);
  const bestShare = lowestRiskShare(CALM_FUND, BOLD_FUND, correlation);

  const answer = (next: string) => {
    setGuess(next);
    setStep(STEPS / 5);
    setCorrelation(0);
  };

  const explain = () => {
    if (step === 0) return 'All of your money is in the calm fund. It earns 4% in an average year.';
    if (step === STEPS) return 'All of your money is in the bold fund. It has the highest average and the largest swings.';
    if (correlation === 1) return 'The funds move in step, so nothing cancels. The risk is simply the weighted average of the two risks.';
    if (Math.abs(risk - CALM_FUND.risk) < 0.001) return 'This mix swings exactly as much as the calm fund alone, but its average is higher.';
    if (risk < CALM_FUND.risk) return 'This mix swings less than the calm fund alone, and its average is higher.';
    return 'The average is higher than in the calm fund, but the mix also swings more.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 238" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="mix-share-title mix-share-description">
        <title id="mix-share-title">Average return and risk of each possible mix</title>
        <desc id="mix-share-description">{`The calm fund has an average of 4% and a risk of 10%. The bold fund has an average of 10% and a risk of 20%. ${hasGuessed ? `With ${sharePercent}% in the bold fund and a correlation of ${signed(correlation, 1)}, the mix has an average of ${percent(average)} and a risk of ${percent(risk)}.` : 'The mixes are hidden until you predict.'}`}</desc>
        <text x="10" y="15" fontSize="11" className="fill-base-content">Average return</text>
        {[2, 4, 6, 8, 10].map((tick) => <g key={tick}>
          <line x1="40" x2="328" y1={averageY(tick)} y2={averageY(tick)} className="stroke-base-content/15" />
          <text x="35" y={averageY(tick) + 4} fontSize="10" textAnchor="end" className="fill-base-content">{tick}%</text>
        </g>)}
        <line x1={riskX(CALM_FUND.risk)} x2={riskX(CALM_FUND.risk)} y1="28" y2="200" strokeDasharray="2 3" className="stroke-base-content/50" />
        {hasGuessed
          ? <>
            <polyline points={mixCurve(1)} fill="none" strokeWidth="1.5" strokeDasharray="5 4" className="stroke-base-content/60" />
            <polyline points={mixCurve(correlation)} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-primary" />
          </>
          : <text x={riskX(14)} y={averageY(7)} fontSize="24" fontWeight="700" textAnchor="middle" className="fill-secondary">?</text>}
        {[CALM_FUND, BOLD_FUND].map((fund) => <circle key={fund.average} cx={riskX(fund.risk)} cy={averageY(fund.average)} r="5" strokeWidth="2" className="fill-base-100 stroke-base-content" />)}
        <text x={riskX(CALM_FUND.risk) + 10} y={averageY(CALM_FUND.average) + 14} fontSize="11" className="fill-base-content">Calm fund</text>
        <text x={riskX(BOLD_FUND.risk)} y={averageY(BOLD_FUND.average) - 11} fontSize="11" textAnchor="middle" className="fill-base-content">Bold fund</text>
        <circle cx={riskX(risk)} cy={averageY(average)} r="6" className="fill-secondary" />
        {[0, 5, 10, 15, 20].map((tick) => <text key={tick} x={riskX(tick)} y="215" fontSize="10" textAnchor="middle" className="fill-base-content">{tick}%</text>)}
        <text x="184" y="231" fontSize="11" textAnchor="middle" className="fill-base-content">Risk (standard deviation)</text>
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Filled dot: your mix. Dotted line: the risk of the calm fund.{hasGuessed ? ' Solid line: all mixes. Dashed line: all mixes at correlation +1.' : ''}</p>
      {hasGuessed && <>
        <Slider label="Money in the bold fund" value={step} display={`${sharePercent}%`} min={0} max={STEPS} onChange={setStep} />
        <Choices label="Correlation between the funds" options={mixCorrelations} value={correlation} onChange={setCorrelation} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={`${sharePercent}% in the bold fund`} value={`${percent(risk)} risk`}>{explain()}</Result>
      {!hasGuessed && <Choices label="The bold fund swings twice as much, and the correlation is 0. You move 20% of your money into it. Predict: what happens to your risk?" options={mixGuesses} onChange={answer} />}
      {hasGuessed && <>
        <Answer isRight={guess === 'down'} answer="that it falls to about 9%">You gave up a fifth of the calm swings and added a few bold ones that do not follow them. The average also rose, from 4% to 5.2%.</Answer>
        <Facts caption={`Correlation ${signed(correlation, 1)}`} columns={['Mix', 'Bold', 'Average', 'Risk']} rows={[
          { label: 'Only calm', values: ['0%', percent(CALM_FUND.average), percent(CALM_FUND.risk)] },
          { label: 'Your mix', values: [`${sharePercent}%`, percent(average), percent(risk)] },
          { label: 'Lowest risk', values: [`${Math.round(bestShare * 100)}%`, percent(mixAverage(CALM_FUND, BOLD_FUND, bestShare)), percent(mixRisk(CALM_FUND, BOLD_FUND, bestShare, correlation))] },
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">The averages, risks, and correlations are invented and treated as known. In real life, you can only estimate them from the past, and they change. The lowest risk is not automatically the best choice.</p>
    </div>
  </div>;
}

const MOST_STOCKS = 50;
const countX = (count: number) => 40 + (count - 1) * 5.8;
const stockY = (risk: number) => 200 - risk * 5.4;
const stockCorrelations = [0, 0.25, 0.5].map((id) => ({ id, label: signed(id, id === 0 ? 0 : 2) }));
const stockGuesses = [4, 15, 28].map((id) => ({ id, label: `About ${id}%` }));
const stockCurve = (correlation: number) => Array.from({ length: MOST_STOCKS }, (_, index) => `${countX(index + 1).toFixed(1)},${stockY(equalStocksRisk(index + 1, correlation)).toFixed(1)}`).join(' ');

function StocksPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [count, setCount] = useState(1);
  const [correlation, setCorrelation] = useState(0.25);
  const hasGuessed = guess !== null;
  const risk = equalStocksRisk(count, correlation);
  const floor = sharedRisk(correlation);

  const answer = (next: number) => {
    setGuess(next);
    setCount(MOST_STOCKS);
    setCorrelation(0.25);
  };

  const explain = () => {
    if (count === 1) return 'With a single stock, there is nothing that could cancel its swings.';
    if (correlation === 0) return 'Each stock has only its own good and bad luck. With enough stocks, almost all of it cancels.';
    return `Swings that belong to single stocks cancel. The part that all stocks share stays, and it alone is ${percent(floor)}.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 238" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="mix-stocks-title mix-stocks-description">
        <title id="mix-stocks-title">Risk of a mix with more and more stocks</title>
        <desc id="mix-stocks-description">{hasGuessed ? `At correlation ${signed(correlation, 2)}: ${[1, 2, 10, MOST_STOCKS].map((item) => `${item} ${item === 1 ? 'stock' : 'stocks'}, ${percent(equalStocksRisk(item, correlation))}`).join('. ')}. The risk never falls below ${percent(floor)}.` : 'One stock has a risk of 30%. The curve is hidden until you predict.'}</desc>
        <text x="10" y="15" fontSize="11" className="fill-base-content">Risk (standard deviation)</text>
        {[0, 10, 20, 30].map((tick) => <g key={tick}>
          <line x1="40" x2="328" y1={stockY(tick)} y2={stockY(tick)} className="stroke-base-content/15" />
          <text x="35" y={stockY(tick) + 4} fontSize="10" textAnchor="end" className="fill-base-content">{tick}%</text>
        </g>)}
        {hasGuessed
          ? <>
            <line x1="40" x2="328" y1={stockY(floor)} y2={stockY(floor)} strokeWidth="1.5" strokeDasharray="5 4" className="stroke-base-content/70" />
            <polyline points={stockCurve(correlation)} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-primary" />
          </>
          : <text x="184" y={stockY(15)} fontSize="24" fontWeight="700" textAnchor="middle" className="fill-secondary">?</text>}
        <circle cx={countX(count)} cy={stockY(risk)} r="6" className="fill-secondary" />
        {[1, 10, 20, 30, 40, 50].map((tick) => <text key={tick} x={countX(tick)} y="215" fontSize="10" textAnchor="middle" className="fill-base-content">{tick}</text>)}
        <text x="184" y="231" fontSize="11" textAnchor="middle" className="fill-base-content">Number of stocks</text>
      </svg>
      {hasGuessed && <>
        <p className="text-xs leading-5 text-base-content/70">Solid line: risk of the mix. Dashed line: the shared part of the risk.</p>
        <Slider label="Number of stocks" value={count} display={`${count}`} min={1} max={MOST_STOCKS} onChange={setCount} />
        <Choices label="Correlation between each pair of stocks" options={stockCorrelations} value={correlation} onChange={setCorrelation} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={count === 1 ? '1 stock' : `${count} stocks`} value={`${percent(risk)} risk`}>{explain()}</Result>
      {!hasGuessed && <Choices label="Each stock has a risk of 30%, and each pair has a correlation of +0.25. Predict: what is the risk of a mix of 50 such stocks?" options={stockGuesses} onChange={answer} />}
      {hasGuessed && <>
        <Answer isRight={guess === 15} answer="about 15%">Fifty stocks cut the risk in half, but the first ten did most of the work. After that, the curve is almost flat.</Answer>
        <Facts caption={`Correlation ${signed(correlation, correlation === 0 ? 0 : 2)}`} columns={['Stocks', 'Risk']} rows={[
          ...[1, 10, MOST_STOCKS].map((item) => ({ label: `${item}`, values: [percent(equalStocksRisk(item, correlation))] })),
          { label: 'No limit', values: [percent(floor)] },
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">All stocks have a risk of {STOCK_RISK}%, you put the same amount in each, and each pair has the same correlation. Real stocks differ, and in a crisis their correlations often rise.</p>
    </div>
  </div>;
}

type View = 'pair' | 'share' | 'stocks';

const tabs: { id: View; label: string }[] = [
  { id: 'pair', label: 'Mix two funds' },
  { id: 'share', label: 'Change the mix' },
  { id: 'stocks', label: 'Add more stocks' },
];

export default function PortfolioMixLab() {
  const [view, setView] = useState<View>('pair');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'pair' && <PairPanel />}
    {view === 'share' && <SharePanel />}
    {view === 'stocks' && <StocksPanel />}
  </div>;
}
