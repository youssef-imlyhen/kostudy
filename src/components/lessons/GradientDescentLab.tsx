import { useEffect, useMemo, useState } from 'react';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';

type Outcome = 'lowest' | 'higher' | 'never';

interface Landscape {
  label: string;
  note: string;
  loss: (w: number) => number;
  slope: (w: number) => number;
  lowest: number;
  start: number;
  // The loss at the top edge of the chart.
  top: number;
}

interface Run {
  start: number;
  rate: number;
  momentum: number;
  outcome: Outcome;
  loss: number;
  steps: number;
}

// The slope is 0.5 × (w − 4) × ((w − 1.8)² + 0.05), so it is very small near 1.8 but only reaches 0 at 4.
const flatShape = (w: number) => {
  const u = w - 1.8;
  return 0.5 * (u ** 4 / 4 - (2.2 * u ** 3) / 3 + (0.05 * u ** 2) / 2 - 0.11 * u);
};

const landscapes: Landscape[] = [
  { label: 'Bowl', note: 'One valley with steep sides.', loss: (w) => 2 * (w - 2.5) ** 2 + 0.2, slope: (w) => 4 * (w - 2.5), lowest: 2.5, start: 0.5, top: 13 },
  { label: 'Flat stretch', note: 'One valley, but the curve is almost flat near w = 1.8.', loss: (w) => flatShape(w) - flatShape(4) + 0.2, slope: (w) => 0.5 * (w - 4) * ((w - 1.8) ** 2 + 0.05), lowest: 4, start: 0.5, top: 5 },
  { label: 'Two valleys', note: 'A higher valley at w = 1 and the lowest one at w = 4, with a hill at w = 2.', loss: (w) => 0.6 * (w ** 4 / 4 - (7 * w ** 3) / 3 + 7 * w ** 2 - 8 * w) + 3.4, slope: (w) => 0.6 * (w - 1) * (w - 2) * (w - 4), lowest: 4, start: 0, top: 4.5 },
];

const predictions: { id: Outcome; label: string }[] = [
  { id: 'lowest', label: 'At the lowest point' },
  { id: 'higher', label: 'Somewhere higher' },
  { id: 'never', label: 'It never settles' },
];

const MAX_STEPS = 400;
const ESCAPE_DISTANCE = 6;
const FRAME_MS = 70;
const MAX_FRAMES = 70;
const MAX_RUNS = 5;
const LEFT_EDGE = -0.5;
const RIGHT_EDGE = 5.5;
const BASE_Y = 172;
const TOP_Y = 10;
const ticks = [0, 1, 2, 3, 4, 5];

const simulate = ({ slope, lowest }: Landscape, start: number, rate: number, momentum: number) => {
  const positions = [start];
  let w = start;
  let step = 0;
  while (positions.length <= MAX_STEPS) {
    step = momentum * step - rate * slope(w);
    w += step;
    positions.push(w);
    if (Math.abs(w - 2.5) > ESCAPE_DISTANCE) return { positions, outcome: 'never' as Outcome };
    if (Math.abs(step) < 0.001 && Math.abs(slope(w)) < 0.01) return { positions, outcome: (Math.abs(w - lowest) < 0.1 ? 'lowest' : 'higher') as Outcome };
  }
  return { positions, outcome: 'never' as Outcome };
};

const format = (value: number, decimals = 2) => {
  const text = value.toFixed(decimals);
  return Number(text) === 0 ? (0).toFixed(decimals) : text.replace('-', '−');
};
const formatSigned = (value: number) => (Number(value.toFixed(3)) > 0 ? `+${format(value, 3)}` : format(value, 3));
const chartX = (w: number) => 35 + Math.min(RIGHT_EDGE, Math.max(LEFT_EDGE, w)) * 50;

