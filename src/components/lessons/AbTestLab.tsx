import { useState } from 'react';
import {
  DAILY_VISITORS,
  DAYS,
  THRESHOLD,
  anyFalseAlarm,
  bell,
  chanceError,
  pValue,
  planTest,
  runMetrics,
  runPeeking,
  sharedThreshold,
  startMetrics,
  startPeeking,
  visitorsNeeded,
} from '../../utils/abTest';

const RATE_A = 0.1;
const MAX_TESTS = 10000;
const visitorOptions = [500, 1000, 4000, 16000].map((count) => ({ id: count, label: count.toLocaleString('en-US') }));
const batchSizes = [1, 100, 1000];

const formatCount = (value: number) => value.toLocaleString('en-US');
const formatPercent = (share: number, digits = 0) => `${(share * 100).toFixed(digits)}%`;
const formatShare = (count: number, total: number) => (total === 0 ? '–' : formatPercent(count / total, 1));
const formatP = (p: number) => (p < 0.001 ? 'below 0.001' : p.toFixed(3));
const formatPoints = (gap: number) => `${gap > 0 ? '+' : gap < 0 ? '−' : ''}${Math.abs(gap * 100).toFixed(1)}`;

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

function Slider({ label, value, display, min, max, step, onChange }: { label: string; value: number; display: string; min: number; max: number; step: number; onChange: (next: number) => void }) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="shrink-0 font-bold tabular-nums">{display}</span></span>
    <input className="range range-primary range-sm" type="range" min={min} max={max} step={step} value={value} aria-valuetext={display} onChange={(event) => onChange(Number(event.target.value))} />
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

function Facts({ caption, columns, rows }: { caption: string; columns?: string[]; rows: { label: string; values: string[] }[] }) {
  return <table className="w-full rounded-2xl bg-base-100 text-sm">
    <caption className="mb-2 text-left text-sm font-bold">{caption}</caption>
    <thead className={columns ? 'text-xs' : 'sr-only'}><tr><th scope="col" className="px-3 pt-2 text-left">Measure</th>{(columns ?? ['Value']).map((column) => <th key={column} scope="col" className="px-3 pt-2 text-right">{column}</th>)}</tr></thead>
    <tbody>
      {rows.map((row) => <tr key={row.label}>
        <th scope="row" className="px-3 py-2 text-left font-normal">{row.label}</th>
        {row.values.map((value, index) => <td key={index} className="px-3 py-2 text-right font-bold tabular-nums">{value}</td>)}
      </tr>)}
    </tbody>
  </table>;
}

function RunButtons({ tests, onRun }: { tests: number; onRun: (count: number) => void }) {
  return <div>
    <div className="mb-2 text-sm">Run more tests</div>
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Run more tests">
      {batchSizes.map((batch) => <button key={batch} type="button" className="btn btn-primary h-auto min-h-11 px-2 py-2 text-xs normal-case" disabled={tests + batch > MAX_TESTS} onClick={() => onRun(batch)}>Run {formatCount(batch)}</button>)}
    </div>
  </div>;
}

// Bell curves over the measured gap, in percentage points.
const AXIS_MIN = -6;
const AXIS_MAX = 10;
const BASE_Y = 150;
const gapX = (points: number) => 16 + (points - AXIS_MIN) / (AXIS_MAX - AXIS_MIN) * 308;
const gapTicks = [-6, -4, -2, 0, 2, 4, 6, 8, 10];

const curvePoints = (center: number, error: number, peak: number, from = AXIS_MIN, to = AXIS_MAX) =>
  Array.from({ length: 201 }, (_, index) => {
    const points = from + (to - from) * index / 200;
    const height = bell((points - center) / error) / error / peak * 128;
    return `${gapX(points).toFixed(1)},${(BASE_Y - height).toFixed(1)}`;
  }).join(' ');
const areaPoints = (center: number, error: number, peak: number, from: number, to: number) =>
  `${gapX(from).toFixed(1)},${BASE_Y} ${curvePoints(center, error, peak, from, to)} ${gapX(to).toFixed(1)},${BASE_Y}`;

