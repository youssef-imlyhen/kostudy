import { useMemo, useState } from 'react';

interface Setup {
  steps: number;
  upPercent: number;
}

interface Walk {
  path: number[];
  touchedAt: number | null;
}

interface Results {
  randomState: number;
  walks: number;
  touches: number;
  endTotal: number;
  endSquaredTotal: number;
  estimates: { walks: number; share: number }[];
  recent: Walk[];
}

const GOAL = 10;
const MAX_WALKS = 10000;
const WALKS_SHOWN = 12;
const MIN_WALKS_TO_REVEAL = 100;
const stepOptions = [25, 100, 400];
const upOptions = [50, 55, 60];
const guessOptions = [10, 30, 50, 70, 90];
const batchSizes = [1, 10, 100, 1000];

const startResults = (seed: number): Results => ({ randomState: seed * 7919, walks: 0, touches: 0, endTotal: 0, endSquaredTotal: 0, estimates: [], recent: [] });

// Returns the updated results instead of changing them, so the same state and batch always give the same walks.
const addWalks = (results: Results, { steps, upPercent }: Setup, count: number): Results => {
  let { randomState, walks, touches, endTotal, endSquaredTotal } = results;
  const estimates = [...results.estimates];
  const recent = [...results.recent];
  const upChance = upPercent / 100;
  const random = () => {
    randomState = (randomState + 0x6d2b79f5) | 0;
    let value = Math.imul(randomState ^ (randomState >>> 15), 1 | randomState);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };

  for (let index = 0; index < count; index += 1) {
    const path = [0];
    let position = 0;
    let touchedAt: number | null = null;
    for (let step = 1; step <= steps; step += 1) {
      position += random() < upChance ? 1 : -1;
      path.push(position);
      if (touchedAt === null && position === GOAL) touchedAt = step;
    }
    walks += 1;
    if (touchedAt !== null) touches += 1;
    endTotal += position;
    endSquaredTotal += position * position;
    if (count - index <= WALKS_SHOWN) recent.push({ path, touchedAt });
    // The chart has a logarithmic axis, so later points can be further apart.
    const lastRecorded = estimates.length > 0 ? estimates[estimates.length - 1].walks : 0;
    if (index === count - 1 || walks >= lastRecorded * 1.04) estimates.push({ walks, share: touches / walks });
  }
  return { randomState, walks, touches, endTotal, endSquaredTotal, estimates, recent: recent.slice(-WALKS_SHOWN) };
};

// Follows the probability of every position and removes walks as soon as they touch the goal.
const exactTouchChance = ({ steps, upPercent }: Setup) => {
  const up = upPercent / 100;
  let chances = new Map<number, number>([[0, 1]]);
  let touched = 0;
  for (let step = 0; step < steps; step += 1) {
    const next = new Map<number, number>();
    chances.forEach((chance, position) => {
      if (position + 1 === GOAL) touched += chance * up;
      else next.set(position + 1, (next.get(position + 1) ?? 0) + chance * up);
      next.set(position - 1, (next.get(position - 1) ?? 0) + chance * (1 - up));
    });
    chances = next;
  }
  return touched;
};

const formatPercent = (share: number) => `${(share * 100).toFixed(1)}%`;
const formatCount = (value: number) => value.toLocaleString('en-US');
const formatPosition = (value: number) => {
  const rounded = value.toFixed(1);
  if (Number(rounded) === 0) return '0.0';
  return value > 0 ? `+${rounded}` : rounded.replace('-', '−');
};

const estimateX = (walks: number) => 42 + (Math.log10(walks) / Math.log10(MAX_WALKS)) * 262;
const estimateY = (share: number) => 12 + (1 - share) * 126;

