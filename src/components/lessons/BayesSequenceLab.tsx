import { useMemo, useState } from 'react';

const MAX_CLUES = 8;

const updateBelief = (belief: number, ifTrue: number, ifFalse: number) => {
  const supporting = belief * ifTrue;
  const total = supporting + (1 - belief) * ifFalse;
  return total > 0 ? supporting / total : belief;
};

const formatPercent = (value: number) => {
  const percent = value * 100;
  if (percent > 99.9) return '>99.9%';
  if (percent < 0.1) return '<0.1%';
  return `${percent.toFixed(1)}%`;
};

const formatRatio = (value: number) => `×${value.toFixed(2)}`;

export default function BayesSequenceLab() {
  const [prior, setPrior] = useState(10);
  const [ifTrue, setIfTrue] = useState(80);
  const [ifFalse, setIfFalse] = useState(20);
  const [clues, setClues] = useState<boolean[]>([]);

  const seenIfTrue = ifTrue / 100;
  const seenIfFalse = ifFalse / 100;

  const trail = useMemo(() => clues.reduce<number[]>((beliefs, seen) => {
    const current = beliefs[beliefs.length - 1];
    const next = seen
      ? updateBelief(current, seenIfTrue, seenIfFalse)
      : updateBelief(current, 1 - seenIfTrue, 1 - seenIfFalse);
    return [...beliefs, next];
  }, [prior / 100]), [clues, prior, seenIfFalse, seenIfTrue]);

  const belief = trail[trail.length - 1];
  const nextIfSeen = updateBelief(belief, seenIfTrue, seenIfFalse);
  const nextIfAbsent = updateBelief(belief, 1 - seenIfTrue, 1 - seenIfFalse);
  const isFull = clues.length >= MAX_CLUES;

  const splitX = belief * 100;
  const trueHeight = seenIfTrue * 100;
  const falseHeight = seenIfFalse * 100;

  const addClue = (seen: boolean) => setClues((current) => current.length >= MAX_CLUES ? current : [...current, seen]);

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="lab-grid lab-grid-wide">
      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="mb-3"><div className="text-sm font-bold">All possibilities, drawn as area</div><div className="text-xs text-base-content/60">Width = current belief · Filled height = how often the clue appears</div></div>
        <svg viewBox="0 0 100 100" className="mx-auto aspect-square w-full max-w-xs rounded-xl bg-base-100" role="img" aria-labelledby="bayes-sequence-title bayes-sequence-description">
          <title id="bayes-sequence-title">Area model of the current belief</title>
          <desc id="bayes-sequence-description">{`The claim is true in ${formatPercent(belief)} of the square. The clue fills ${ifTrue} percent of the true side and ${ifFalse} percent of the false side. The true side holds ${formatPercent(nextIfSeen)} of the filled area.`}</desc>
          <defs>
            <pattern id="bayes-sequence-stripes" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="4" height="4" className="fill-warning/30" />
              <line x1="0" x2="0" y1="0" y2="4" strokeWidth="2.5" className="stroke-warning" />
            </pattern>
          </defs>
          <rect x="0" y="0" width={splitX} height="100" className="fill-primary/15" />
          <rect x="0" y={100 - trueHeight} width={splitX} height={trueHeight} className="fill-primary" />
          <rect x={splitX} y={100 - falseHeight} width={100 - splitX} height={falseHeight} fill="url(#bayes-sequence-stripes)" />
          <line x1={splitX} x2={splitX} y1="0" y2="100" strokeWidth="0.8" className="stroke-base-content" />
        </svg>
        <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-semibold"><span>Solid: true, clue seen</span><span>Striped: false, clue seen</span></div>
      </div>

      <div className="flex flex-col rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">{clues.length === 0 ? 'Starting belief' : `Belief after ${clues.length} ${clues.length === 1 ? 'clue' : 'clues'}`}</div>
          <div className="mt-2 text-5xl font-black">{formatPercent(belief)}</div>
        </div>
        <div className="mt-5 grid gap-2">
          <button type="button" className="btn btn-primary min-h-11" disabled={isFull} onClick={() => addClue(true)}>Clue seen → {formatPercent(nextIfSeen)}</button>
          <button type="button" className="btn btn-outline min-h-11" disabled={isFull} onClick={() => addClue(false)}>Clue absent → {formatPercent(nextIfAbsent)}</button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn btn-ghost btn-sm min-h-11" disabled={clues.length === 0} onClick={() => setClues((current) => current.slice(0, -1))}>Undo</button>
            <button type="button" className="btn btn-ghost btn-sm min-h-11" disabled={clues.length === 0} onClick={() => setClues([])}>Clear clues</button>
          </div>
        </div>
        {isFull && <p className="mt-2 text-center text-xs text-base-content/60">Clue limit reached. Undo or clear to keep exploring.</p>}
      </div>
    </div>

    <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <div className="mb-3"><div className="text-sm font-bold">Belief trail</div><div className="text-xs text-base-content/60">Each result becomes the starting point for the next clue</div></div>
      <ol className="space-y-2">
        {trail.map((value, index) => <li key={index} className="flex items-center gap-3 text-xs">
          <span className="w-20 shrink-0 font-semibold">{index === 0 ? 'Start' : `${index}. ${clues[index - 1] ? 'Seen' : 'Absent'}`}</span>
          <span className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-base-100" aria-hidden="true"><span className="block h-full rounded-full bg-primary" style={{ width: `${value * 100}%` }} /></span>
          <span className="w-14 shrink-0 text-right font-bold">{formatPercent(value)}</span>
        </li>)}
      </ol>
    </div>

    <div className="lab-grid lab-grid-medium">
      <label className="space-y-2"><span className="flex justify-between text-sm"><span>Starting belief</span><span>{prior}%</span></span><input className="range range-primary range-sm" type="range" min="1" max="90" value={prior} aria-valuetext={`${prior} percent starting belief`} onChange={(event) => setPrior(Number(event.target.value))} /></label>
      <label className="space-y-2"><span className="flex justify-between text-sm"><span>Clue appears if true</span><span>{ifTrue}%</span></span><input className="range range-secondary range-sm" type="range" min="5" max="95" step="5" value={ifTrue} aria-valuetext={`Clue appears ${ifTrue} percent of the time if the claim is true`} onChange={(event) => setIfTrue(Number(event.target.value))} /></label>
      <label className="space-y-2"><span className="flex justify-between text-sm"><span>Clue appears if false</span><span>{ifFalse}%</span></span><input className="range range-accent range-sm" type="range" min="5" max="95" step="5" value={ifFalse} aria-valuetext={`Clue appears ${ifFalse} percent of the time if the claim is false`} onChange={(event) => setIfFalse(Number(event.target.value))} /></label>
    </div>

    <div className="lab-grid lab-grid-compact">
      {[
        ['Odds change if seen', formatRatio(seenIfTrue / seenIfFalse)],
        ['Odds change if absent', formatRatio((1 - seenIfTrue) / (1 - seenIfFalse))],
        ['Counting every clue', formatPercent(belief)],
        ['Counting only clue 1', clues.length > 0 ? formatPercent(trail[1]) : '—'],
      ].map(([label, value]) => <div key={label} className="rounded-2xl border border-base-300 bg-base-100 p-3 text-center"><div className="text-xs text-base-content/60">{label}</div><div className="mt-1 text-xl font-black">{value}</div></div>)}
    </div>
    <p className="text-xs leading-5 text-base-content/60">The trail assumes that, once you know whether the claim is true, each clue is independent of the others and equally reliable. If later clues only repeat the first, use “Counting only clue 1” instead.</p>
  </div>;
}
