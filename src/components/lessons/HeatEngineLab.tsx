import { useState } from 'react';

type Mode = 'engine' | 'pump';

interface Preset {
  label: string;
  hot: number;
  cold: number;
}

interface FoundLimit {
  mode: Mode;
  hot: number;
  cold: number;
}

// Every run moves this much heat into or out of the hot side, in joules.
const HOT_HEAT = 1000;
const WORK_STEP = 5;
const MAX_ROWS = 6;

const modes: { id: Mode; label: string }[] = [
  { id: 'engine', label: 'Engine: get work' },
  { id: 'pump', label: 'Heat pump: use work' },
];

const presets: Record<Mode, Preset[]> = {
  engine: [
    { label: 'Steam plant', hot: 800, cold: 300 },
    { label: 'Hot spring', hot: 400, cold: 300 },
    { label: 'Warm sea', hot: 300, cold: 280 },
  ],
  pump: [
    { label: 'Cool day', hot: 300, cold: 280 },
    { label: 'Icy day', hot: 300, cold: 270 },
    { label: 'Bitter day', hot: 300, cold: 240 },
  ],
};

// An engine starts with no work. A heat pump starts as a plain electric heater.
const startingWork: Record<Mode, number> = { engine: 0, pump: HOT_HEAT };

// Total entropy change × hot × cold. The inputs are whole numbers, so zero is exact.
const entropySurplus = (mode: Mode, hot: number, cold: number, work: number) => {
  const balance = (HOT_HEAT - work) * hot - HOT_HEAT * cold;
  return mode === 'engine' ? balance : -balance;
};
const isAllowed = (mode: Mode, hot: number, cold: number, work: number) => entropySurplus(mode, hot, cold, work) >= 0;

// The slider is at the limit when one more step toward it would break the entropy rule.
const isAtLimit = (mode: Mode, hot: number, cold: number, work: number) => {
  if (!isAllowed(mode, hot, cold, work)) return false;
  const next = work + (mode === 'engine' ? WORK_STEP : -WORK_STEP);
  return next < 0 || !isAllowed(mode, hot, cold, next);
};

const limitWork = (hot: number, cold: number) => HOT_HEAT * (1 - cold / hot);

const formatJoules = (value: number) => `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })} J`;
const formatPercent = (fraction: number) => `${(fraction * 100).toFixed(1)}%`;
const toCelsius = (kelvin: number) => `${Math.round(kelvin - 273.15)} °C`.replace('-', '−');
const formatChange = (value: number) => {
  if (value === 0) return '0';
  if (Math.abs(value) < 0.001) return value > 0 ? 'just above 0' : 'just below 0';
  return `${value > 0 ? '+' : '−'}${Math.abs(value).toFixed(3)}`;
};

const ENERGY_SCALE = 0.07;
const HEAD_LENGTH = 13;
const HEAD_EXTRA = 6;

interface ArrowProps {
  from: [number, number];
  to: [number, number];
  energy: number;
  className: string;
}

function EnergyArrow({ from, to, energy, className }: ArrowProps) {
  if (energy <= 0) return null;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const along = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const half = (energy * ENERGY_SCALE) / 2;
  const point = (distance: number, side: number) => `${from[0] + along[0] * distance - along[1] * side},${from[1] + along[1] * distance + along[0] * side}`;
  const neck = length - HEAD_LENGTH;
  return <polygon points={[point(0, half), point(neck, half), point(neck, half + HEAD_EXTRA), point(length, 0), point(neck, -half - HEAD_EXTRA), point(neck, -half), point(0, -half)].join(' ')} className={className} />;
}

