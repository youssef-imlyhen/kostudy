import { useMemo, useState } from 'react';

type Genotype = 'AA' | 'AB' | 'BB';
type Survival = Record<Genotype, number>;
type Push = 'up' | 'down' | 'middle' | 'none';

interface Setup {
  survival: Survival;
  start: number;
  adults: number;
}

const GENERATIONS = 100;
const POPULATIONS = 4;
const genotypes: Genotype[] = ['AA', 'AB', 'BB'];
const populationSizes = [20, 200, 2000];

// Survival is out of 100 births. Start is the percentage of gene copies that are A.
const presets: { label: string; setup: Setup }[] = [
  { label: 'Helpful A', setup: { survival: { AA: 100, AB: 90, BB: 80 }, start: 5, adults: 200 } },
  { label: 'Hidden harm', setup: { survival: { AA: 100, AB: 100, BB: 50 }, start: 20, adults: 200 } },
  { label: 'Carriers win', setup: { survival: { AA: 85, AB: 100, BB: 20 }, start: 50, adults: 200 } },
  { label: 'No difference', setup: { survival: { AA: 100, AB: 100, BB: 100 }, start: 50, adults: 20 } },
];

const predictions: { id: Push; label: string }[] = [
  { id: 'up', label: 'Push A toward 100%' },
  { id: 'down', label: 'Push A toward 0%' },
  { id: 'middle', label: 'Hold A at a middle level' },
  { id: 'none', label: 'Not push A either way' },
];

const birthShares = (share: number): Survival => ({ AA: share * share, AB: 2 * share * (1 - share), BB: (1 - share) * (1 - share) });

const shareAfterSurvival = (share: number, survival: Survival) => {
  const born = birthShares(share);
  const survivors = genotypes.reduce((total, genotype) => total + born[genotype] * survival[genotype], 0);
  return (born.AA * survival.AA + (born.AB * survival.AB) / 2) / survivors;
};

// The share of A at which selection does not push. It exists only when AB is the best or the worst genotype.
const balancePoint = ({ AA, AB, BB }: Survival) => (AB - BB) / (2 * AB - AA - BB);

// Whole-number inputs keep the comparison with zero exact.
const findPush = ({ survival: { AA, AB, BB }, start }: Setup): Push => {
  if (AB > AA && AB > BB) return 'middle';
  const advantage = start * (AA - AB) + (100 - start) * (AB - BB);
  if (advantage === 0) return 'none';
  return advantage > 0 ? 'up' : 'down';
};

const createRandom = (seed: number) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

const buildPath = (start: number, next: (share: number) => number) => {
  const path = [start];
  for (let generation = 0; generation < GENERATIONS; generation += 1) path.push(next(path[generation]));
  return path;
};

const simulatePopulation = ({ survival, start, adults }: Setup, random: () => number) => buildPath(start / 100, (share) => {
  if (share === 0 || share === 1) return share;
  const expected = shareAfterSurvival(share, survival);
  const copies = adults * 2;
  let drawn = 0;
  for (let copy = 0; copy < copies; copy += 1) if (random() < expected) drawn += 1;
  return drawn / copies;
});

const formatPercent = (share: number) => `${(share * 100).toFixed(1)}%`;

const plotX = (generation: number) => 42 + (generation / GENERATIONS) * 266;
const plotY = (share: number) => 12 + (1 - share) * 150;
const toPoints = (path: number[]) => path.map((share, generation) => `${plotX(generation).toFixed(1)},${plotY(share).toFixed(1)}`).join(' ');

const explainPush = (setup: Setup, push: Push) => {
  const { AA, AB, BB } = setup.survival;
  if (push === 'middle') return `AB survives best, so selection holds A near ${formatPercent(balancePoint(setup.survival))}.`;
  if (AB < AA && AB < BB) {
    const tippingPoint = formatPercent(balancePoint(setup.survival));
    if (push === 'none') return `AB survives worst, and A starts exactly at the tipping point of ${tippingPoint}. Chance decides which way it goes.`;
    return `AB survives worst, so the rarer allele loses. A starts ${push === 'up' ? 'above' : 'below'} the tipping point of ${tippingPoint}, so selection pushes it ${push === 'up' ? 'up' : 'down'}.`;
  }
  if (push === 'none') return 'All three genotypes survive equally, so selection does nothing. Any change is chance.';
  return `Copies of ${push === 'up' ? 'A' : 'B'} survive more often on average, so selection pushes A ${push === 'up' ? 'up' : 'down'}.`;
};

