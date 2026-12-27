import { useMemo, useState } from 'react';

type PopulationId = 'short' | 'peaks' | 'even';

interface Population {
  id: PopulationId;
  label: string;
  note: string;
  // Relative number of customers who wait 0, 1, 2, … 10 minutes.
  weights: number[];
}

interface Results {
  randomState: number;
  samples: number;
  // How many samples had each total. The average is the total divided by the sample size.
  totals: number[];
  latest: number[];
}

const LONGEST_WAIT = 10;
const MAX_SAMPLES = 10000;
const MIN_SAMPLES_FOR_BELL = 100;
const sampleSizes = [1, 4, 16, 64];
const batchSizes = [1, 10, 100, 1000];
// Each bar covers the same number of possible averages, so the bars do not go up and down only because of rounding.
const averagesPerBar: Record<number, number> = { 1: 1, 4: 1, 16: 3, 64: 9 };

const populations: Population[] = [
  { id: 'short', label: 'Mostly short', note: 'Most customers are served at once. A few wait a long time.', weights: [30, 22, 15, 10, 7, 5, 4, 3, 2, 1, 1] },
  { id: 'peaks', label: 'Two peaks', note: 'Drinks are quick and hot food is slow. Nobody waits 5 minutes.', weights: [14, 22, 12, 2, 0, 0, 0, 2, 12, 22, 14] },
  { id: 'even', label: 'Even', note: 'Every wait from 0 to 10 minutes is equally likely.', weights: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
];

const describe = ({ weights }: Population) => {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const mean = weights.reduce((sum, weight, value) => sum + weight * value, 0) / total;
  const variance = weights.reduce((sum, weight, value) => sum + weight * (value - mean) ** 2, 0) / total;
  return { total, mean, deviation: Math.sqrt(variance) };
};

const startResults = (seed: number, size: number): Results => ({ randomState: seed * 7919, samples: 0, totals: Array(size * LONGEST_WAIT + 1).fill(0), latest: [] });

// Returns the updated results instead of changing them, so the same state and batch always give the same samples.
const drawSamples = (results: Results, { weights }: Population, size: number, count: number): Results => {
  let { randomState } = results;
  const totals = [...results.totals];
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
  let latest = results.latest;
  const random = () => {
    randomState = (randomState + 0x6d2b79f5) | 0;
    let value = Math.imul(randomState ^ (randomState >>> 15), 1 | randomState);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };

  for (let sample = 0; sample < count; sample += 1) {
    const waits: number[] = Array(LONGEST_WAIT + 1).fill(0);
    let total = 0;
    for (let customer = 0; customer < size; customer += 1) {
      let remaining = random() * weightTotal;
      let wait = 0;
      while (wait < LONGEST_WAIT && remaining >= weights[wait]) {
        remaining -= weights[wait];
        wait += 1;
      }
      waits[wait] += 1;
      total += wait;
    }
    totals[total] += 1;
    latest = waits;
  }
  return { randomState, samples: results.samples + count, totals, latest };
};

const formatCount = (value: number) => value.toLocaleString('en-US');
const formatPercent = (share: number) => `${(share * 100).toFixed(1)}%`;
const chartX = (minutes: number) => 16 + ((minutes + 0.5) / (LONGEST_WAIT + 1)) * 288;
const waitTicks = Array.from({ length: LONGEST_WAIT + 1 }, (_, value) => value);

export default function SamplingDistributionLab() {
  const [populationId, setPopulationId] = useState<PopulationId>('short');
  const [size, setSize] = useState(4);
  const [range, setRange] = useState(4);
  const [seed, setSeed] = useState(1);
  const [results, setResults] = useState<Results>(() => startResults(1, 4));
  const [isBellShown, setIsBellShown] = useState(false);

  const population = populations.find((item) => item.id === populationId) ?? populations[0];
  const { total: weightTotal, mean, deviation } = useMemo(() => describe(population), [population]);
  const standardError = deviation / Math.sqrt(size);
  const { samples, totals, latest } = results;

  const shareWithin = (distance: number) => totals.reduce((sum, count, total) => Math.abs(total / size - mean) <= distance + 1e-9 ? sum + count : sum, 0) / Math.max(1, samples);
  const caught = shareWithin(range);
  const averageOfAverages = totals.reduce((sum, count, total) => sum + count * (total / size), 0) / Math.max(1, samples);
  const spread = Math.sqrt(totals.reduce((sum, count, total) => sum + count * (total / size - averageOfAverages) ** 2, 0) / Math.max(1, samples));
  const latestAverage = latest.reduce((sum, count, wait) => sum + count * wait, 0) / size;

  const perBar = averagesPerBar[size];
  const barWidth = perBar / size;
  const bars: number[] = Array(Math.round((size * LONGEST_WAIT) / perBar) + 1).fill(0);
  totals.forEach((count, total) => { bars[Math.round(total / perBar)] += count; });
  const bellShare = (average: number) => (barWidth / (standardError * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * ((average - mean) / standardError) ** 2);
  const tallest = Math.max(bellShare(mean), ...bars.map((count) => count / Math.max(1, samples))) * 1.05;
  const averageY = (share: number) => 150 - (share / tallest) * 138;
  const bellPoints = Array.from({ length: 221 }, (_, index) => {
    const average = -0.5 + index * 0.05;
    return `${chartX(average).toFixed(1)},${averageY(bellShare(average)).toFixed(1)}`;
  }).join(' ');
  const bandLeft = chartX(Math.max(-0.5, mean - range));
  const bandRight = chartX(Math.min(LONGEST_WAIT + 0.5, mean + range));

  const restart = (nextPopulation: PopulationId, nextSize: number) => {
    setPopulationId(nextPopulation);
    setSize(nextSize);
    setIsBellShown(false);
    setSeed(seed + 1);
    setResults(startResults(seed + 1, nextSize));
  };

  const sampleWord = samples === 1 ? 'sample' : 'samples';
  const waitWord = size === 1 ? 'wait' : 'waits';
  const hint = caught < 0.93
    ? 'That is less than 95%. Try a wider range.'
    : caught <= 0.97 ? 'That is close to 95%.' : 'That is more than 95%. Would a narrower range still catch 95%?';

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="lab-grid lab-grid-medium">
      <div className="space-y-2">
        <div className="text-sm font-bold">How long single customers wait</div>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="How long single customers wait">
          {populations.map((item) => <button key={item.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-sm normal-case ${item.id === populationId ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={item.id === populationId} onClick={() => restart(item.id, size)}>{item.label}</button>)}
        </div>
      </div>
      <div className="space-y-2">
        <div className="text-sm font-bold">Waits in each sample</div>
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Waits in each sample">
          {sampleSizes.map((option) => <button key={option} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-sm normal-case ${option === size ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={option === size} onClick={() => restart(populationId, option)}>{option}</button>)}
        </div>
      </div>
    </div>

    <div className="space-y-4 rounded-3xl border border-primary/20 bg-primary/5 p-4 sm:p-5">
      <label className="block space-y-2">
        <span className="flex flex-wrap justify-between gap-x-3 text-sm font-bold"><span>Predict: what range catches 95% of the averages?</span><span className="tabular-nums">{mean.toFixed(2)} ± {range.toFixed(1)} min</span></span>
        <input className="range range-accent range-sm" type="range" min="0.2" max="5" step="0.1" value={range} aria-valuetext={`Within ${range.toFixed(1)} minutes of the true average`} onChange={(event) => setRange(Number(event.target.value))} />
      </label>
      <div className="space-y-2">
        <div className="text-sm font-bold">Draw samples of {size} {waitWord}</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Draw samples">
          {batchSizes.map((batch) => <button key={batch} type="button" className="btn btn-primary h-auto min-h-11 px-2 py-2 text-sm normal-case" disabled={samples + batch > MAX_SAMPLES} onClick={() => setResults(drawSamples(results, population, size, batch))}>Draw {formatCount(batch)}</button>)}
        </div>
      </div>
      <div role="status" aria-live="polite" className="min-h-20 text-sm leading-5">
        {samples === 0 ? 'Set your range, then draw one sample to see what happens.' : <>
          <strong className="block">Your range caught {formatPercent(caught)} of {formatCount(samples)} {samples === 1 ? 'average' : 'averages'}.</strong>
          <span className="block">{samples < MIN_SAMPLES_FOR_BELL ? 'Draw at least 100 samples to test the range.' : hint}</span>
        </>}
        {isBellShown ? <span className="mt-2 block">The bell curve predicts about 95% within ±{(2 * standardError).toFixed(2)} minutes. In your samples, that range caught {formatPercent(shareWithin(2 * standardError))}.</span> : null}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" className="btn btn-outline h-auto min-h-11 py-2 normal-case" disabled={samples < MIN_SAMPLES_FOR_BELL} aria-pressed={isBellShown} onClick={() => setIsBellShown(!isBellShown)}>{samples < MIN_SAMPLES_FOR_BELL ? `Bell curve (after ${MIN_SAMPLES_FOR_BELL} samples)` : isBellShown ? 'Hide the bell curve' : 'Compare with a bell curve'}</button>
        <button type="button" className="btn btn-ghost h-auto min-h-11 bg-base-200/70 py-2 normal-case" disabled={samples === 0} onClick={() => restart(populationId, size)}>Start over</button>
      </div>
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-2 rounded-3xl bg-base-200/70 p-3 sm:p-5">
        <div className="text-sm font-bold">Single waits</div>
        <svg viewBox="0 0 320 206" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="single-waits-title single-waits-description">
          <title id="single-waits-title">How long single customers wait, from 0 to 10 minutes</title>
          <desc id="single-waits-description">{population.note} The true average is {mean.toFixed(2)} minutes.{samples > 0 ? ` The latest sample has an average of ${latestAverage.toFixed(2)} minutes.` : ''}</desc>
          {population.weights.map((weight, value) => {
            const height = (weight / Math.max(...population.weights)) * 131;
            return <rect key={value} x={chartX(value - 0.42)} y={150 - height} width={chartX(0.84) - chartX(0)} height={height} className="fill-secondary" fillOpacity="0.65"><title>{value} min: {formatPercent(weight / weightTotal)} of customers</title></rect>;
          })}
          <line x1="16" x2="304" y1="150" y2="150" className="stroke-base-content" strokeOpacity="0.4" />
          <line x1={chartX(mean)} x2={chartX(mean)} y1="8" y2="150" strokeWidth="2" strokeDasharray="6 4" className="stroke-base-content" />
          {waitTicks.map((tick) => <text key={tick} x={chartX(tick)} y="167" fontSize="12" textAnchor="middle" className="fill-base-content">{tick}</text>)}
          {latest.map((count, value) => <text key={value} x={chartX(value)} y="194" fontSize="12" fontWeight="700" textAnchor="middle" className="fill-primary">{count > 0 ? count : '·'}</text>)}
        </svg>
        <p className="text-xs leading-5 text-base-content/70">{population.note} Dashed line: the true average, {mean.toFixed(2)} min. Standard deviation: {deviation.toFixed(2)} min.{samples > 0 ? ` The bottom row counts the ${size} ${waitWord} in the latest sample. Average: ${latestAverage.toFixed(2)} min.` : ''}</p>
      </div>

      <div className="space-y-2 rounded-3xl bg-base-200/70 p-3 sm:p-5">
        <div className="text-sm font-bold">Averages of {size} {waitWord}</div>
        <svg viewBox="0 0 320 206" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="sample-averages-title sample-averages-description">
          <title id="sample-averages-title">Averages of samples of {size} {waitWord}, from 0 to 10 minutes</title>
          <desc id="sample-averages-description">{samples === 0 ? 'No samples yet.' : `${formatCount(samples)} ${sampleWord}. The averages have a center of ${averageOfAverages.toFixed(2)} and a standard deviation of ${spread.toFixed(2)} minutes. Your range caught ${formatPercent(caught)}.`}</desc>
          <rect x={bandLeft} y="8" width={bandRight - bandLeft} height="142" className="fill-accent" fillOpacity="0.18" />
          {bars.map((count, index) => count === 0 ? null : <rect key={index} x={chartX((index - 0.46) * barWidth)} y={averageY(count / samples)} width={chartX(barWidth * 0.92) - chartX(0)} height={150 - averageY(count / samples)} className="fill-primary" fillOpacity="0.8" />)}
          <line x1="16" x2="304" y1="150" y2="150" className="stroke-base-content" strokeOpacity="0.4" />
          <line x1={chartX(mean)} x2={chartX(mean)} y1="8" y2="150" strokeWidth="2" strokeDasharray="6 4" className="stroke-base-content" />
          {isBellShown ? <polyline points={bellPoints} fill="none" strokeWidth="2.5" className="stroke-base-content" /> : null}
          {waitTicks.map((tick) => <text key={tick} x={chartX(tick)} y="167" fontSize="12" textAnchor="middle" className="fill-base-content">{tick}</text>)}
          <text x="160" y="194" fontSize="12" textAnchor="middle" className="fill-base-content">Average wait in minutes</text>
        </svg>
        <p className="text-xs leading-5 text-base-content/70">Taller bars mean more samples had that average. Shaded area: your range. Both charts use the same minutes scale.{isBellShown ? ' Solid line: the bell curve.' : ''}</p>
      </div>
    </div>

    <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <table className="w-full text-right text-xs tabular-nums sm:text-sm">
        <caption className="pb-3 text-left text-sm font-bold">Averages of {size} {waitWord}, in minutes</caption>
        <thead><tr className="text-base-content/60"><th scope="col" className="pb-2 text-left font-semibold">Measure</th><th scope="col" className="pb-2 font-semibold">Your samples</th><th scope="col" className="pb-2 font-semibold">Theory</th></tr></thead>
        <tbody>
          <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">Center of the averages</th><td>{samples > 0 ? averageOfAverages.toFixed(2) : '–'}</td><td>{mean.toFixed(2)}</td></tr>
          <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">Typical distance from the center</th><td>{samples > 1 ? spread.toFixed(2) : '–'}</td><td>{standardError.toFixed(2)}</td></tr>
        </tbody>
      </table>
    </div>
    <p className="text-xs leading-5 text-base-content/60">The waits are invented. Each one is drawn independently from the same pattern. “Typical distance” is the standard deviation. In theory, it is the standard deviation of single waits ÷ √(waits in each sample).</p>
  </div>;
}