export default function GradientDescentLab() {
  const [landscapeIndex, setLandscapeIndex] = useState(0);
  const [start, setStart] = useState(landscapes[0].start);
  const [rate, setRate] = useState(0.1);
  const [momentum, setMomentum] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [prediction, setPrediction] = useState<Outcome | null>(null);
  const [runs, setRuns] = useState<Run[]>([]);
  const prefersReducedMotion = usePrefersReducedMotion();

  const landscape = landscapes[landscapeIndex];
  const { positions, outcome } = useMemo(() => simulate(landscape, start, rate, momentum), [landscape, start, rate, momentum]);
  const lastIndex = positions.length - 1;
  const isFinished = stepIndex === lastIndex;
  const w = positions[stepIndex];
  const slope = landscape.slope(w);
  const carry = stepIndex === 0 ? 0 : momentum * (w - positions[stepIndex - 1]);
  const push = -rate * slope;
  const isOffChart = w < LEFT_EDGE || w > RIGHT_EDGE;

  const chartY = (loss: number) => BASE_Y - (Math.min(landscape.top, loss) / landscape.top) * (BASE_Y - TOP_Y);
  const pointY = (position: number) => chartY(landscape.loss(position));
  const curvePoints = Array.from({ length: 121 }, (_, index) => LEFT_EDGE + index * 0.05)
    .filter((position) => landscape.loss(position) <= landscape.top)
    .map((position) => `${chartX(position).toFixed(1)},${pointY(position).toFixed(1)}`)
    .join(' ');

  const advance = (count: number) => {
    const next = Math.min(lastIndex, stepIndex + count);
    setStepIndex(next);
    if (next < lastIndex) return;
    setIsPlaying(false);
    setRuns([{ start, rate, momentum, outcome, loss: landscape.loss(positions[lastIndex]), steps: lastIndex }, ...runs].slice(0, MAX_RUNS));
  };

  // Long runs skip some steps on screen, so every run finishes in about five seconds.
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => advance(Math.ceil(lastIndex / MAX_FRAMES)), FRAME_MS);
    return () => window.clearTimeout(timer);
  });

  const rewind = () => {
    setStepIndex(0);
    setIsPlaying(false);
  };

  const changeSetting = (update: () => void) => {
    update();
    setPrediction(null);
    rewind();
  };

  const chooseLandscape = (index: number) => changeSetting(() => {
    setLandscapeIndex(index);
    setStart(landscapes[index].start);
    setRuns([]);
  });

  const play = () => {
    if (prefersReducedMotion) advance(lastIndex);
    else setIsPlaying(!isPlaying);
  };

  const describeResult = () => {
    if (outcome === 'never') {
      return Math.abs(positions[lastIndex] - 2.5) > ESCAPE_DISTANCE
        ? `The steps grew until w left the chart after ${lastIndex} steps. Try a smaller learning rate.`
        : `After ${lastIndex} steps, w is still jumping from side to side. Try a smaller learning rate.`;
    }
    const place = `It settled at w = ${format(w)} with a loss of ${format(landscape.loss(w))} after ${lastIndex} ${lastIndex === 1 ? 'step' : 'steps'}.`;
    if (outcome === 'lowest') return `${place} This is the lowest point.`;
    if (Math.abs(w - 2) < 0.1) return `${place} This is the top of the hill. The slope is exactly 0 here, so nothing pushes w either way.`;
    return `${place} This is a local minimum. The slope is about 0, but the other valley is lower.`;
  };

  const status = isPlaying
    ? 'Running…'
    : isFinished
      ? describeResult()
      : stepIndex === 0
        ? 'Make a prediction, then run it or take one step at a time.'
        : `Step ${stepIndex}: w = ${format(w)}, loss = ${format(landscape.loss(w))}.${isOffChart ? ' This is outside the chart.' : ''}`;

  const sliders = [
    { label: 'Start at w', value: start, text: format(start, 1), min: 0, max: 5, step: 0.1, tone: 'range-primary', change: setStart },
    { label: 'Learning rate', value: rate, text: format(rate), min: 0.05, max: 0.6, step: 0.05, tone: 'range-secondary', change: setRate },
    { label: 'Momentum', value: momentum, text: format(momentum, 1), min: 0, max: 0.9, step: 0.1, tone: 'range-accent', change: setMomentum },
  ];

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Loss curve">
      {landscapes.map((item, index) => <button key={item.label} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-sm normal-case ${index === landscapeIndex ? 'btn-primary' : 'btn-outline'}`} aria-pressed={index === landscapeIndex} onClick={() => chooseLandscape(index)}>{item.label}</button>)}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-3 sm:p-5">
        <svg viewBox="0 0 320 210" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="descent-title descent-description">
          <title id="descent-title">{`Loss curve “${landscape.label}” with a ball at the current value of w`}</title>
          <desc id="descent-description">{`${landscape.note} The lowest point is at w = ${landscape.lowest}. The ball is at w = ${format(w)}, where the loss is ${format(landscape.loss(w))} and the slope is ${format(slope)}.`}</desc>
          <line x1={chartX(landscape.lowest)} x2={chartX(landscape.lowest)} y1={TOP_Y} y2={BASE_Y} strokeWidth="1.5" strokeDasharray="5 4" className="stroke-success" />
          <line x1="10" x2="310" y1={BASE_Y} y2={BASE_Y} className="stroke-base-content" strokeOpacity="0.4" />
          <polyline points={curvePoints} fill="none" strokeWidth="3" strokeLinejoin="round" className="stroke-primary" />
          {positions.slice(0, stepIndex).map((position, index) => <circle key={index} cx={chartX(position)} cy={pointY(position)} r="3" className="fill-secondary" fillOpacity="0.4" />)}
          {!isFinished && !isPlaying ? <circle cx={chartX(positions[stepIndex + 1])} cy={pointY(positions[stepIndex + 1])} r="6" fill="none" strokeWidth="2" strokeDasharray="3 2" className="stroke-base-content" /> : null}
          <circle cx={chartX(w)} cy={pointY(w)} r="7" strokeWidth="2" className="fill-secondary stroke-base-100" />
          {ticks.map((tick) => <text key={tick} x={chartX(tick)} y="188" fontSize="12" textAnchor="middle" className="fill-base-content">{tick}</text>)}
          <text x="160" y="204" fontSize="12" textAnchor="middle" className="fill-base-content">Value of w</text>
        </svg>
        <p className="text-xs leading-5 text-base-content/70">{landscape.note} Height shows the loss. Filled ball: w now. Dashed ring: the next step. Dashed line: the lowest point.</p>
        {sliders.map((slider) => <label key={slider.label} className="block space-y-2">
          <span className="flex justify-between text-sm"><span>{slider.label}</span><span className="font-bold tabular-nums">{slider.text}</span></span>
          <input className={`range range-sm ${slider.tone}`} type="range" min={slider.min} max={slider.max} step={slider.step} value={slider.value} aria-valuetext={slider.text} onChange={(event) => changeSetting(() => slider.change(Number(event.target.value)))} />
        </label>)}
      </div>

      <div className="space-y-4 rounded-3xl border border-primary/20 bg-primary/5 p-3 sm:p-5">
        <div className="space-y-2">
          <div className="text-sm font-bold">Predict: where will it settle?</div>
          <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label="Where will it settle?">
            {predictions.map((item) => <button key={item.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-sm normal-case ${item.id === prediction ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={item.id === prediction} disabled={stepIndex > 0} onClick={() => setPrediction(item.id)}>{item.label}</button>)}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button type="button" className="btn btn-primary h-auto min-h-11 px-2 py-2 text-sm normal-case" disabled={isFinished} onClick={play}>{prefersReducedMotion ? 'Show result' : isPlaying ? 'Pause' : 'Run'}</button>
          <button type="button" className="btn btn-outline h-auto min-h-11 px-2 py-2 text-sm normal-case" disabled={isFinished || isPlaying} onClick={() => advance(1)}>One step</button>
          <button type="button" className="btn btn-ghost h-auto min-h-11 bg-base-200/70 px-2 py-2 text-sm normal-case" disabled={stepIndex === 0} onClick={rewind}>Rewind</button>
        </div>
        <div role="status" aria-live="polite" className="min-h-20 text-sm leading-5">
          {isFinished && prediction ? <strong className="block">{prediction === outcome ? 'Your prediction was right.' : 'Not what you predicted.'}</strong> : null}
          <span className="block">{status}</span>
        </div>
        <div className="rounded-2xl bg-base-100 p-3 sm:p-4">
          <table className="w-full text-right text-xs tabular-nums sm:text-sm">
            <caption className="pb-2 text-left text-sm font-bold">What makes the next step</caption>
            <tbody>
              <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">Slope at w</th><td>{formatSigned(slope)}</td></tr>
              <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">Push: −learning rate × slope</th><td>{formatSigned(push)}</td></tr>
              <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">Carry: momentum × last step</th><td>{formatSigned(carry)}</td></tr>
              <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-bold">Next step: push + carry</th><td className="font-bold">{formatSigned(push + carry)}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <table className="w-full text-right text-xs tabular-nums sm:text-sm">
        <caption className="pb-3 text-left text-sm font-bold">Your latest runs: {landscape.label}</caption>
        <thead><tr className="text-base-content/60"><th scope="col" className="pb-2 text-left font-semibold">Start</th><th scope="col" className="pb-2 font-semibold">Rate</th><th scope="col" className="pb-2 font-semibold">Mom.</th><th scope="col" className="pb-2 font-semibold">Final loss</th><th scope="col" className="pb-2 font-semibold">Steps</th></tr></thead>
        <tbody>
          {runs.length === 0 ? <tr className="border-t border-base-300"><td colSpan={5} className="py-2 text-left">Finish a run to compare settings here.</td></tr> : null}
          {runs.map((run, index) => <tr key={runs.length - index} className="border-t border-base-300"><td className="py-2 text-left">{format(run.start, 1)}</td><td>{format(run.rate)}</td><td>{format(run.momentum, 1)}</td><td className="font-bold">{run.outcome === 'never' ? 'Not settled' : format(run.loss)}</td><td>{run.steps}</td></tr>)}
        </tbody>
      </table>
    </div>
    <p className="text-xs leading-5 text-base-content/60">This model has one adjustable number, w. Real models can have billions, and their loss curves cannot be drawn like this. A run counts as settled when both the step and the slope are almost 0. It stops after {MAX_STEPS} steps or when w is far off the chart.</p>
  </div>;
}