export default function HeatEngineLab() {
  const [mode, setMode] = useState<Mode>('engine');
  const [hot, setHot] = useState(presets.engine[0].hot);
  const [cold, setCold] = useState(presets.engine[0].cold);
  const [work, setWork] = useState(startingWork.engine);
  const [hasChecked, setHasChecked] = useState(false);
  const [found, setFound] = useState<FoundLimit[]>([]);

  const isEngine = mode === 'engine';
  const coldHeat = HOT_HEAT - work;
  const allowed = isAllowed(mode, hot, cold, work);
  const atLimit = isAtLimit(mode, hot, cold, work);
  const hotEntropy = HOT_HEAT / hot;
  const coldEntropy = coldHeat / cold;
  const totalEntropy = entropySurplus(mode, hot, cold, work) / (hot * cold);
  const lost = isEngine ? hotEntropy : coldEntropy;
  const gained = isEngine ? coldEntropy : hotEntropy;
  const entropyScale = Math.max(lost, gained);

  const applySetup = (nextMode: Mode, preset: Preset) => {
    setMode(nextMode);
    setHot(preset.hot);
    setCold(preset.cold);
    setWork(startingWork[nextMode]);
    setHasChecked(false);
  };

  const change = (update: () => void) => {
    update();
    setHasChecked(false);
  };

  const checkLimit = () => {
    setHasChecked(true);
    if (!atLimit) return;
    setFound((current) => [{ mode, hot, cold }, ...current.filter((item) => item.mode !== mode || item.hot !== hot || item.cold !== cold)].slice(0, MAX_ROWS));
  };

  const describe = () => {
    if (!allowed) {
      return isEngine
        ? 'The energy adds up, but total entropy would fall. Send more heat to the cold side by taking less work.'
        : 'The energy adds up, but total entropy would fall. Put in more work.';
    }
    if (hasChecked && atLimit) {
      if (hot === cold) return isEngine ? 'Yes. With no temperature difference, heat cannot give you any work.' : 'Yes. With no temperature difference, moving heat needs no work in theory.';
      return `Yes. The exact limit is ${formatJoules(limitWork(hot, cold))} of work for each 1,000 J of heat. It is saved in your table.`;
    }
    if (hasChecked) return isEngine ? 'Not yet. You can still take more work before total entropy falls.' : 'Not yet. You can still use less work before total entropy falls.';
    if (isEngine) return work === 0 ? 'All the heat goes to the cold side and you get no work. Raise the work.' : 'Total entropy does not fall. Can you take more work?';
    return work === HOT_HEAT ? 'All the heat comes from work, as in a plain electric heater. Lower the work.' : 'Total entropy does not fall. Can you use less work?';
  };

  const ratioText = isEngine
    ? { value: formatPercent(work / HOT_HEAT), label: 'of the heat becomes work' }
    : { value: work === 0 ? 'No work' : `${(HOT_HEAT / work).toFixed(1)} J`, label: work === 0 ? 'is being used' : 'of heat per joule of work' };

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Direction of the machine">
      {modes.map((item) => <button key={item.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-sm normal-case ${item.id === mode ? 'btn-primary' : 'btn-outline'}`} aria-pressed={item.id === mode} onClick={() => applySetup(item.id, presets[item.id][0])}>{item.label}</button>)}
    </div>
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Example temperatures">
      {presets[mode].map((preset) => {
        const isActive = preset.hot === hot && preset.cold === cold;
        return <button key={preset.label} type="button" className={`btn h-auto min-h-11 flex-col gap-0.5 px-1 py-2 normal-case ${isActive ? 'btn-secondary' : 'btn-ghost bg-base-200/70'}`} aria-pressed={isActive} onClick={() => applySetup(mode, preset)}><span className="text-sm">{preset.label}</span><span className="text-xs font-normal">{preset.hot} / {preset.cold} K</span></button>;
      })}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <svg viewBox="0 0 240 276" className="mx-auto w-full max-w-sm rounded-xl bg-base-100" role="img" aria-labelledby="heat-engine-title heat-engine-description">
          <title id="heat-engine-title">{isEngine ? 'Energy flow through a heat engine' : 'Energy flow through a heat pump'}</title>
          <desc id="heat-engine-description">{isEngine
            ? `${formatJoules(HOT_HEAT)} of heat leaves the hot side at ${hot} kelvin. ${formatJoules(work)} becomes work and ${formatJoules(coldHeat)} of heat goes to the cold side at ${cold} kelvin.`
            : `${formatJoules(work)} of work goes in and ${formatJoules(coldHeat)} of heat comes from the cold side at ${cold} kelvin. ${formatJoules(HOT_HEAT)} of heat reaches the hot side at ${hot} kelvin.`}</desc>
          <EnergyArrow from={isEngine ? [100, 46] : [100, 98]} to={isEngine ? [100, 98] : [100, 46]} energy={HOT_HEAT} className="fill-error" />
          <EnergyArrow from={isEngine ? [100, 178] : [100, 230]} to={isEngine ? [100, 230] : [100, 178]} energy={coldHeat} className="fill-info" />
          <EnergyArrow from={isEngine ? [147, 138] : [234, 138]} to={isEngine ? [234, 138] : [147, 138]} energy={work} className="fill-success" />
          <g strokeWidth="1.5" className="fill-base-100">
            <rect x="6" y="8" width="228" height="36" rx="10" className="stroke-error" />
            <rect x="55" y="100" width="90" height="76" rx="14" strokeDasharray={allowed ? undefined : '6 4'} className="stroke-base-content" />
            <rect x="6" y="232" width="228" height="36" rx="10" className="stroke-info" />
          </g>
          <g fontSize="13" fontWeight="700" textAnchor="middle" className="fill-base-content">
            <text x="120" y="31">Hot: {hot} K ({toCelsius(hot)})</text>
            <text x="120" y="255">Cold: {cold} K ({toCelsius(cold)})</text>
            <text x="100" y="134">{isEngine ? 'Engine' : 'Heat pump'}</text>
            <text x="100" y="154" className={allowed ? 'fill-success' : 'fill-error'}>{allowed ? 'Allowed' : 'Impossible'}</text>
            <text x="190" y="72">{isEngine ? 'Work out' : 'Work in'}</text>
            <text x="190" y="89">{formatJoules(work)}</text>
          </g>
          <g fontSize="13" fontWeight="700" textAnchor="end" className="fill-base-content">
            <text x="54" y="76">{formatJoules(HOT_HEAT)}</text>
            <text x="54" y="209">{formatJoules(coldHeat)}</text>
          </g>
        </svg>
        <p className="text-xs leading-5 text-base-content/70">Wider arrows carry more energy. What goes in always equals what comes out.</p>

        <label className="block space-y-1"><span className="flex justify-between text-sm"><span>{isEngine ? 'Work taken out' : 'Work put in'}</span><span className="font-bold tabular-nums">{formatJoules(work)}</span></span>
          <input className="range range-success range-sm" type="range" min="0" max={HOT_HEAT} step={WORK_STEP} value={work} aria-valuetext={`${work} joules`} onChange={(event) => change(() => setWork(Number(event.target.value)))} /></label>
        <label className="block space-y-1"><span className="flex justify-between text-sm"><span>Hot side</span><span className="font-bold tabular-nums">{hot} K</span></span>
          <input className="range range-error range-sm" type="range" min="300" max="1000" step="10" value={hot} aria-valuetext={`${hot} kelvin`} onChange={(event) => change(() => setHot(Number(event.target.value)))} /></label>
        <label className="block space-y-1"><span className="flex justify-between text-sm"><span>Cold side</span><span className="font-bold tabular-nums">{cold} K</span></span>
          <input className="range range-info range-sm" type="range" min="200" max="300" step="10" value={cold} aria-valuetext={`${cold} kelvin`} onChange={(event) => change(() => setCold(Number(event.target.value)))} /></label>
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-3 sm:p-5">
        <div className="text-center">
          <div className="text-3xl font-black tabular-nums">{ratioText.value}</div>
          <div className="text-xs text-base-content/70">{ratioText.label}</div>
        </div>

        <div className="space-y-3 rounded-2xl bg-base-100 p-3 sm:p-4">
          <div className="text-sm font-bold">Entropy ledger, in J/K</div>
          {[
            { label: isEngine ? 'Hot side loses' : 'Cold side loses', value: lost, bar: 'bg-warning' },
            { label: isEngine ? 'Cold side gains' : 'Hot side gains', value: gained, bar: 'bg-primary' },
          ].map((row) => <div key={row.label}>
            <div className="flex justify-between text-xs"><span>{row.label}</span><span className="font-bold tabular-nums">{row.value.toFixed(3)}</span></div>
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-base-200" aria-hidden="true"><div className={`h-full ${row.bar}`} style={{ width: `${(row.value / entropyScale) * 100}%` }} /></div>
          </div>)}
          <div className="flex justify-between border-t border-base-300 pt-2 text-sm font-bold"><span>Total change</span><span className={`tabular-nums ${allowed ? '' : 'text-error'}`}>{formatChange(totalEntropy)}</span></div>
          <p className="text-xs leading-5 text-base-content/70">Each entry is heat ÷ temperature. The total can never be below 0.</p>
        </div>

        <div role="status" aria-live="polite" className="min-h-24 text-sm leading-5"><strong className="block">{allowed ? 'Allowed' : 'Impossible'}</strong><span>{describe()}</span></div>
        <button type="button" className="btn btn-primary h-auto min-h-11 w-full py-2 normal-case" onClick={checkLimit}>{isEngine ? 'Is this the most work possible?' : 'Is this the least work possible?'}</button>
      </div>
    </div>

    <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <div className="mb-3 text-sm font-bold">Limits you have found</div>
      {found.length === 0 ? <p className="text-sm text-base-content/70">None yet. Find a limit, then change the temperatures and find another.</p> : <table className="w-full text-right text-xs tabular-nums sm:text-sm">
        <thead><tr className="text-base-content/60"><th scope="col" className="pb-2 text-left font-semibold">Machine</th><th scope="col" className="pb-2 font-semibold">Hot</th><th scope="col" className="pb-2 font-semibold">Cold</th><th scope="col" className="pb-2 font-semibold">Cold ÷ hot</th><th scope="col" className="pb-2 font-semibold">Work ÷ heat</th></tr></thead>
        <tbody>{found.map((item) => <tr key={`${item.mode}-${item.hot}-${item.cold}`} className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">{item.mode === 'engine' ? 'Engine' : 'Pump'}</th><td>{item.hot} K</td><td>{item.cold} K</td><td>{formatPercent(item.cold / item.hot)}</td><td className="font-bold">{item.mode === 'engine' ? '≤' : '≥'} {formatPercent(1 - item.cold / item.hot)}</td></tr>)}</tbody>
      </table>}
    </div>
    <p className="text-xs leading-5 text-base-content/60">The model assumes that both sides are so large that their temperatures stay fixed, and that the machine ends each cycle as it started. Work carries no entropy. The slider moves in 5 J steps, so the closest setting may be slightly short of the exact limit. Real machines always fall short of it.</p>
  </div>;
}
