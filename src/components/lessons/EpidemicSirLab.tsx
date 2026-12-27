import { useMemo, useState } from 'react';
import {
  TOWN_SIZE,
  basicReproduction,
  finalInfectedShare,
  findPeakDay,
  herdThreshold,
  infectionChance,
  simulateOutbreak,
  type OutbreakDay,
} from '../../utils/epidemic';

const CHART_LEFT = 42;
const CHART_RIGHT = 328;
const CHART_TOP = 22;
const CHART_BOTTOM = 198;

type Point = [x: number, y: number];

const toPeople = (share: number) => Math.round(share * TOWN_SIZE);
const formatPeople = (share: number) => toPeople(share).toLocaleString('en-US');
const formatNumber = (value: number) => String(Number(value.toFixed(2)));

interface EpidemicChartProps {
  id: string;
  title: string;
  description: string;
  xLabel: string;
  xTicks: number[];
  xUnit?: string;
  yTicks: number[];
  lines: { points: Point[]; className: string; dash?: string }[];
  band?: { from: number; to: number; label: string };
  guide?: { x: number; label: string };
  markers: { point: Point; className: string }[];
}

function EpidemicChart({ id, title, description, xLabel, xTicks, xUnit = '', yTicks, lines, band, guide, markers }: EpidemicChartProps) {
  const xMax = xTicks[xTicks.length - 1];
  const yMax = yTicks[yTicks.length - 1];
  const xOf = (x: number) => CHART_LEFT + x / xMax * (CHART_RIGHT - CHART_LEFT);
  const yOf = (y: number) => CHART_BOTTOM - y / yMax * (CHART_BOTTOM - CHART_TOP);
  const labelX = (x: number) => Math.min(Math.max(xOf(x), CHART_LEFT + 36), CHART_RIGHT - 36);

  return <svg viewBox="0 0 340 230" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby={`${id}-title ${id}-description`}>
    <title id={`${id}-title`}>{title}</title>
    <desc id={`${id}-description`}>{description}</desc>
    {band && <>
      <rect x={xOf(band.from)} y={CHART_TOP} width={xOf(band.to) - xOf(band.from)} height={CHART_BOTTOM - CHART_TOP} className="fill-secondary/15" />
      <text x={labelX((band.from + band.to) / 2)} y={CHART_TOP - 8} textAnchor="middle" fontSize="10" className="fill-base-content/70">{band.label}</text>
    </>}
    {yTicks.map((tick) => <g key={tick}>
      <line x1={CHART_LEFT} x2={CHART_RIGHT} y1={yOf(tick)} y2={yOf(tick)} strokeWidth={tick === 0 ? 1.2 : 0.6} className={tick === 0 ? 'stroke-base-content/60' : 'stroke-base-content/20'} />
      <text x={CHART_LEFT - 5} y={yOf(tick) + 3.5} textAnchor="end" fontSize="10" className="fill-base-content/70">{tick.toLocaleString('en-US')}</text>
    </g>)}
    {guide && <>
      <line x1={xOf(guide.x)} x2={xOf(guide.x)} y1={CHART_TOP} y2={CHART_BOTTOM} strokeWidth="1" strokeDasharray="2 3" className="stroke-base-content/60" />
      <text x={labelX(guide.x)} y={CHART_TOP - 8} textAnchor="middle" fontSize="10" className="fill-base-content/70">{guide.label}</text>
    </>}
    {lines.map((line, index) => <polyline key={index} points={line.points.map(([x, y]) => `${xOf(x).toFixed(1)},${yOf(y).toFixed(1)}`).join(' ')} fill="none" strokeWidth={line.dash ? 2 : 3} strokeDasharray={line.dash} strokeLinejoin="round" className={line.className} />)}
    {markers.map((marker, index) => <circle key={index} cx={xOf(marker.point[0])} cy={yOf(marker.point[1])} r="5" strokeWidth="2" className={`stroke-base-100 ${marker.className}`} />)}
    {xTicks.map((tick) => <text key={tick} x={xOf(tick)} y={CHART_BOTTOM + 14} textAnchor={tick === xMax ? 'end' : 'middle'} fontSize="10" className="fill-base-content/70">{tick}{xUnit}</text>)}
    <text x={(CHART_LEFT + CHART_RIGHT) / 2} y={CHART_BOTTOM + 27} textAnchor="middle" fontSize="9" className="fill-base-content/70">{xLabel}</text>
  </svg>;
}

