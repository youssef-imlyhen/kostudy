import { useMemo, useState } from 'react';
import {
  averageInside,
  averageStay,
  averageWait,
  countInside,
  countOverTime,
  longRunWait,
  runLine,
  serveInOrder,
  simulateArrivals,
  type CountStep,
  type Variation,
} from '../../utils/queueing';

function Choices<T extends string | number>({ label, options, value, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  value: T | null;
  onChange: (next: T) => void;
}) {
  return <div>
    <div className="mb-2 text-sm">{label}</div>
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => <button key={option.id} type="button" className={`btn h-auto min-h-11 flex-1 px-3 py-2 text-xs normal-case ${option.id === value ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={option.id === value} onClick={() => onChange(option.id)}>{option.label}</button>)}
    </div>
  </div>;
}

function Slider({ label, valueLabel, value, min, max, step, disabled, onChange }: {
  label: string;
  valueLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  onChange: (next: number) => void;
}) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="shrink-0 font-bold tabular-nums">{valueLabel}</span></span>
    <input className="range range-primary range-sm" type="range" min={min} max={max} step={step} value={value} disabled={disabled} aria-valuetext={valueLabel} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}

function Result({ label, value, children }: { label: string; value: string; children: string }) {
  return <div className="text-center" role="status" aria-live="polite">
    <div className="text-xs font-bold uppercase tracking-wider text-primary">{label}</div>
    <div className="mt-1 text-2xl font-black sm:text-3xl">{value}</div>
    <p className="mt-2 min-h-16 text-sm leading-5">{children}</p>
  </div>;
}

function Facts({ caption, rows }: { caption: string; rows: { label: string; value: string }[] }) {
  return <table className="w-full rounded-2xl bg-base-100 text-sm">
    <caption className="mb-2 text-left text-sm font-bold">{caption}</caption>
    <thead className="sr-only"><tr><th scope="col">Measure</th><th scope="col">Value</th></tr></thead>
    <tbody>
      {rows.map((row) => <tr key={row.label}>
        <th scope="row" className="px-4 py-2 text-left font-normal">{row.label}</th>
        <td className="px-4 py-2 text-right font-bold tabular-nums">{row.value}</td>
      </tr>)}
    </tbody>
  </table>;
}

const minutes = (value: number) => `${value.toFixed(1)} min`;
const people = (count: number) => `${count} ${count === 1 ? 'person' : 'people'}`;

// Outline of a step chart, closed along the base line so that it can be filled.
const stepArea = (steps: CountStep[], end: number, x: (time: number) => number, y: (count: number) => number): string => {
  const outline = steps.map((step, index) => `V${y(step.inside).toFixed(1)}H${x(steps[index + 1]?.time ?? end).toFixed(1)}`).join('');
  return `M${x(0).toFixed(1)},${y(0).toFixed(1)}${outline}V${y(0).toFixed(1)}Z`;
};

type Pattern = 'even' | 'groups' | 'together';

const patterns: { id: Pattern; label: string }[] = [
  { id: 'even', label: 'One every 4 min' },
  { id: 'groups', label: 'Two groups' },
  { id: 'together', label: 'All at once' },
];
const arrivalTimes: Record<Pattern, number[]> = {
  even: [0, 4, 8, 12, 16, 20, 24, 28],
  groups: [0, 1, 2, 3, 16, 17, 18, 19],
  together: [0, 0, 0, 0, 0, 0, 0, 0],
};

const VISITORS = 8;
const COUNT_END = 40;
const COUNT_BASE = 226;
const countX = (time: number) => 30 + time / COUNT_END * 296;
const countY = (count: number) => COUNT_BASE - count * 8.5;

function CountPanel() {
  const [pattern, setPattern] = useState<Pattern>('even');
  const [serviceTime, setServiceTime] = useState(4);
  const [moment, setMoment] = useState(17);

  const visits = serveInOrder(arrivalTimes[pattern], Array<number>(VISITORS).fill(serviceTime));
  const end = visits[VISITORS - 1].finish;
  const steps = countOverTime(visits, end);
  const time = Math.min(moment, end);
  const inside = countInside(visits, time);
  const rate = VISITORS / end;
  const stay = averageStay(visits);
  const count = averageInside(steps, end);

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 260" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="queue-count-title queue-count-description">
        <title id="queue-count-title">Eight visits and the number of people inside</title>
        <desc id="queue-count-description">{`The last person leaves at minute ${end}. At minute ${time}, ${people(inside)} inside. The most people inside at once is ${Math.max(...steps.map((step) => step.inside))}.`}</desc>
        <text x="10" y="16" fontSize="11" className="fill-base-content/70">One row for each person</text>
        {visits.map((visit, index) => {
          const y = 24 + index * 14;
          return <g key={index}>
            <text x="22" y={y + 9} fontSize="10" textAnchor="end" className="fill-base-content">{index + 1}</text>
            {visit.start > visit.arrival && <rect x={countX(visit.arrival)} y={y + 0.5} width={countX(visit.start) - countX(visit.arrival)} height="9" strokeWidth="1" strokeDasharray="3 2" className="fill-secondary stroke-secondary" fillOpacity="0.2" />}
            <rect x={countX(visit.start)} y={y} width={countX(visit.finish) - countX(visit.start)} height="10" className="fill-primary" />
          </g>;
        })}
        <text x="10" y="146" fontSize="11" className="fill-base-content/70">Number of people inside</text>
        <path d={stepArea(steps, end, countX, countY)} strokeWidth="1.5" className="fill-accent stroke-accent" fillOpacity="0.35" />
        <line x1={countX(0)} x2={countX(end)} y1={countY(count)} y2={countY(count)} strokeWidth="1.5" strokeDasharray="5 4" className="stroke-base-content" />
        <line x1={countX(0)} x2={countX(COUNT_END)} y1={COUNT_BASE} y2={COUNT_BASE} strokeWidth="1" className="stroke-base-content/50" />
        {[0, 4, 8].map((tick) => <text key={tick} x="24" y={countY(tick) + 4} fontSize="10" textAnchor="end" className="fill-base-content">{tick}</text>)}
        {[0, 10, 20, 30, 40].map((tick) => <text key={tick} x={countX(tick)} y="240" fontSize="10" textAnchor="middle" className="fill-base-content">{tick}</text>)}
        <text x="178" y="254" fontSize="11" textAnchor="middle" className="fill-base-content">Minutes</text>
        <line x1={countX(time)} x2={countX(time)} y1="22" y2={COUNT_BASE} strokeWidth="1.5" className="stroke-error" />
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Dashed bars: waiting. Solid bars: being served. Dashed line: the average number inside. The vertical line marks one moment. It crosses one bar for each person inside.</p>
      <Slider label="Look at one moment" valueLabel={`Minute ${time}: ${people(inside)}`} value={time} min={0} max={end} step={1} onChange={setMoment} />
      <Slider label="Time to serve one person" valueLabel={`${serviceTime} min`} value={serviceTime} min={2} max={5} step={1} onChange={setServiceTime} />
      <Choices label="How do the 8 people arrive?" options={patterns} value={pattern} onChange={setPattern} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Rate × time" value={`${(rate * stay).toFixed(2)} people`}>
        {`${VISITORS} people in ${end} minutes is ${rate.toFixed(3)} per minute. Each stays ${stay.toFixed(1)} minutes on average. Multiply the two.`}
      </Result>
      <Facts caption="Measured from the chart" rows={[
        { label: 'Average number inside', value: count.toFixed(2) },
        { label: 'Average time inside', value: minutes(stay) },
        { label: 'Part of it spent waiting', value: minutes(averageWait(visits)) },
        { label: 'Last person leaves', value: `Minute ${end}` },
      ]} />
      <p className="text-sm leading-5">Why do they match? Add up all the bars: {(stay * VISITORS).toFixed(0)} person-minutes. The colored area below has the same size, because it counts the same minutes in another direction.</p>
      <p className="text-xs leading-5 text-base-content/60">The place starts empty and ends empty. Everyone is served in order of arrival.</p>
    </div>
  </div>;
}

const SERVICE_MINUTES = 4;
const DAY_MINUTES = 480;
const FIRST_LOAD = 50;
const LAST_LOAD = 95;
const WAIT_TOP = 80;
const CURVE_BASE = 150;
const curveX = (load: number) => 38 + (load - FIRST_LOAD) / (LAST_LOAD - FIRST_LOAD) * 284;
const curveY = (wait: number) => CURVE_BASE - wait / WAIT_TOP * 124;
const dayX = (time: number) => 38 + time / DAY_MINUTES * 284;

const variations: { id: Variation; label: string }[] = [
  { id: 'none', label: 'Nothing varies' },
  { id: 'arrivals', label: 'Random arrivals' },
  { id: 'both', label: 'Random arrivals and service' },
];
const waitGuesses = [18, 24, 36].map((id) => ({ id, label: `${id} min` }));
const comparedLoads = [50, 80, 90, 95];

const curvePoints = (variation: Variation, lastLoad: number): string =>
  Array.from({ length: lastLoad - FIRST_LOAD + 1 }, (_, index) => FIRST_LOAD + index)
    .map((load) => `${curveX(load).toFixed(1)},${curveY(longRunWait(SERVICE_MINUTES, load / 100, variation)).toFixed(1)}`)
    .join(' ');

function LoadPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [load, setLoad] = useState(80);
  const [variation, setVariation] = useState<Variation>('both');
  const [day, setDay] = useState(1);

  const hasGuessed = guess !== null;
  const wait = longRunWait(SERVICE_MINUTES, load / 100, variation);
  const visits = useMemo(() => simulateArrivals(SERVICE_MINUTES, load / 100, variation, day, DAY_MINUTES), [load, variation, day]);
  const steps = useMemo(() => countOverTime(visits, DAY_MINUTES), [visits]);
  const mostInside = Math.max(...steps.map((step) => step.inside));
  const dayTop = Math.max(10, Math.ceil(mostInside / 10) * 10);
  const dayY = (count: number) => 102 - count / dayTop * 78;

  const answer = (next: number) => {
    setGuess(next);
    setLoad(90);
  };

  const explain = () => {
    if (!hasGuessed) return 'At 50% busy, the average wait is 4 minutes. At 80%, it is 16. Now predict the wait at 90%.';
    if (variation === 'none') return 'Each person arrives just when the server is free, so nobody waits. Real lines are rarely this regular.';
    return `The server is free ${100 - load}% of the time. That is all the spare time there is to clear a line after a busy moment.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 184" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="queue-load-title queue-load-description">
        <title id="queue-load-title">Average wait at different loads</title>
        <desc id="queue-load-description">{`At ${load}% busy, the average wait is ${wait.toFixed(1)} minutes.${hasGuessed ? '' : ' The curve above 80% is hidden until you predict.'}`}</desc>
        <text x="10" y="15" fontSize="11" className="fill-base-content/70">Average wait in line (minutes)</text>
        {[0, 20, 40, 60, 80].map((tick) => <g key={tick}>
          <line x1={curveX(FIRST_LOAD)} x2={curveX(LAST_LOAD)} y1={curveY(tick)} y2={curveY(tick)} strokeWidth="1" className="stroke-base-content/15" />
          <text x="32" y={curveY(tick) + 4} fontSize="10" textAnchor="end" className="fill-base-content">{tick}</text>
        </g>)}
        {[50, 60, 70, 80, 90].map((tick) => <text key={tick} x={curveX(tick)} y="164" fontSize="10" textAnchor="middle" className="fill-base-content">{tick}%</text>)}
        <text x="180" y="179" fontSize="11" textAnchor="middle" className="fill-base-content">How busy the server is</text>
        <polyline points={curvePoints(variation, hasGuessed ? LAST_LOAD : 80)} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-primary" />
        {!hasGuessed && <text x={curveX(90)} y={curveY(40)} fontSize="22" fontWeight="700" textAnchor="middle" className="fill-secondary">?</text>}
        <circle cx={curveX(load)} cy={curveY(wait)} r="5.5" className="fill-secondary" />
      </svg>
      <Slider label="How busy is the server?" valueLabel={`${load}%`} value={load} min={FIRST_LOAD} max={LAST_LOAD} step={5} disabled={!hasGuessed} onChange={setLoad} />
      {hasGuessed && <>
        <Choices label="What varies?" options={variations} value={variation} onChange={setVariation} />
        <svg viewBox="0 0 340 134" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="queue-day-title queue-day-description">
          <title id="queue-day-title">People inside during one simulated day</title>
          <desc id="queue-day-description">{`Day ${day}: ${visits.length} people arrive, and up to ${mostInside} are inside at the same time.`}</desc>
          <text x="10" y="15" fontSize="11" className="fill-base-content/70">{`Day ${day}: number of people inside`}</text>
          <path d={stepArea(steps, DAY_MINUTES, dayX, dayY)} strokeWidth="1" className="fill-accent stroke-accent" fillOpacity="0.5" />
          <line x1={dayX(0)} x2={dayX(DAY_MINUTES)} y1={dayY(0)} y2={dayY(0)} strokeWidth="1" className="stroke-base-content/50" />
          {[0, dayTop].map((tick) => <text key={tick} x="32" y={dayY(tick) + 4} fontSize="10" textAnchor="end" className="fill-base-content">{tick}</text>)}
          {[0, 2, 4, 6, 8].map((hour) => <text key={hour} x={dayX(hour * 60)} y="116" fontSize="10" textAnchor="middle" className="fill-base-content">{hour}</text>)}
          <text x="180" y="130" fontSize="11" textAnchor="middle" className="fill-base-content">Hours after opening</text>
        </svg>
        <button type="button" className="btn btn-primary h-auto min-h-11 w-full px-3 py-2 text-sm normal-case" onClick={() => setDay(day + 1)}>Simulate another day</button>
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={`Average wait at ${load}% busy`} value={minutes(wait)}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: what is the average wait at 90%?" options={waitGuesses} value={guess} onChange={answer} />}
      {hasGuessed && <>
        <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 36 ? 'Right: 36 minutes.' : `You chose ${guess} minutes. It is 36.`}</strong> From 80% to 90%, the free time falls by half, from 20% to 10%. The wait more than doubles, from 16 to 36 minutes.</p>
        <Facts caption="Average wait with these settings" rows={comparedLoads.map((item) => ({ label: `${item}% busy`, value: minutes(longRunWait(SERVICE_MINUTES, item / 100, variation)) }))} />
        <Facts caption={`Simulated day ${day}`} rows={[
          { label: 'People who arrive', value: `${visits.length}` },
          { label: 'Average wait', value: minutes(averageWait(visits)) },
          { label: 'Most people inside', value: `${mostInside}` },
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">One server, {SERVICE_MINUTES} minutes per person on average. The curve shows the average over a very long time. A single day starts with an empty line and can be far from this average.</p>
    </div>
  </div>;
}

const stations = [
  { name: 'Order', capacity: 60 },
  { name: 'Grill', capacity: 40 },
  { name: 'Pack', capacity: 50 },
];
const baseCapacities = stations.map((station) => station.capacity);
const HELPER_RATE = 20;
const MAX_HELPERS = 2;
const SQUARES_PER_ROW = 8;
const joinNames = (names: string[]) => names.join(' and ');

function LinePanel() {
  const [demand, setDemand] = useState(70);
  const [helpers, setHelpers] = useState([0, 0, 0]);

  const capacities = baseCapacities.map((capacity, index) => capacity + HELPER_RATE * helpers[index]);
  const line = runLine(demand, capacities, 1);
  const output = line[line.length - 1].passing;
  const baseOutput = Math.min(demand, ...baseCapacities);
  const slowest = Math.min(...capacities);
  const slowestNames = stations.filter((_, index) => capacities[index] === slowest).map((station) => station.name);
  const isLimited = demand > slowest;
  const helpersLeft = MAX_HELPERS - helpers.reduce((sum, count) => sum + count, 0);
  const waiting = line.reduce((sum, station) => sum + station.waiting, 0);

  const moveHelper = (index: number, change: number) =>
    setHelpers(helpers.map((count, position) => (position === index ? count + change : count)));

  const explain = () => {
    if (!isLimited) return 'Every station can keep up with the orders, so more workers would not raise the output.';
    const limit = `${joinNames(slowestNames)} can handle only ${slowest} per hour${slowestNames.length > 1 ? ' each' : ''}, so no more than that can come out.`;
    if (helpersLeft === MAX_HELPERS) return `${limit} Where would you put a helper?`;
    if (output === baseOutput) return `${limit} The help did not raise the output.`;
    return `${limit} The help raised the output from ${baseOutput} to ${output}.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 206" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="queue-line-title queue-line-description">
        <title id="queue-line-title">A burger kitchen after one hour</title>
        <desc id="queue-line-description">{`${stations.map((station, index) => `${station.name}: capacity ${capacities[index]} per hour, ${line[index].waiting} waiting`).join('. ')}. ${output} burgers finished.`}</desc>
        <text x="10" y="16" fontSize="11" className="fill-base-content/70">Orders waiting at each station after one hour</text>
        {stations.map((station, index) => {
          const x = 10 + index * 112;
          const flow = line[index];
          const isSlowest = isLimited && flow.capacity === slowest;
          return <g key={station.name}>
            <text x={x + 48} y="36" fontSize="12" fontWeight="700" textAnchor="middle" className="fill-base-content">{flow.waiting === 0 ? 'None' : flow.waiting}</text>
            {Array.from({ length: flow.waiting }, (_, square) => <rect
              key={square}
              x={x + 5 + (square % SQUARES_PER_ROW) * 11}
              y={104 - Math.floor(square / SQUARES_PER_ROW) * 10}
              width="8"
              height="8"
              rx="1.5"
              className="fill-secondary"
            />)}
            <rect x={x} y="118" width="96" height="46" rx="8" strokeWidth={isSlowest ? 3 : 1} className={isSlowest ? 'fill-error/10 stroke-error' : 'fill-base-200 stroke-base-content/40'} />
            <text x={x + 48} y="137" fontSize="13" fontWeight="700" textAnchor="middle" className="fill-base-content">{station.name}</text>
            <text x={x + 48} y="154" fontSize="11" textAnchor="middle" className="fill-base-content">up to {flow.capacity}/h</text>
            {index < stations.length - 1 && <path d={`M${x + 99},141h7m-4,-4l4,4l-4,4`} fill="none" strokeWidth="1.5" className="stroke-base-content" />}
            <text x={x + 48} y="180" fontSize="11" textAnchor="middle" className="fill-base-content">{Math.round(flow.passing / flow.capacity * 100)}% busy</text>
            <text x={x + 48} y="196" fontSize="11" fontWeight="700" textAnchor="middle" className="fill-error">{isSlowest ? 'Bottleneck' : ''}</text>
          </g>;
        })}
      </svg>
      <Slider label="New orders" valueLabel={`${demand} per hour`} value={demand} min={30} max={90} step={10} onChange={setDemand} />
      <div className="space-y-2">
        <div className="text-sm">You have {MAX_HELPERS} helpers. Each adds {HELPER_RATE} per hour. Left: {helpersLeft}</div>
        {stations.map((station, index) => <div key={station.name} className="flex items-center justify-between gap-3 rounded-2xl bg-base-100 px-4 py-2" role="group" aria-label={`Helpers at ${station.name}`}>
          <span className="text-sm font-semibold">{station.name}</span>
          <span className="flex items-center gap-3">
            <button type="button" className="btn btn-outline h-11 min-h-11 w-11 p-0 text-lg" aria-label={`Remove a helper from ${station.name}`} disabled={helpers[index] === 0} onClick={() => moveHelper(index, -1)}>−</button>
            <span className="w-4 text-center font-bold tabular-nums">{helpers[index]}</span>
            <button type="button" className="btn btn-outline h-11 min-h-11 w-11 p-0 text-lg" aria-label={`Add a helper to ${station.name}`} disabled={helpersLeft === 0} onClick={() => moveHelper(index, 1)}>+</button>
          </span>
        </div>)}
      </div>
      <button type="button" className="btn btn-ghost btn-sm min-h-11" onClick={() => { setDemand(70); setHelpers([0, 0, 0]); }}>Reset the kitchen</button>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Burgers finished per hour" value={`${output}`}>{explain()}</Result>
      <Facts caption="The whole kitchen" rows={[
        { label: 'New orders per hour', value: `${demand}` },
        { label: 'What limits the output', value: isLimited ? joinNames(slowestNames) : 'The number of orders' },
        { label: 'Orders waiting after one hour', value: `${waiting}` },
      ]} />
      <p className="text-xs leading-5 text-base-content/60">All stations work at a steady speed, every pile starts empty, and there is always room for more waiting orders. The few minutes that the first burger needs are ignored.</p>
    </div>
  </div>;
}

type View = 'count' | 'load' | 'line';

const tabs: { id: View; label: string }[] = [
  { id: 'count', label: 'Count the line' },
  { id: 'load', label: 'Busy server' },
  { id: 'line', label: 'Find the bottleneck' },
];

export default function QueueFlowLab() {
  const [view, setView] = useState<View>('count');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'count' && <CountPanel />}
    {view === 'load' && <LoadPanel />}
    {view === 'line' && <LinePanel />}
  </div>;
}