function GapAxis() {
  return <g>
    <line x1="16" x2="324" y1={BASE_Y} y2={BASE_Y} className="stroke-base-content" strokeOpacity="0.5" />
    {gapTicks.map((tick) => <text key={tick} x={gapX(tick)} y="167" fontSize="12" textAnchor="middle" className="fill-base-content">{tick > 0 ? `+${tick}` : tick < 0 ? `−${-tick}` : tick}</text>)}
    <text x="170" y="188" fontSize="12" textAnchor="middle" className="fill-base-content">B minus A, in percentage points</text>
  </g>;
}

const chanceGuesses = [
  { id: 1, label: 'About 1 in 100' },
  { id: 15, label: 'About 15 in 100' },
  { id: 50, label: 'About 50 in 100' },
];

function ChancePanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [rateB, setRateB] = useState(12);
  const [visitors, setVisitors] = useState(1000);
  const hasGuessed = guess !== null;
  const gap = rateB / 100 - RATE_A;
  const p = pValue(RATE_A, rateB / 100, visitors);
  const error = chanceError(RATE_A, rateB / 100, visitors) * 100;
  const peak = bell(0) / error;
  const distance = Math.abs(rateB - RATE_A * 100);

  const explain = () => {
    if (!hasGuessed) return 'Page B got 20 more sign-ups. Even two identical pages rarely get exactly the same number, so how unusual is this gap?';
    if (gap === 0) return 'There is no gap at all. Any result from two identical pages is at least this large.';
    const start = `If the pages were identical, ${p < 0.001 ? 'fewer than 1 in 1,000 tests' : `about ${formatPercent(p, p < 0.1 ? 1 : 0)} of tests`} would show a gap at least this large.`;
    return `${start} ${p < THRESHOLD ? 'That is below the usual 5% line.' : 'That is not below the usual 5% line.'}`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 196" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="ab-chance-title ab-chance-description">
        <title id="ab-chance-title">Gaps that chance creates between two identical pages</title>
        <desc id="ab-chance-description">{`A bell curve centered on 0. The measured gap is ${formatPoints(gap)} points.${hasGuessed ? ` The p-value is ${formatP(p)}.` : ''}`}</desc>
        {hasGuessed && distance < -AXIS_MIN && <polygon points={areaPoints(0, error, peak, AXIS_MIN, -distance)} className="fill-secondary" fillOpacity="0.6" />}
        {hasGuessed && <polygon points={areaPoints(0, error, peak, distance, AXIS_MAX)} className="fill-secondary" fillOpacity="0.6" />}
        <polyline points={curvePoints(0, error, peak)} fill="none" strokeWidth="2.5" className="stroke-base-content" />
        <line x1={gapX(gap * 100)} x2={gapX(gap * 100)} y1="12" y2={BASE_Y} strokeWidth="2.5" strokeDasharray="6 4" className="stroke-primary" />
        <GapAxis />
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Curve: gaps between two identical pages. Dashed line: the measured gap.{hasGuessed ? ' Shaded: chance gaps at least this large, in either direction. Their share is the p-value.' : ''}</p>
      {hasGuessed && <>
        <Slider label="Sign-up rate of page B" value={rateB} display={`${rateB.toFixed(1)}%`} min={8} max={15} step={0.5} onChange={setRateB} />
        <Choices label="Visitors per page" options={visitorOptions} value={visitors} onChange={setVisitors} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={`A 10.0% · B ${rateB.toFixed(1)}%`} value={hasGuessed ? `p ${p < 0.001 ? '< 0.001' : `= ${p.toFixed(3)}`}` : '100 vs 120 sign-ups'}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: each page had 1,000 visitors. How often would two identical pages show a gap of 2 points or more?" options={chanceGuesses} onChange={setGuess} />}
      {hasGuessed && <>
        <Answer isRight={guess === 15} answer="about 15 in 100">With 1,000 visitors per page, a 2-point gap is not unusual. Now keep the same rates and choose 4,000 visitors.</Answer>
        <Facts caption="This test" rows={[
          { label: 'Sign-ups on page A', values: [formatCount(visitors * RATE_A)] },
          { label: 'Sign-ups on page B', values: [formatCount(Math.round(visitors * rateB / 100))] },
          { label: 'Gap', values: [`${formatPoints(gap)} points`] },
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">The p-value assumes that the pages are identical. It cannot tell you how likely that is.</p>
    </div>
  </div>;
}

const powerGuesses = [
  { id: 30, label: 'About 30 in 100' },
  { id: 60, label: 'About 60 in 100' },
  { id: 95, label: 'About 95 in 100' },
];

function PowerPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [effect, setEffect] = useState(2);
  const [visitors, setVisitors] = useState(1000);
  const hasGuessed = guess !== null;
  const rateB = RATE_A + effect / 100;
  const plan = planTest(RATE_A, rateB, visitors);
  const noEffectError = chanceError(RATE_A, RATE_A, visitors) * 100;
  const error = plan.error * 100;
  const limit = plan.limit * 100;
  const peak = bell(0) / Math.min(noEffectError, error);

  const explain = () => {
    if (!hasGuessed) return 'This time you know the truth: page B is better. But a test only reports a winner when the measured gap passes the dotted line.';
    if (plan.power >= 0.8) return `The test finds this improvement in ${formatPercent(plan.power)} of runs. Many teams plan for at least 80%.`;
    return `The improvement is real, but ${formatPercent(1 - plan.power)} of tests miss it. A result without a winner says little here.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 196" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="ab-power-title ab-power-description">
        <title id="ab-power-title">Measured gaps with and without a real improvement</title>
        <desc id="ab-power-description">{`One curve is centered on 0 and one on +${effect.toFixed(1)} points. Tests report a winner above +${limit.toFixed(1)} points.${hasGuessed ? ` Power is ${formatPercent(plan.power)}.` : ''}`}</desc>
        {hasGuessed && <polygon points={areaPoints(effect, error, peak, limit, AXIS_MAX)} className="fill-primary" fillOpacity="0.5" />}
        <polyline points={curvePoints(0, noEffectError, peak)} fill="none" strokeWidth="2" strokeDasharray="6 4" className="stroke-base-content" />
        <polyline points={curvePoints(effect, error, peak)} fill="none" strokeWidth="2.5" className="stroke-primary" />
        <line x1={gapX(limit)} x2={gapX(limit)} y1="8" y2={BASE_Y} strokeWidth="2" strokeDasharray="2 3" className="stroke-base-content" />
        <GapAxis />
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Dashed curve: identical pages. Solid curve: B is really better. Dotted line: p = 0.05.{hasGuessed ? ' Shaded: tests that find the improvement. Their share is the power.' : ''}</p>
      {hasGuessed && <>
        <Slider label="Real improvement" value={effect} display={`10% → ${(10 + effect).toFixed(1)}%`} min={0.5} max={5} step={0.5} onChange={setEffect} />
        <Choices label="Visitors per page" options={visitorOptions} value={visitors} onChange={setVisitors} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={`${formatCount(visitors)} visitors per page`} value={hasGuessed ? `Power ${formatPercent(plan.power)}` : '10% → 12%'}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: how many of 100 such tests will find the improvement?" options={powerGuesses} onChange={setGuess} />}
      {hasGuessed && <>
        <Answer isRight={guess === 30} answer="about 30 in 100">With 1,000 visitors per page, most tests miss a real improvement from 10% to 12%. How many visitors bring the power above 80%?</Answer>
        <Facts caption="Plan the test" rows={[
          { label: 'Visitors per page for 80% power', values: [formatCount(visitorsNeeded(RATE_A, rateB))] },
          { label: 'Real gap', values: [`+${effect.toFixed(1)} points`] },
          { label: 'Average gap in tests that find it', values: [`+${(plan.averageWin * 100).toFixed(1)} points`] },
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">When power is low, only lucky, oversized gaps pass the line. So the winners of small tests usually look better than they are.</p>
    </div>
  </div>;
}

const dayX = (day: number) => 36 + (day / DAYS) * 288;
const GAP_RANGE = 8;
const dayY = (gap: number) => 90 - Math.max(-GAP_RANGE, Math.min(GAP_RANGE, gap * 100)) / GAP_RANGE * 76;

const peekGuesses = [
  { id: 5, label: 'About 5 in 100' },
  { id: 10, label: 'About 10 in 100' },
  { id: 25, label: 'About 25 in 100' },
];

function PeekingPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  // This seed opens with a test that crosses the line early and then falls back.
  const [results, setResults] = useState(() => runPeeking(startPeeking(47514), 1));
  const hasGuessed = guess !== null;
  const { latest, tests } = results;
  const alarmDays = latest.flatMap(({ p }, index) => (p < THRESHOLD ? [index + 1] : []));
  const finalP = latest[DAYS - 1].p;

  const answer = (next: number) => {
    setGuess(next);
    // Start again, because the opening example was chosen and not random.
    setResults(runPeeking(startPeeking(2026), 100));
  };

  const explain = () => {
    if (alarmDays.length === 0) return `This test never crossed the line. On day ${DAYS}, p = ${formatP(finalP)}.`;
    const start = `If you stop at the first p below 0.05, you announce a winner on day ${alarmDays[0]}.`;
    return `${start} ${finalP < THRESHOLD ? `Here, even day ${DAYS} gives a false alarm.` : `On day ${DAYS}, p = ${formatP(finalP)} and the “winner” is gone.`}`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 208" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="ab-peek-title ab-peek-description">
        <title id="ab-peek-title">The gap between two identical pages over {DAYS} days</title>
        <desc id="ab-peek-description">{alarmDays.length === 0 ? 'The gap stays between the limits on every day.' : `The gap is outside the limits on day ${alarmDays.join(', ')}.`}</desc>
        {[-8, -4, 0, 4, 8].map((tick) => <text key={tick} x="28" y={dayY(tick / 100) + 4} fontSize="12" textAnchor="end" className="fill-base-content">{tick > 0 ? `+${tick}` : tick < 0 ? `−${-tick}` : tick}</text>)}
        <line x1="36" x2="324" y1={dayY(0)} y2={dayY(0)} className="stroke-base-content" strokeOpacity="0.4" />
        {[1, -1].map((side) => <polyline key={side} points={latest.map(({ limit }, index) => `${dayX(index + 1)},${dayY(side * limit)}`).join(' ')} fill="none" strokeWidth="2" strokeDasharray="5 4" className="stroke-base-content" />)}
        <polyline points={latest.map(({ gap }, index) => `${dayX(index + 1)},${dayY(gap)}`).join(' ')} fill="none" strokeWidth="2" className="stroke-primary" />
        {latest.map(({ gap, p }, index) => (p < THRESHOLD
          ? <rect key={index} x={dayX(index + 1) - 5} y={dayY(gap) - 5} width="10" height="10" strokeWidth="1.5" className="fill-secondary stroke-base-content" />
          : <circle key={index} cx={dayX(index + 1)} cy={dayY(gap)} r="3" className="fill-primary" />))}
        {[1, 5, 10, 15, 20].map((day) => <text key={day} x={dayX(day)} y="184" fontSize="12" textAnchor="middle" className="fill-base-content">{day}</text>)}
        <text x="180" y="201" fontSize="12" textAnchor="middle" className="fill-base-content">Day</text>
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Line: B minus A so far, in percentage points. Between the dashed lines, p is above 0.05. Square: a day with p below 0.05.</p>
      {hasGuessed && <RunButtons tests={tests} onRun={(count) => setResults(runPeeking(results, count))} />}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={hasGuessed ? `Test ${formatCount(tests)}` : 'Two identical pages'} value={alarmDays.length === 0 ? 'No false alarm' : `False alarm on day ${alarmDays[0]}`}>{explain()}</Result>
      {!hasGuessed && <Choices label={`Predict: you check every day for ${DAYS} days and stop at the first p below 0.05. How often do identical pages give you a “winner”?`} options={peekGuesses} onChange={answer} />}
      {hasGuessed && <>
        <Answer isRight={guess === 25} answer="about 25 in 100">Every look is another chance for luck to cross the line. The long-run share is about 24%. Run more tests to get close to it.</Answer>
        <Facts caption={`False winners in ${formatCount(tests)} tests`} columns={['Share']} rows={[
          { label: `Look once, on day ${DAYS}`, values: [formatShare(results.once, tests)] },
          { label: 'Look every 4 days', values: [formatShare(results.fiveLooks, tests)] },
          { label: 'Look every day', values: [formatShare(results.daily, tests)] },
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">Both pages have a true sign-up rate of 10%, with {DAILY_VISITORS} visitors per page each day. Looking is harmless if it cannot change when you stop.</p>
    </div>
  </div>;
}

const metricOptions = [1, 5, 10, 20].map((count) => ({ id: count, label: `${count}` }));
const metricGuesses = [
  { id: 5, label: 'About 5 in 100' },
  { id: 20, label: 'About 20 in 100' },
  { id: 64, label: 'About 64 in 100' },
];

function MetricsPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [metrics, setMetrics] = useState(20);
  const [results, setResults] = useState(() => startMetrics(20));
  const hasGuessed = guess !== null;
  const { latest, tests } = results;
  const winners = latest.filter((p) => p < THRESHOLD).length;
  const strict = sharedThreshold(metrics);

  const answer = (next: number) => {
    setGuess(next);
    setResults(runMetrics(results, metrics, 100));
  };
  const changeMetrics = (next: number) => {
    setMetrics(next);
    setResults(runMetrics(startMetrics(results.randomState), next, 100));
  };

  const explain = () => {
    if (!hasGuessed) return 'The pages are identical, but you compare clicks, sales, visit length, and 17 other measures. Each one gets its own p-value.';
    if (winners === 0) return 'In the latest test, no measure is below 0.05. Run another one.';
    return `In the latest test, ${winners} of ${metrics} ${metrics === 1 ? 'measure' : 'measures'} ${winners === 1 ? 'is' : 'are'} below 0.05. A report that shows only ${winners === 1 ? 'this one' : 'these'} would look convincing.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <div className="text-sm font-bold">{hasGuessed ? 'p-values in the latest test' : '20 measures, no real difference'}</div>
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-5" aria-label="p-value of each measure">
        {Array.from({ length: metrics }, (_, index) => {
          const p = latest[index];
          const isWinner = p !== undefined && p < THRESHOLD;
          return <li key={index} className={`min-w-0 rounded-lg border-2 px-1 py-2 text-center text-xs tabular-nums ${isWinner ? 'border-secondary bg-secondary font-bold text-secondary-content underline' : 'border-base-content/20 bg-base-100'}`}>{p === undefined ? '?' : p < 0.001 ? '<0.001' : p.toFixed(3)}</li>;
        })}
      </ul>
      <p className="text-xs leading-5 text-base-content/70">Filled and underlined: p below 0.05. Every one of them is a false alarm.</p>
      {hasGuessed && <>
        <Choices label="Measures that you compare" options={metricOptions} value={metrics} onChange={changeMetrics} />
        <RunButtons tests={tests} onRun={(count) => setResults(runMetrics(results, metrics, count))} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={hasGuessed ? `Test ${formatCount(tests)}` : 'Two identical pages'} value={hasGuessed ? `${winners} false ${winners === 1 ? 'alarm' : 'alarms'}` : '20 comparisons'}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: how often will at least one of the 20 measures show p below 0.05?" options={metricGuesses} onChange={answer} />}
      {hasGuessed && <>
        <Answer isRight={guess === 64} answer="about 64 in 100">All 20 measures stay quiet in only 0.95²⁰, or about 36%, of tests. A stricter line for each measure brings the total back to about 5%.</Answer>
        <Facts caption="Tests with at least one false winner" columns={['Yours', 'Expected']} rows={[
          { label: 'Line at 0.05', values: [formatShare(results.withWinner, tests), formatPercent(anyFalseAlarm(metrics), 1)] },
          { label: `Line at 0.05 ÷ ${metrics}`, values: [formatShare(results.withStrictWinner, tests), formatPercent(anyFalseAlarm(metrics, strict), 1)] },
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">The measures here are independent. Real measures often move together, which changes the exact share but not the problem.</p>
    </div>
  </div>;
}

type View = 'chance' | 'power' | 'peeking' | 'metrics';

const tabs: { id: View; label: string }[] = [
  { id: 'chance', label: 'Luck or not?' },
  { id: 'power', label: 'Find an effect' },
  { id: 'peeking', label: 'Trap: peeking' },
  { id: 'metrics', label: 'Trap: many measures' },
];

export default function AbTestLab() {
  const [view, setView] = useState<View>('chance');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'chance' && <ChancePanel />}
    {view === 'power' && <PowerPanel />}
    {view === 'peeking' && <PeekingPanel />}
    {view === 'metrics' && <MetricsPanel />}
  </div>;
}