export default function AlleleDynamicsLab() {
  const [setup, setSetup] = useState<Setup>(presets[0].setup);
  const [prediction, setPrediction] = useState<Push | null>(null);
  const [seed, setSeed] = useState(1);
  const [generation, setGeneration] = useState(0);

  const hasRun = prediction !== null;
  const push = findPush(setup);
  const expectedPath = useMemo(() => buildPath(setup.start / 100, (share) => shareAfterSurvival(share, setup.survival)), [setup]);
  const populations = useMemo(() => {
    if (!hasRun) return [];
    const random = createRandom(seed);
    return Array.from({ length: POPULATIONS }, () => simulatePopulation(setup, random));
  }, [hasRun, seed, setup]);

  const share = expectedPath[generation];
  const born = birthShares(share);
  const takenOver = populations.filter((path) => path[GENERATIONS] === 1).length;
  const lost = populations.filter((path) => path[GENERATIONS] === 0).length;

  const changeSetup = (next: Setup) => {
    setSetup(next);
    setPrediction(null);
    setGeneration(0);
  };

  const predict = (next: Push) => {
    setPrediction(next);
    setGeneration(0);
  };

  const outcomeText = `After ${GENERATIONS} generations, A took over in ${takenOver} of ${POPULATIONS} populations and was lost in ${lost}. Both alleles remain in ${POPULATIONS - takenOver - lost}.`;

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Example cases">
      {presets.map((preset) => {
        const isActive = preset.setup === setup;
        return <button key={preset.label} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-sm normal-case ${isActive ? 'btn-secondary' : 'btn-ghost bg-base-200/70'}`} aria-pressed={isActive} onClick={() => changeSetup(preset.setup)}>{preset.label}</button>;
      })}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="text-sm font-bold">Survivors out of 100 births</div>
        {genotypes.map((genotype) => <label key={genotype} className="block space-y-1"><span className="flex justify-between text-sm"><span>{genotype}</span><span className="font-bold tabular-nums">{setup.survival[genotype]}</span></span>
          <input className="range range-primary range-sm" type="range" min="10" max="100" step="5" value={setup.survival[genotype]} aria-valuetext={`${setup.survival[genotype]} of 100 survive`} onChange={(event) => changeSetup({ ...setup, survival: { ...setup.survival, [genotype]: Number(event.target.value) } })} /></label>)}
        <label className="block space-y-1"><span className="flex justify-between text-sm"><span>A’s share at the start</span><span className="font-bold tabular-nums">{setup.start}%</span></span>
          <input className="range range-accent range-sm" type="range" min="5" max="95" step="5" value={setup.start} aria-valuetext={`${setup.start} percent`} onChange={(event) => changeSetup({ ...setup, start: Number(event.target.value) })} /></label>
        <div className="space-y-2">
          <div className="text-sm">Adults in each population</div>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Adults in each population">
            {populationSizes.map((size) => <button key={size} type="button" className={`btn h-auto min-h-11 px-1 py-2 text-sm normal-case ${size === setup.adults ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={size === setup.adults} onClick={() => changeSetup({ ...setup, adults: size })}>{size.toLocaleString('en-US')}</button>)}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-3 sm:p-5">
        <div className="space-y-2">
          <div className="text-sm font-bold">Predict: what will selection do?</div>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Your prediction">
            {predictions.map((item) => <button key={item.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-sm normal-case ${item.id === prediction ? 'btn-primary' : 'btn-outline'}`} aria-pressed={item.id === prediction} onClick={() => predict(item.id)}>{item.label}</button>)}
          </div>
        </div>

        <svg viewBox="0 0 320 206" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="allele-dynamics-title allele-dynamics-description">
          <title id="allele-dynamics-title">Share of allele A over {GENERATIONS} generations</title>
          <desc id="allele-dynamics-description">{hasRun
            ? `Selection alone moves A from ${setup.start}% to ${formatPercent(expectedPath[GENERATIONS])}. ${outcomeText}`
            : `A starts at ${setup.start}%. Choose a prediction to run ${POPULATIONS} populations.`}</desc>
          {[0, 0.5, 1].map((level) => <g key={level}>
            <line x1={plotX(0)} x2={plotX(GENERATIONS)} y1={plotY(level)} y2={plotY(level)} className="stroke-base-300" />
            <text x="37" y={plotY(level) + 4} fontSize="12" textAnchor="end" className="fill-base-content">{level * 100}%</text>
          </g>)}
          {[0, 50, 100].map((tick) => <text key={tick} x={plotX(tick)} y="178" fontSize="12" textAnchor={tick === 100 ? 'end' : 'middle'} className="fill-base-content">{tick}</text>)}
          <text x={plotX(50)} y="197" fontSize="12" textAnchor="middle" className="fill-base-content">Generation</text>
          {populations.map((path, index) => <polyline key={index} points={toPoints(path)} fill="none" strokeWidth="1.5" className="stroke-primary" />)}
          {hasRun ? <>
            <polyline points={toPoints(expectedPath)} fill="none" strokeWidth="2.5" strokeDasharray="6 4" className="stroke-base-content" />
            <line x1={plotX(generation)} x2={plotX(generation)} y1={plotY(1)} y2={plotY(0)} strokeWidth="1.5" className="stroke-accent" />
          </> : null}
          <circle cx={plotX(generation)} cy={plotY(share)} r="5" className="fill-accent" />
        </svg>
        <p className="text-xs leading-5 text-base-content/70">Dashed line: selection alone. Solid lines: {POPULATIONS} separate populations, where chance also matters.</p>

        <div role="status" aria-live="polite" className="min-h-28 text-sm leading-5">{hasRun
          ? <><strong className="block">{prediction === push ? 'Your prediction was right' : 'Selection did something else'}</strong><span className="block">{explainPush(setup, push)}</span><span className="mt-2 block">{outcomeText}</span></>
          : 'Use the survival numbers to choose a prediction. The populations will then run.'}</div>
        <button type="button" className="btn btn-primary h-auto min-h-11 w-full py-2 normal-case" disabled={!hasRun} onClick={() => setSeed((value) => value + 1)}>Run {POPULATIONS} new populations</button>
      </div>
    </div>

    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <label className="block space-y-1"><span className="flex justify-between text-sm font-bold"><span>Look inside generation</span><span className="tabular-nums">{generation}</span></span>
        <input className="range range-accent range-sm" type="range" min="0" max={GENERATIONS} value={generation} disabled={!hasRun} aria-valuetext={`Generation ${generation}`} onChange={(event) => setGeneration(Number(event.target.value))} /></label>
      <table className="w-full text-right text-xs tabular-nums sm:text-sm">
        <thead><tr className="text-base-content/60"><th scope="col" className="pb-2 text-left font-semibold">Genotype</th><th scope="col" className="pb-2 font-semibold">Born per 1,000</th><th scope="col" className="pb-2 font-semibold">Survive</th></tr></thead>
        <tbody>{genotypes.map((genotype) => <tr key={genotype} className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">{genotype}</th><td>{(born[genotype] * 1000).toFixed(1)}</td><td>{(born[genotype] * setup.survival[genotype] * 10).toFixed(1)}</td></tr>)}</tbody>
      </table>
      <p className="text-sm">A’s share: <strong className="tabular-nums">{formatPercent(share)}</strong> at birth, <strong className="tabular-nums">{formatPercent(shareAfterSurvival(share, setup.survival))}</strong> among survivors.</p>
      <p className="text-xs leading-5 text-base-content/70">This table follows the dashed line, so it leaves out chance.</p>
    </div>
    <p className="text-xs leading-5 text-base-content/60">The model follows one gene with two alleles. Mating is random, population size stays fixed, and each generation replaces the last. Survival rates never change, all survivors reproduce equally, and there is no mutation or migration.</p>
  </div>;
}