export default function RandomWalkLab() {
  const [setup, setSetup] = useState<Setup>({ steps: 100, upPercent: 50 });
  const [guess, setGuess] = useState<number | null>(null);
  const [seed, setSeed] = useState(1);
  const [results, setResults] = useState<Results>(() => startResults(1));
  const [isExactShown, setIsExactShown] = useState(false);

  const { steps, upPercent } = setup;
  const { walks, touches, recent, estimates } = results;
  const exact = useMemo(() => exactTouchChance(setup), [setup]);
  const upChance = upPercent / 100;
  const expectedEnd = steps * (2 * upChance - 1);
  const expectedSpread = Math.sqrt(steps * 4 * upChance * (1 - upChance));
  const estimate = walks > 0 ? touches / walks : 0;
  const averageEnd = walks > 0 ? results.endTotal / walks : 0;
  const spread = walks > 0 ? Math.sqrt(Math.max(0, results.endSquaredTotal / walks - averageEnd * averageEnd)) : 0;
  const margin = walks > 0 ? 100 / Math.sqrt(walks) : 0;
  const closestGuess = guessOptions.reduce((best, option) => Math.abs(option - exact * 100) < Math.abs(best - exact * 100) ? option : best);

  const highest = Math.max(GOAL + 4, expectedEnd + 2.5 * expectedSpread);
  const lowest = -2.5 * Math.sqrt(steps);
  const walkX = (step: number) => 42 + (step / steps) * 262;
  const walkY = (position: number) => 12 + ((highest - position) / (highest - lowest)) * 150;
  // Long walks squeeze 0 and the goal together, so their labels move apart to stay readable.
  const labelShift = Math.max(0, 16 - (walkY(0) - walkY(GOAL))) / 2;

  const restart = (next: Setup) => {
    setSetup(next);
    setGuess(null);
    setIsExactShown(false);
    setSeed(seed + 1);
    setResults(startResults(seed + 1));
  };

  const summary = walks === 0
    ? 'No walks yet.'
    : `${formatCount(touches)} of ${formatCount(walks)} ${walks === 1 ? 'walk' : 'walks'} touched +${GOAL}, so the estimate is ${formatPercent(estimate)}.`;

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="lab-grid lab-grid-medium">
      <div className="space-y-2">
        <div className="text-sm font-bold">Steps in each walk</div>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Steps in each walk">
          {stepOptions.map((option) => <button key={option} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-sm normal-case ${option === steps ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={option === steps} onClick={() => restart({ ...setup, steps: option })}>{option}</button>)}
        </div>
      </div>
      <div className="space-y-2">
        <div className="text-sm font-bold">Chance that a step goes up</div>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Chance that a step goes up">
          {upOptions.map((option) => <button key={option} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-sm normal-case ${option === upPercent ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={option === upPercent} onClick={() => restart({ ...setup, upPercent: option })}>{option}%</button>)}
        </div>
      </div>
    </div>

    <div className="space-y-4 rounded-3xl border border-primary/20 bg-primary/5 p-4 sm:p-5">
      <div className="space-y-2">
        <div className="text-sm font-bold">Predict: how many walks touch +{GOAL} at least once?</div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5" role="group" aria-label="Your prediction">
          {guessOptions.map((option) => <button key={option} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-sm normal-case ${option === guess ? 'btn-primary' : 'btn-outline'}`} aria-pressed={option === guess} disabled={walks > 0 && option !== guess} onClick={() => setGuess(option)}>About {option}%</button>)}
        </div>
      </div>
      <div className="space-y-2">
        <div className="text-sm font-bold">Add walks</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Add walks">
          {batchSizes.map((size) => <button key={size} type="button" className="btn btn-primary h-auto min-h-11 px-2 py-2 text-sm normal-case" disabled={guess === null || walks + size > MAX_WALKS} onClick={() => setResults(addWalks(results, setup, size))}>Run {formatCount(size)}</button>)}
        </div>
      </div>
      <div role="status" aria-live="polite" className="min-h-20 text-sm leading-5">
        {guess === null ? 'Choose a prediction to start.' : null}
        {guess !== null && walks === 0 ? 'Run one walk first. Then add more and watch the estimate.' : null}
        {walks > 0 ? <><strong className="block">{summary}</strong><span className="block">With {formatCount(walks)} {walks === 1 ? 'walk' : 'walks'}, {walks < 25 ? 'the estimate can still be far off.' : `the estimate is usually within ${margin.toFixed(1)} points of the exact answer.`}</span></> : null}
        {isExactShown ? <span className="mt-2 block">The exact answer is {formatPercent(exact)}. {guess === closestGuess ? 'You picked the closest option.' : `The closest option was about ${closestGuess}%.`}</span> : null}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" className="btn btn-outline h-auto min-h-11 py-2 normal-case" disabled={walks < MIN_WALKS_TO_REVEAL || isExactShown} onClick={() => setIsExactShown(true)}>{walks < MIN_WALKS_TO_REVEAL ? `Exact answer (after ${MIN_WALKS_TO_REVEAL} walks)` : 'Show the exact answer'}</button>
        <button type="button" className="btn btn-ghost h-auto min-h-11 bg-base-200/70 py-2 normal-case" disabled={walks === 0} onClick={() => restart(setup)}>Start over</button>
      </div>
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-2 rounded-3xl bg-base-200/70 p-3 sm:p-5">
        <div className="text-sm font-bold">The latest walks</div>
        <svg viewBox="0 0 320 206" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="random-walk-title random-walk-description">
          <title id="random-walk-title">Position of the latest walks over {steps} steps</title>
          <desc id="random-walk-description">{walks === 0 ? `No walks yet. The goal line is at +${GOAL}.` : `${recent.length} ${recent.length === 1 ? 'walk is' : 'walks are'} shown. ${recent.filter((walk) => walk.touchedAt !== null).length} touched the goal line at +${GOAL}.`}</desc>
          <defs><clipPath id="random-walk-clip"><rect x="42" y="12" width="270" height="150" /></clipPath></defs>
          <line x1={walkX(0)} x2={walkX(steps)} y1={walkY(0)} y2={walkY(0)} className="stroke-base-300" />
          <text x="37" y={walkY(0) + 4 + labelShift} fontSize="12" textAnchor="end" className="fill-base-content">0</text>
          <g clipPath="url(#random-walk-clip)">
            {recent.map((walk, index) => <polyline key={walks - recent.length + index} points={walk.path.map((position, step) => `${walkX(step).toFixed(1)},${walkY(position).toFixed(1)}`).join(' ')} fill="none" strokeWidth={walk.touchedAt === null ? 1 : 1.75} strokeOpacity={walk.touchedAt === null ? 0.45 : 0.9} className={walk.touchedAt === null ? 'stroke-base-content' : 'stroke-primary'} />)}
          </g>
          <line x1={walkX(0)} x2={walkX(steps)} y1={walkY(GOAL)} y2={walkY(GOAL)} strokeWidth="2" strokeDasharray="6 4" className="stroke-accent" />
          <text x="37" y={walkY(GOAL) + 4 - labelShift} fontSize="12" textAnchor="end" className="fill-base-content">+{GOAL}</text>
          {recent.map((walk, index) => walk.touchedAt === null ? null : <circle key={walks - recent.length + index} cx={walkX(walk.touchedAt)} cy={walkY(GOAL)} r="4" className="fill-primary" />)}
          {[0, steps].map((tick) => <text key={tick} x={walkX(tick)} y="180" fontSize="12" textAnchor={tick === 0 ? 'middle' : 'end'} className="fill-base-content">{tick}</text>)}
          <text x={walkX(steps / 2)} y="197" fontSize="12" textAnchor="middle" className="fill-base-content">Step</text>
        </svg>
        <p className="text-xs leading-5 text-base-content/70">Dashed line: the goal. A dot marks the first touch. Thin lines never touched it.</p>
      </div>

      <div className="space-y-2 rounded-3xl bg-base-200/70 p-3 sm:p-5">
        <div className="text-sm font-bold">The estimate as walks add up</div>
        <svg viewBox="0 0 320 206" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="walk-estimate-title walk-estimate-description">
          <title id="walk-estimate-title">Estimated chance of touching +{GOAL} by number of walks</title>
          <desc id="walk-estimate-description">{summary}{isExactShown ? ` The exact answer is ${formatPercent(exact)}.` : ''}</desc>
          {[0, 0.5, 1].map((level) => <g key={level}>
            <line x1={estimateX(1)} x2={estimateX(MAX_WALKS)} y1={estimateY(level)} y2={estimateY(level)} className="stroke-base-300" />
            <text x="37" y={estimateY(level) + 4} fontSize="12" textAnchor="end" className="fill-base-content">{level * 100}%</text>
          </g>)}
          {[1, 10, 100, 1000, 10000].map((tick) => <text key={tick} x={estimateX(tick)} y="158" fontSize="12" textAnchor={tick === MAX_WALKS ? 'end' : 'middle'} className="fill-base-content">{formatCount(tick)}</text>)}
          <text x="173" y="180" fontSize="12" textAnchor="middle" className="fill-base-content">Walks so far (each mark is 10 times more)</text>
          {isExactShown ? <line x1={estimateX(1)} x2={estimateX(MAX_WALKS)} y1={estimateY(exact)} y2={estimateY(exact)} strokeWidth="2" strokeDasharray="6 4" className="stroke-accent" /> : null}
          <polyline points={estimates.map((point) => `${estimateX(point.walks).toFixed(1)},${estimateY(point.share).toFixed(1)}`).join(' ')} fill="none" strokeWidth="2" className="stroke-primary" />
          {walks > 0 ? <circle cx={estimateX(walks)} cy={estimateY(estimate)} r="4" className="fill-primary" /> : null}
        </svg>
        <p className="text-xs leading-5 text-base-content/70">Solid line: share of walks that touched the goal so far.{isExactShown ? ' Dashed line: the exact answer.' : ''}</p>
      </div>
    </div>

    <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <table className="w-full text-right text-xs tabular-nums sm:text-sm">
        <caption className="pb-3 text-left text-sm font-bold">Where walks end after {steps} steps</caption>
        <thead><tr className="text-base-content/60"><th scope="col" className="pb-2 text-left font-semibold">Measure</th><th scope="col" className="pb-2 font-semibold">Your walks</th><th scope="col" className="pb-2 font-semibold">Theory</th></tr></thead>
        <tbody>
          <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">Average end</th><td>{walks > 0 ? formatPosition(averageEnd) : '–'}</td><td>{formatPosition(expectedEnd)}</td></tr>
          <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">Typical distance from that average</th><td>{walks > 1 ? spread.toFixed(1) : '–'}</td><td>{expectedSpread.toFixed(1)}</td></tr>
        </tbody>
      </table>
    </div>
    <p className="text-xs leading-5 text-base-content/60">Every step moves exactly 1 up or down. Steps are independent, and the chance never changes. “Typical distance” is the standard deviation. The “usually within” range is 1 ÷ √walks, which holds about 95% of the time or more once there are enough walks.</p>
  </div>;
}
