import { useEffect, useMemo, useState } from 'react';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';

type ProcedureId = 'lookup' | 'binary' | 'linear' | 'pairs';

interface Procedure {
  id: ProcedureId;
  label: string;
  growth: string;
  task: string;
  count: (size: number) => number;
  stroke: string;
  dash?: string;
}

const SIZES = [4, 8, 16, 32];
const TARGET = 99;
const CHART_MAX_STEPS = 40;

const procedures: Procedure[] = [
  { id: 'lookup', label: 'Read by position', growth: 'O(1)', task: 'Read the item at one known position.', count: () => 1, stroke: 'stroke-success', dash: '1 2' },
  { id: 'binary', label: 'Binary search', growth: 'O(log n)', task: `Look for ${TARGET} in a sorted list. It is missing, so this is a worst case.`, count: (size) => Math.floor(Math.log2(size)) + 1, stroke: 'stroke-primary' },
  { id: 'linear', label: 'Linear search', growth: 'O(n)', task: `Look for ${TARGET} in an unsorted list. It is missing, so this is a worst case.`, count: (size) => size, stroke: 'stroke-secondary', dash: '5 2' },
  { id: 'pairs', label: 'Compare all pairs', growth: 'O(n²)', task: 'Check every pair for a duplicate. There is none, so this is a worst case.', count: (size) => (size * (size - 1)) / 2, stroke: 'stroke-error', dash: '2 1.5' },
];

const sortedValue = (index: number) => index * 3 + 2;
// An odd multiplier visits every index once because each size is a power of two.
const shuffledValue = (index: number, size: number) => sortedValue((index * 5 + 3) % size);

const binaryChecks = (size: number) => {
  const checks: { low: number; middle: number }[] = [];
  let low = 0;
  while (low < size) {
    const middle = Math.floor((low + size - 1) / 2);
    checks.push({ low, middle });
    low = middle + 1;
  }
  return checks;
};

const allPairs = (size: number) => {
  const pairs: [number, number][] = [];
  for (let row = 0; row < size; row += 1) {
    for (let column = row + 1; column < size; column += 1) pairs.push([row, column]);
  }
  return pairs;
};

const chartX = (size: number) => 8 + (size / 32) * 108;
const chartY = (steps: number) => 66 - (steps / CHART_MAX_STEPS) * 60;

const curvePoints = (procedure: Procedure) => {
  const points: string[] = [];
  for (let size = 1; size <= 32; size += 1) {
    const steps = procedure.count(size);
    if (steps > CHART_MAX_STEPS) break;
    points.push(`${chartX(size)},${chartY(steps)}`);
  }
  return points.join(' ');
};