function Choices<T extends string | number>({ label, options, value, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return <div>
    <div className="mb-2 text-sm">{label}</div>
    <div className={`grid gap-2 ${options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`} role="group" aria-label={label}>
      {options.map((option) => <button key={option.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${option.id === value ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={option.id === value} onClick={() => onChange(option.id)}>{option.label}</button>)}
    </div>
  </div>;
}

function Slider({ label, value, display, min, max, step, onChange }: { label: string; value: number; display: string; min: number; max: number; step: number; onChange: (next: number) => void }) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="shrink-0 font-bold tabular-nums">{display}</span></span>
    <input className="range range-primary range-sm" type="range" min={min} max={max} step={step} value={value} aria-valuetext={display} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-base-100 p-3"><dt className="text-xs">{label}</dt><dd className="mt-1 text-lg font-bold tabular-nums">{value}</dd></div>;
}

const peopleTicks = [0, 250, 500, 750, 1000];
const toLine = (path: OutbreakDay[], group: keyof OutbreakDay, lastDay: number): Point[] =>
  path.slice(0, lastDay + 1).map((day, index) => [index, day[group] * TOWN_SIZE]);

const SHORT_VIEW = 120;
const LONG_VIEW = 360;

function OutbreakPanel() {
  const [spreadPerDay, setSpreadPerDay] = useState(0.3);
  const [infectiousDays, setInfectiousDays] = useState(10);
  const [chosenDay, setChosenDay] = useState(20);

  const path = useMemo(() => simulateOutbreak({ spreadPerDay, infectiousDays, days: LONG_VIEW }), [spreadPerDay, infectiousDays]);
  const r0 = basicReproduction(spreadPerDay, infectiousDays);
  const grows = r0 > 1;
  const peakDay = findPeakDay(path);
  const peakIsInView = peakDay < LONG_VIEW;
  const lastDay = peakDay < SHORT_VIEW && path[SHORT_VIEW].infectious * TOWN_SIZE < 2 ? SHORT_VIEW : LONG_VIEW;
  const day = Math.min(chosenDay, lastDay);
  const today = path[day];
  const reproductionNow = r0 * today.susceptible;
  const susceptible = toPeople(today.susceptible);
  const infectious = toPeople(today.infectious);

  const explain = () => {
    if (!grows) return 'Each case infects one other person at most, even at the start. The outbreak fades without a wave.';
    if (day < peakDay || !peakIsInView) return 'Each case infects more than one other person, so the number of infectious people is rising.';
    if (day === peakDay && peakIsInView) return 'This is the peak. Each case infects about one other person, so new infections and recoveries balance.';
    return 'Many of the people a case meets are already immune. Each case infects fewer than one other person, so the wave is shrinking.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <EpidemicChart
        id="epidemic-outbreak"
        title={`An outbreak in a town of ${TOWN_SIZE.toLocaleString('en-US')} people over ${lastDay} days`}
        description={`On day ${day}, ${susceptible} people are susceptible, ${infectious} are infectious, and ${TOWN_SIZE - susceptible - infectious} have recovered. ${!grows ? 'The outbreak does not grow.' : peakIsInView ? `The peak is on day ${peakDay} with ${formatPeople(path[peakDay].infectious)} infectious people.` : 'Cases are still rising at the end of the chart.'}`}
        xLabel="day"
        xTicks={[0, 1, 2, 3, 4].map((part) => part * lastDay / 4)}
        yTicks={peopleTicks}
        guide={{ x: day, label: `day ${day}` }}
        lines={[
          { points: toLine(path, 'susceptible', lastDay), className: 'stroke-secondary', dash: '7 4' },
          { points: toLine(path, 'recovered', lastDay), className: 'stroke-accent', dash: '2 3' },
          { points: toLine(path, 'infectious', lastDay), className: 'stroke-primary' },
        ]}
        markers={[{ point: [day, today.infectious * TOWN_SIZE], className: 'fill-primary' }]}
      />
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-secondary" aria-hidden="true" />susceptible</span>
        <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-primary" aria-hidden="true" />infectious</span>
        <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dotted border-accent" aria-hidden="true" />recovered</span>
      </div>
      <Slider label="Look at day" value={day} display={String(day)} min={0} max={lastDay} step={1} onChange={setChosenDay} />
      <Slider label="People each case infects per day at the start" value={spreadPerDay} display={formatNumber(spreadPerDay)} min={0.05} max={0.6} step={0.05} onChange={setSpreadPerDay} />
      <Slider label="Days a case stays infectious" value={infectiousDays} display={String(infectiousDays)} min={2} max={14} step={1} onChange={setInfectiousDays} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="rounded-2xl bg-base-100 px-4 py-3 text-center text-sm">R₀ = {formatNumber(spreadPerDay)} × {infectiousDays} = <strong>{formatNumber(r0)}</strong></div>
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">On day {day}, each case infects</div>
        <div className="mt-1 text-4xl font-black tabular-nums">{reproductionNow.toFixed(2)}</div>
        <p className="mt-2 min-h-16 text-sm leading-5">{explain()}</p>
      </div>
      <dl className="grid grid-cols-3 gap-2 text-center text-sm">
        <Stat label="Susceptible" value={String(susceptible)} />
        <Stat label="Infectious" value={String(infectious)} />
        <Stat label="Recovered" value={String(TOWN_SIZE - susceptible - infectious)} />
      </dl>
      <dl className="grid grid-cols-2 gap-2 text-center text-sm">
        <Stat label="Peak" value={!grows ? 'no wave' : peakIsInView ? `day ${peakDay}` : `after day ${LONG_VIEW}`} />
        <Stat label={`Infected by day ${LONG_VIEW}`} value={formatPeople(1 - path[LONG_VIEW].susceptible)} />
      </dl>
      <p className="text-xs leading-5 text-base-content/60">The number each case infects is R₀ multiplied by the share of people who are still susceptible. The chart shows {SHORT_VIEW} days, or {LONG_VIEW} days for a slow outbreak.</p>
    </div>
  </div>;
}

const diseaseOptions: { id: number; label: string }[] = [
  { id: 1.5, label: 'R₀ = 1.5' },
  { id: 3, label: 'R₀ = 3' },
  { id: 6, label: 'R₀ = 6' },
];

const vaccineOptions: { id: number; label: string }[] = [
  { id: 1, label: 'Protects 100%' },
  { id: 0.8, label: 'Protects 80%' },
];

const MAX_COVERAGE = 95;

function VaccinePanel() {
  const [r0, setR0] = useState(3);
  const [protection, setProtection] = useState(1);
  const [coverage, setCoverage] = useState(30);

  const immune = coverage / 100 * protection;
  const startReproduction = r0 * (1 - immune);
  const infected = finalInfectedShare(r0, immune);
  const neededCoverage = herdThreshold(r0) / protection * 100;
  const isReachable = neededCoverage <= 100;
  const line = useMemo(() => Array.from({ length: MAX_COVERAGE + 1 }, (_, percent): Point =>
    [percent, finalInfectedShare(r0, percent / 100 * protection) * TOWN_SIZE]), [r0, protection]);

  const explain = () => {
    if (startReproduction < 1) return 'You are past the threshold. The first case infects fewer than one other person on average, so no wave starts.';
    if (!isReachable) return 'With this vaccine, even vaccinating everyone would not reach the threshold. More vaccination still means fewer infections.';
    return coverage === 0
      ? 'Nobody is immune, so the disease spreads freely.'
      : 'You are below the threshold, so a wave still starts. It is smaller than it would be with no vaccination.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <EpidemicChart
        id="epidemic-vaccine"
        title={`People infected for each level of vaccination when R₀ is ${r0}`}
        description={`With ${coverage}% vaccinated, ${formatPeople(infected)} of ${TOWN_SIZE.toLocaleString('en-US')} people are infected. ${isReachable ? `The threshold is at ${Math.round(neededCoverage)}% vaccinated.` : 'The threshold cannot be reached with this vaccine.'}`}
        xLabel="vaccinated before the outbreak"
        xTicks={[0, 25, 50, 75, 100]}
        xUnit="%"
        yTicks={peopleTicks}
        guide={isReachable ? { x: neededCoverage, label: `threshold ${Math.round(neededCoverage)}%` } : undefined}
        lines={[{ points: line, className: 'stroke-primary' }]}
        markers={[{ point: [coverage, infected * TOWN_SIZE], className: 'fill-primary' }]}
      />
      <p className="text-xs leading-5 text-base-content/60">The line shows how many of {TOWN_SIZE.toLocaleString('en-US')} people are infected by the end of the outbreak.</p>
      <Slider label="Vaccinated before the outbreak" value={coverage} display={`${coverage}%`} min={0} max={MAX_COVERAGE} step={5} onChange={setCoverage} />
      <Choices label="Disease" options={diseaseOptions} value={r0} onChange={setR0} />
      <Choices label="Vaccine" options={vaccineOptions} value={protection} onChange={setProtection} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">People infected</div>
        <div className="mt-1 text-4xl font-black tabular-nums">{formatPeople(infected)}</div>
        <p className="mt-2 min-h-16 text-sm leading-5">{explain()}</p>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-center text-sm">
        <Stat label="Immune at the start" value={`${Math.round(immune * 100)}%`} />
        <Stat label="First case infects" value={startReproduction.toFixed(2)} />
      </dl>
      <div className="rounded-2xl bg-base-100 p-4 text-center text-sm">
        <div>Chance of infection for a person who is <strong>not</strong> immune</div>
        <div className="mt-1 text-2xl font-black tabular-nums">{Math.round(infectionChance(r0, immune) * 100)}%</div>
      </div>
      <p className="text-xs leading-5 text-base-content/60">“Protects 80%” means that 80 of every 100 vaccinated people become fully immune and the other 20 get no protection. One person brings in the disease.</p>
    </div>
  </div>;
}

const YEAR = 365;
const SPREAD = 0.3;
const INFECTIOUS_DAYS = 10;
const lengthOptions: { id: number; label: string }[] = [
  { id: 30, label: '30 days' },
  { id: 60, label: '60 days' },
  { id: 120, label: '120 days' },
];
const noAction = simulateOutbreak({ spreadPerDay: SPREAD, infectiousDays: INFECTIOUS_DAYS, days: YEAR });
const noActionPeak = findPeakDay(noAction);

function ContactPanel() {
  const [startDay, setStartDay] = useState(20);
  const [cutPercent, setCutPercent] = useState(80);
  const [length, setLength] = useState(30);

  const path = useMemo(() => simulateOutbreak({ spreadPerDay: SPREAD, infectiousDays: INFECTIOUS_DAYS, days: YEAR, contactCut: { startDay, length, cut: cutPercent / 100 } }), [startDay, cutPercent, length]);
  const peakDay = findPeakDay(path);
  const endDay = startDay + length;
  const r0 = basicReproduction(SPREAD, INFECTIOUS_DAYS);
  const reproductionAfter = r0 * path[endDay].susceptible;

  const explain = () => {
    const after = `On day ${endDay}, contacts return to normal and ${formatPeople(path[endDay].susceptible)} people are still susceptible. Each case then infects ${reproductionAfter.toFixed(2)} others, so`;
    if (reproductionAfter > 1) return `${after} cases rise.`;
    return `${after} cases keep falling.${startDay >= noActionPeak ? ' But you started after the peak, so the peak is no lower.' : ''}`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <EpidemicChart
        id="epidemic-contacts"
        title="Infectious people over one year, with and without fewer contacts"
        description={`Contacts are cut by ${cutPercent}% from day ${startDay} to day ${endDay}. The highest number infectious at once is ${formatPeople(path[peakDay].infectious)} on day ${peakDay}, compared with ${formatPeople(noAction[noActionPeak].infectious)} with no action.`}
        xLabel="day"
        xTicks={[0, 90, 180, 270, 360]}
        yTicks={[0, 100, 200, 300, 400]}
        band={{ from: startDay, to: endDay, label: 'fewer contacts' }}
        lines={[
          { points: toLine(noAction, 'infectious', LONG_VIEW), className: 'stroke-base-content/60', dash: '6 4' },
          { points: toLine(path, 'infectious', LONG_VIEW), className: 'stroke-primary' },
        ]}
        markers={[{ point: [peakDay, path[peakDay].infectious * TOWN_SIZE], className: 'fill-primary' }]}
      />
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-primary" aria-hidden="true" />infectious with your plan</span>
        <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-base-content/60" aria-hidden="true" />infectious with no action</span>
      </div>
      <Slider label="Contacts removed" value={cutPercent} display={`${cutPercent}%`} min={10} max={90} step={10} onChange={setCutPercent} />
      <Slider label="First day" value={startDay} display={String(startDay)} min={10} max={60} step={5} onChange={setStartDay} />
      <Choices label="How long" options={lengthOptions} value={length} onChange={setLength} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Most infectious at once</div>
        <div className="mt-1 text-4xl font-black tabular-nums">{formatPeople(path[peakDay].infectious)}</div>
        <p className="mt-2 min-h-20 text-sm leading-5">{explain()}</p>
      </div>
      <table className="w-full rounded-2xl bg-base-100 text-sm">
        <caption className="mb-2 text-left text-sm font-bold">Your plan against no action</caption>
        <thead>
          <tr className="border-b border-base-300 text-xs">
            <th scope="col" className="px-3 py-2 text-left font-semibold">Result</th>
            <th scope="col" className="px-2 py-2 text-right font-semibold">Your plan</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">No action</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          <tr>
            <th scope="row" className="px-3 py-1.5 text-left font-normal">Most infectious at once</th>
            <td className="px-2 py-1.5 text-right">{formatPeople(path[peakDay].infectious)}</td>
            <td className="px-3 py-1.5 text-right">{formatPeople(noAction[noActionPeak].infectious)}</td>
          </tr>
          <tr>
            <th scope="row" className="px-3 py-1.5 text-left font-normal">Day of the peak</th>
            <td className="px-2 py-1.5 text-right">{peakDay}</td>
            <td className="px-3 py-1.5 text-right">{noActionPeak}</td>
          </tr>
          <tr>
            <th scope="row" className="px-3 py-1.5 text-left font-normal">Infected within a year</th>
            <td className="px-2 py-1.5 text-right">{formatPeople(1 - path[YEAR].susceptible)}</td>
            <td className="px-3 py-1.5 text-right">{formatPeople(1 - noAction[YEAR].susceptible)}</td>
          </tr>
        </tbody>
      </table>
      <p className="text-xs leading-5 text-base-content/60">Here R₀ is {r0}: each case infects {SPREAD} people per day at the start and stays infectious for {INFECTIOUS_DAYS} days. Nobody is vaccinated.</p>
    </div>
  </div>;
}

type View = 'outbreak' | 'vaccine' | 'contacts';

const tabs: { id: View; label: string }[] = [
  { id: 'outbreak', label: 'Run an outbreak' },
  { id: 'vaccine', label: 'Protect people first' },
  { id: 'contacts', label: 'Cut contacts' },
];

export default function EpidemicSirLab() {
  const [view, setView] = useState<View>('outbreak');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'outbreak' && <OutbreakPanel />}
    {view === 'vaccine' && <VaccinePanel />}
    {view === 'contacts' && <ContactPanel />}
    <p className="text-xs leading-5 text-base-content/60">This is a teaching model, not a forecast. Everyone mixes evenly, recovered people stay immune, the infectious period is an average, and chance plays no part. The town has {TOWN_SIZE.toLocaleString('en-US')} people and one first case.</p>
  </div>;
}