export default function BigOGrowthLab() {
  const [procedureId, setProcedureId] = useState<ProcedureId>('binary');
  const [sizeIndex, setSizeIndex] = useState(1);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  const size = SIZES[sizeIndex];
  const procedure = procedures.find((item) => item.id === procedureId) ?? procedures[0];
  const total = procedure.count(size);
  const isDone = step >= total;
  const checks = useMemo(() => binaryChecks(size), [size]);
  const pairs = useMemo(() => allPairs(size), [size]);

  useEffect(() => {
    if (!playing) return;
    if (prefersReducedMotion || step >= total) {
      setStep(total);
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStep(step + 1), Math.min(600, Math.max(20, 6000 / total)));
    return () => window.clearTimeout(timer);
  }, [playing, prefersReducedMotion, step, total]);

  const moveTo = (next: number) => {
    setPlaying(false);
    setStep(Math.min(total, Math.max(0, next)));
  };

  const play = () => {
    if (prefersReducedMotion) {
      moveTo(total);
      return;
    }
    if (isDone) setStep(0);
    setPlaying((current) => !current);
  };

  const cellState = (index: number): 'waiting' | 'active' | 'checked' | 'skipped' => {
    if (step === 0) return 'waiting';
    if (procedureId === 'lookup') return index === size / 2 ? 'active' : 'waiting';
    if (procedureId === 'linear') return index === step - 1 ? 'active' : index < step ? 'checked' : 'waiting';
    const { low, middle } = checks[step - 1];
    if (index === middle) return 'active';
    if (checks.slice(0, step - 1).some((check) => check.middle === index)) return 'checked';
    return index < low ? 'skipped' : 'waiting';
  };

  const describeStep = () => {
    if (step === 0) return `Ready. Predict how many steps ${size} items will need.`;
    if (procedureId === 'lookup') return `Read position ${size / 2 + 1} directly. No other item matters.`;
    if (procedureId === 'pairs') {
      const [row, column] = pairs[step - 1];
      return `Compare item ${row + 1} with item ${column + 1}.${isDone ? ' No duplicate found.' : ''}`;
    }
    if (procedureId === 'linear') return `${shuffledValue(step - 1, size)} is not ${TARGET}. ${isDone ? 'Every item has been checked.' : `${size - step} left to check.`}`;
    const { middle } = checks[step - 1];
    const remaining = size - middle - 1;
    return `${sortedValue(middle)} is less than ${TARGET}, so discard it and everything before it. ${remaining} left.`;
  };

  const cellStyles = {
    waiting: 'border-base-300 bg-base-100',
    active: 'border-warning bg-warning text-warning-content ring-2 ring-base-content',
    checked: 'border-primary bg-primary/20 line-through',
    skipped: 'border-dashed border-base-300 bg-transparent line-through opacity-50',
  };

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Procedure">
      {procedures.map((item) => <button key={item.id} type="button" className={`btn h-auto min-h-11 flex-col gap-0 px-2 py-2 text-xs normal-case ${item.id === procedureId ? 'btn-primary' : 'btn-outline'}`} aria-pressed={item.id === procedureId} onClick={() => { setProcedureId(item.id); moveTo(0); }}><span>{item.label}</span><span className="font-mono">{item.growth}</span></button>)}
    </div>

    <label className="block space-y-2"><span className="flex justify-between text-sm"><span>Input size (n)</span><span className="font-bold">{size} items</span></span><input className="range range-primary range-sm" type="range" min="0" max={SIZES.length - 1} step="1" value={sizeIndex} aria-valuetext={`${size} items`} onChange={(event) => { setSizeIndex(Number(event.target.value)); moveTo(0); }} /></label>

    <div className="lab-grid lab-grid-wide">
      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="mb-3 text-sm font-bold">{procedure.task}</div>
        {procedureId === 'pairs'
          ? <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto aspect-square w-full max-w-xs rounded-xl bg-base-100" role="img" aria-labelledby="big-o-pairs-title big-o-pairs-description">
            <title id="big-o-pairs-title">Grid of item pairs</title>
            <desc id="big-o-pairs-description">{`Each filled square is one compared pair. ${step} of ${total} pairs have been compared.`}</desc>
            {pairs.map(([row, column], index) => <rect key={`${row}-${column}`} x={column + 0.06} y={row + 0.06} width="0.88" height="0.88" rx="0.1" className={index === step - 1 ? 'fill-warning' : index < step ? 'fill-primary' : 'fill-base-300'} />)}
          </svg>
          : <div className="grid grid-cols-8 gap-1.5" role="img" aria-label={`List of ${size} items. ${describeStep()}`}>
            {Array.from({ length: size }, (_, index) => <div key={index} className={`flex aspect-square items-center justify-center rounded-lg border text-xs font-bold ${cellStyles[cellState(index)]}`}>{procedureId === 'linear' ? shuffledValue(index, size) : sortedValue(index)}</div>)}
          </div>}
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div className="text-center" role="status" aria-live={playing ? 'off' : 'polite'}>
          <div className="text-xs font-bold uppercase tracking-wider text-primary">{isDone ? 'Finished' : 'Steps so far'}</div>
          <div className="mt-2 text-5xl font-black">{step}</div>
          <p className="mt-3 min-h-10 text-sm leading-5">{describeStep()}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn btn-primary min-h-11" disabled={isDone} onClick={() => moveTo(step + 1)}>Step</button>
          <button type="button" className="btn btn-outline min-h-11" disabled={prefersReducedMotion && isDone} onClick={play}>{prefersReducedMotion ? 'Show result' : playing ? 'Pause' : isDone ? 'Replay' : 'Play'}</button>
          <button type="button" className="btn btn-ghost btn-sm min-h-11" disabled={step === 0} onClick={() => moveTo(step - 1)}>Back</button>
          <button type="button" className="btn btn-ghost btn-sm min-h-11" disabled={step === 0} onClick={() => moveTo(0)}>Reset</button>
        </div>
      </div>
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="mb-3"><div className="text-sm font-bold">Doubling test</div><div className="text-xs text-base-content/60">Total steps each time the input doubles</div></div>
        <table className="w-full text-xs">
          <thead><tr className="text-right text-base-content/60"><th scope="col" className="pb-2 text-left font-semibold">Growth</th>{[size, size * 2, size * 4].map((value) => <th key={value} scope="col" className="pb-2 font-semibold">n = {value}</th>)}</tr></thead>
          <tbody>{procedures.map((item) => <tr key={item.id} className={`text-right ${item.id === procedureId ? 'bg-primary/10 font-black' : ''}`}><th scope="row" className="rounded-l-lg px-2 py-2 text-left font-mono">{item.growth}</th>{[size, size * 2, size * 4].map((value, index) => <td key={value} className={`py-2 pr-2 ${index === 2 ? 'rounded-r-lg' : ''}`}>{item.count(value).toLocaleString('en-US')}</td>)}</tr>)}</tbody>
        </table>
      </div>

      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="mb-3"><div className="text-sm font-bold">Growth curves</div><div className="text-xs text-base-content/60">Chart stops at {CHART_MAX_STEPS} steps · Vertical line = current n</div></div>
        <svg viewBox="0 0 120 76" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="big-o-curves-title big-o-curves-description">
          <title id="big-o-curves-title">Steps against input size</title>
          <desc id="big-o-curves-description">{`At ${size} items: ${procedures.map((item) => `${item.label} takes ${item.count(size)}`).join(', ')}.`}</desc>
          <path d="M8 6V66H116" fill="none" strokeWidth="0.6" className="stroke-base-content/40" />
          <line x1={chartX(size)} x2={chartX(size)} y1="6" y2="66" strokeWidth="0.6" className="stroke-base-content/60" />
          {procedures.map((item) => <polyline key={item.id} points={curvePoints(item)} fill="none" strokeWidth={item.id === procedureId ? 2.2 : 1} strokeDasharray={item.dash} strokeLinejoin="round" className={item.stroke} />)}
          <text x="8" y="73" fontSize="4.5" className="fill-base-content">1</text>
          <text x="116" y="73" fontSize="4.5" textAnchor="end" className="fill-base-content">n = 32</text>
        </svg>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold">{procedures.map((item) => <span key={item.id} className="inline-flex items-center gap-1.5"><svg viewBox="0 0 16 4" className="h-1 w-6" aria-hidden="true"><line x1="0" x2="16" y1="2" y2="2" strokeWidth="2" strokeDasharray={item.dash} className={item.stroke} /></svg>{item.growth}</span>)}</div>
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">One step means one item read or one pair compared. Real programs also do other work, and a step can cost more in one program than in another. Binary search needs a sorted list; the cost of sorting it is not counted here.</p>
  </div>;
}
