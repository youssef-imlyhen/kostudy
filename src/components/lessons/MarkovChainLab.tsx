import { useState } from 'react';
import { balancedFirstShare, sharesOverTime, twoStateMatrix, type TransitionMatrix } from '../../utils/markov';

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

function Facts({ caption, columns, rows }: { caption: string; columns: string[]; rows: string[][] }) {
  return <table className="w-full rounded-2xl bg-base-100 text-sm">
    <caption className="mb-2 text-left text-sm font-bold">{caption}</caption>
    <thead>
      <tr>{columns.map((column, index) => <th key={column} scope="col" className={`px-2 pt-2 text-xs font-semibold text-base-content/70 ${index === 0 ? 'text-left' : 'text-right'}`}>{column}</th>)}</tr>
    </thead>
    <tbody>
      {rows.map(([name, ...cells]) => <tr key={name}>
        <th scope="row" className="px-2 py-2 text-left font-normal">{name}</th>
        {cells.map((cell, index) => <td key={columns[index + 1]} className="px-2 py-2 text-right font-bold tabular-nums">{cell}</td>)}
      </tr>)}
    </tbody>
  </table>;
}

const whole = (share: number) => `${Math.round(share * 100)}%`;
const exact = (share: number) => `${(share * 100).toFixed(1)}%`;

interface Series {
  name: string;
  values: number[];
  isDashed?: boolean;
  isMuted?: boolean;
}

const CHART_BASE = 134;
const chartY = (share: number) => CHART_BASE - share * 106;

function ShareChart({ id, title, description, axis, unit, series, marker, target }: {
  id: string;
  title: string;
  description: string;
  axis: string;
  unit: string;
  series: Series[];
  marker?: number;
  target?: number;
}) {
  const last = series[0].values.length - 1;
  const x = (step: number) => 40 + step / last * 284;
  return <svg viewBox="0 0 340 172" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby={`${id}-title ${id}-description`}>
    <title id={`${id}-title`}>{title}</title>
    <desc id={`${id}-description`}>{description}</desc>
    <text x="10" y="15" fontSize="11" className="fill-base-content/70">{axis}</text>
    {[0, 0.5, 1].map((tick) => <g key={tick}>
      <line x1={x(0)} x2={x(last)} y1={chartY(tick)} y2={chartY(tick)} strokeWidth="1" className="stroke-base-content/15" />
      <text x="34" y={chartY(tick) + 4} fontSize="10" textAnchor="end" className="fill-base-content">{whole(tick)}</text>
    </g>)}
    {[0, last / 2, last].map((tick) => <text key={tick} x={x(tick)} y="149" fontSize="10" textAnchor="middle" className="fill-base-content">{tick}</text>)}
    <text x={x(last / 2)} y="166" fontSize="11" textAnchor="middle" className="fill-base-content">{unit}</text>
    {target !== undefined && <line x1={x(0)} x2={x(last)} y1={chartY(target)} y2={chartY(target)} strokeWidth="1.5" strokeDasharray="2 4" className="stroke-base-content" />}
    {series.map((item) => <polyline
      key={item.name}
      points={item.values.map((share, step) => `${x(step).toFixed(1)},${chartY(share).toFixed(1)}`).join(' ')}
      fill="none"
      strokeWidth={item.isMuted ? 1.5 : 2.5}
      strokeLinejoin="round"
      strokeDasharray={item.isDashed ? '6 4' : undefined}
      className={item.isMuted ? 'stroke-base-content/40' : item.isDashed ? 'stroke-secondary' : 'stroke-primary'}
    />)}
    {marker !== undefined && series.filter((item) => !item.isMuted).map((item) => <circle key={item.name} cx={x(marker)} cy={chartY(item.values[marker])} r="5" className="fill-secondary" />)}
  </svg>;
}

const weather = ['Sunny', 'Cloudy', 'Rainy'];
const weatherMatrix: TransitionMatrix = [
  [0.6, 0.3, 0.1],
  [0.3, 0.5, 0.2],
  [0.2, 0.4, 0.4],
];
const WEATHER_DAYS = 10;
const SUNNY = 0;
const RAINY = 2;
const weatherHistories = weather.map((_, start) => sharesOverTime(weather.map((_, state) => (state === start ? 1 : 0)), weatherMatrix, WEATHER_DAYS));
const weatherStarts = weather.map((label, id) => ({ id, label }));

const NODE_RADIUS = 35;
const nodeSpots = [{ x: 62, y: 54 }, { x: 278, y: 54 }, { x: 170, y: 184 }];
const moves = weather.flatMap((_, from) => weather.map((_, to) => ({ from, to }))).filter(({ from, to }) => from !== to);

// Each direction gets its own lane, so the two arrows between a pair of states do not cover each other.
const arrowBetween = (from: number, to: number) => {
  const [a, b] = [nodeSpots[from], nodeSpots[to]];
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const [dx, dy] = [(b.x - a.x) / length, (b.y - a.y) / length];
  const point = (along: number, aside: number) => ({ x: a.x + dx * along + dy * aside, y: a.y + dy * along - dx * aside });
  const tip = length - NODE_RADIUS - 2;
  return {
    start: point(NODE_RADIUS + 2, 6),
    end: point(tip - 7, 6),
    head: [point(tip, 6), point(tip - 9, 1), point(tip - 9, 11)].map((spot) => `${spot.x.toFixed(1)},${spot.y.toFixed(1)}`).join(' '),
    label: point(length / 2, 21),
  };
};

type StartGuess = 'lower' | 'same' | 'higher';

const startGuesses: { id: StartGuess; label: string }[] = [
  { id: 'lower', label: 'Well below 40%' },
  { id: 'same', label: 'About 40% again' },
  { id: 'higher', label: 'Well above 40%' },
];

function WeatherPanel() {
  const [guess, setGuess] = useState<StartGuess | null>(null);
  const [start, setStart] = useState(SUNNY);
  const [day, setDay] = useState(0);

  const hasGuessed = guess !== null;
  const history = weatherHistories[start];
  const shares = history[day];
  const before = history[Math.max(0, day - 1)];

  const answer = (next: StartGuess) => {
    setGuess(next);
    setStart(RAINY);
    setDay(WEATHER_DAYS);
  };

  const explain = () => {
    if (day === 0) return `Today is ${weather[start].toLowerCase()}, so that state has 100%. Move the day slider to look ahead.`;
    if (day === 1) return `One step only: these are the chances on the arrows that leave “${weather[start]}”.`;
    if (day < 6) return 'Each new share is a mix of all shares from the day before. The start still matters a little.';
    return 'The shares hardly change now. Sunny 40%, cloudy 40%, rainy 20%: this is the steady state.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 226" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="markov-weather-title markov-weather-description">
        <title id="markov-weather-title">Weather chain with three states</title>
        <desc id="markov-weather-description">{weather.map((name, from) => `From ${name}: ${weather.map((other, to) => `${other} ${whole(weatherMatrix[from][to])}`).join(', ')}`).join('. ')}. {`Chances on day ${day}: ${weather.map((name, state) => `${name} ${whole(shares[state])}`).join(', ')}.`}</desc>
        {moves.map(({ from, to }) => {
          const arrow = arrowBetween(from, to);
          const chance = weatherMatrix[from][to];
          return <g key={`${from}-${to}`}>
            <line x1={arrow.start.x} y1={arrow.start.y} x2={arrow.end.x} y2={arrow.end.y} strokeWidth={1 + chance * 7} className="stroke-base-content/40" />
            <polygon points={arrow.head} className="fill-base-content/60" />
            <text x={arrow.label.x} y={arrow.label.y + 4} fontSize="11" textAnchor="middle" className="fill-base-content">{whole(chance)}</text>
          </g>;
        })}
        {weather.map((name, state) => {
          const { x, y } = nodeSpots[state];
          return <g key={name}>
            <circle cx={x} cy={y} r={NODE_RADIUS} className="fill-base-100" />
            <circle cx={x} cy={y} r={NODE_RADIUS} strokeWidth="2" fillOpacity={shares[state] * 0.5} className="fill-primary stroke-primary" />
            <text x={x} y={y - 13} fontSize="11" textAnchor="middle" className="fill-base-content">{name}</text>
            <text x={x} y={y + 5} fontSize="16" fontWeight="700" textAnchor="middle" className="fill-base-content">{whole(shares[state])}</text>
            <text x={x} y={y + 20} fontSize="10" textAnchor="middle" className="fill-base-content">{`stays ${whole(weatherMatrix[state][state])}`}</text>
          </g>;
        })}
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Large numbers: the chance of each kind of weather on day {day}. Arrows: the chance of moving to another state by the next day. The arrows never change.</p>
      <Slider label="How far ahead?" valueLabel={`Day ${day}`} value={day} min={0} max={WEATHER_DAYS} step={1} onChange={setDay} />
      {hasGuessed && <Choices label="What is the weather today?" options={weatherStarts} value={start} onChange={setStart} />}
      <ShareChart
        id="markov-sun"
        title="Chance of sun over ten days"
        description={`Starting from ${weather[start]}, the chance of sun on day ${day} is ${exact(shares[SUNNY])}.${hasGuessed ? ' Lines from all three starts meet at 40%.' : ''}`}
        axis="Chance of sun"
        unit="Days from today"
        marker={day}
        series={[
          ...(hasGuessed ? weather.map((name, state) => ({ name, values: weatherHistories[state].map((item) => item[SUNNY]), isMuted: true })).filter((_, state) => state !== start) : []),
          { name: weather[start], values: history.map((item) => item[SUNNY]) },
        ]}
      />
      {hasGuessed && <p className="text-xs leading-5 text-base-content/70">Colored line: the start you chose. Gray lines: the other two starts.</p>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={`Chance of sun on day ${day}`} value={exact(shares[SUNNY])}>{explain()}</Result>
      {day > 0 && <p className="text-sm leading-5">Sun on day {day} = {exact(before[0])} × 60% + {exact(before[1])} × 30% + {exact(before[2])} × 20% = <strong>{exact(shares[SUNNY])}</strong></p>}
      {!hasGuessed && <Choices label="Predict: after a sunny day, the chance of sun 10 days later is 40%. What is it after a rainy day?" options={startGuesses} value={guess} onChange={answer} />}
      {hasGuessed && <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 'same' ? 'Right: about 40% again.' : 'It is about 40% again.'}</strong> After one day, the start matters a lot: 60% after sun, 20% after rain. After 10 days, the chain has forgotten it.</p>}
      {hasGuessed && <Facts caption={`Day ${day}, from each start`} columns={['Today', ...weather]} rows={weather.map((name, state) => [name, ...weatherHistories[state][day].map(exact)])} />}
      <p className="text-xs leading-5 text-base-content/60">The chances are made up. Shares are rounded. Real weather also depends on more than today’s weather.</p>
    </div>
  </div>;
}

const BIKES = 100;
const BIKE_DAYS = 20;
const bikeGuesses = [50, 75, 90].map((id) => ({ id, label: `${id} bikes` }));
const bikeStarts = [
  { id: 'park', label: 'All at the park' },
  { id: 'station', label: 'All at the station' },
];

function BalancePanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [leavePark, setLeavePark] = useState(10);
  const [leaveStation, setLeaveStation] = useState(30);
  const [start, setStart] = useState('park');
  const [day, setDay] = useState(0);

  const hasGuessed = guess !== null;
  const history = sharesOverTime(start === 'park' ? [1, 0] : [0, 1], twoStateMatrix(leavePark / 100, leaveStation / 100), BIKE_DAYS);
  const [park, station] = history[day].map((share) => share * BIKES);
  const toStation = park * leavePark / 100;
  const toPark = station * leaveStation / 100;
  const target = balancedFirstShare(leavePark / 100, leaveStation / 100);
  const isBalanced = Math.abs(toStation - toPark) < 0.05;

  const answer = (next: number) => {
    setGuess(next);
    setDay(BIKE_DAYS);
  };

  const explain = () => {
    if (!hasGuessed) return `Each day, ${leavePark}% of the bikes at the park go to the station, and ${leaveStation}% of the bikes at the station go to the park.`;
    if (isBalanced) return `About ${toStation.toFixed(1)} bikes go each way per day. The bikes still move, but the numbers stay the same.`;
    return toStation > toPark ? 'More bikes leave the park than arrive, so the number at the park falls.' : 'More bikes arrive at the park than leave, so the number at the park rises.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 136" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="markov-bikes-title markov-bikes-description">
        <title id="markov-bikes-title">{`Bikes at two places on day ${day}`}</title>
        <desc id="markov-bikes-description">{`Park ${park.toFixed(1)} bikes, station ${station.toFixed(1)}. Next move: ${toStation.toFixed(1)} to the station and ${toPark.toFixed(1)} to the park.`}</desc>
        {[{ name: 'Park', count: park, x: 10 }, { name: 'Station', count: station, x: 238 }].map((place) => <g key={place.name}>
          <rect x={place.x} y="10" width="92" height="116" rx="10" className="fill-base-content/5" />
          <rect x={place.x} y={126 - place.count * 1.16} width="92" height={place.count * 1.16} rx="10" fillOpacity="0.35" className="fill-primary" />
          <rect x={place.x} y="10" width="92" height="116" rx="10" fill="none" strokeWidth="1.5" className="stroke-primary" />
          <text x={place.x + 46} y="54" fontSize="12" textAnchor="middle" className="fill-base-content">{place.name}</text>
          <text x={place.x + 46} y="80" fontSize="20" fontWeight="700" textAnchor="middle" className="fill-base-content">{place.count.toFixed(1)}</text>
        </g>)}
        <text x="170" y="26" fontSize="11" textAnchor="middle" className="fill-base-content">{`${toStation.toFixed(1)} go`}</text>
        <line x1="110" x2="219" y1="44" y2="44" strokeWidth={1 + toStation * 0.3} className="stroke-secondary" />
        <polygon points="231,44 217,34 217,54" className="fill-secondary" />
        <line x1="121" x2="230" y1="92" y2="92" strokeWidth={1 + toPark * 0.3} className="stroke-secondary" />
        <polygon points="109,92 123,82 123,102" className="fill-secondary" />
        <text x="170" y="120" fontSize="11" textAnchor="middle" className="fill-base-content">{`${toPark.toFixed(1)} go`}</text>
      </svg>
      <p className="text-xs leading-5 text-base-content/70">The arrows show how many bikes move next. All numbers are averages, so they do not have to be whole.</p>
      <Slider label="Look ahead" valueLabel={`Day ${day}`} value={day} min={0} max={BIKE_DAYS} step={1} disabled={!hasGuessed} onChange={setDay} />
      <Slider label="Leave the park each day" valueLabel={`${leavePark}%`} value={leavePark} min={5} max={50} step={5} disabled={!hasGuessed} onChange={setLeavePark} />
      <Slider label="Leave the station each day" valueLabel={`${leaveStation}%`} value={leaveStation} min={5} max={50} step={5} disabled={!hasGuessed} onChange={setLeaveStation} />
      {hasGuessed && <>
        <Choices label="Where do the bikes start?" options={bikeStarts} value={start} onChange={setStart} />
        <ShareChart
          id="markov-park"
          title="Share of bikes at the park over twenty days"
          description={`On day ${day}, ${exact(park / BIKES)} of the bikes are at the park. The steady state is ${exact(target)}.`}
          axis="Share of bikes at the park"
          unit="Days"
          marker={day}
          target={target}
          series={[{ name: 'Park', values: history.map((item) => item[0]) }]}
        />
        <p className="text-xs leading-5 text-base-content/70">Dotted line: the steady state for these settings.</p>
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={`Bikes at the park, day ${day}`} value={park.toFixed(1)}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: all 100 bikes start at the park. How many are there after a long time?" options={bikeGuesses} value={guess} onChange={answer} />}
      {hasGuessed && <>
        <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 75 ? 'Right: 75 bikes.' : `You chose ${guess}. With 10% and 30%, it is 75.`}</strong> Then 10% of 75 is 7.5, and 30% of 25 is also 7.5. Equal flows keep both numbers steady.</p>
        <Facts caption="Find the balance" columns={['Measure', 'Value']} rows={[
          ['Park → station, per day', toStation.toFixed(1)],
          ['Station → park, per day', toPark.toFixed(1)],
          ['Steady state at the park', (target * BIKES).toFixed(1)],
        ]} />
        <p className="text-sm leading-5">Steady share of the park = {leaveStation} ÷ ({leavePark} + {leaveStation}) = {exact(target)}. The chance of coming in is on top.</p>
      </>}
      <p className="text-xs leading-5 text-base-content/60">Every bike follows the same chances each day, and no bikes are added or lost.</p>
    </div>
  </div>;
}

type Rule = 'swap' | 'door' | 'islands';

const ROBOT_STEPS = 30;
const EXTRA = 0.1;

const rules: { id: Rule; label: string }[] = [
  { id: 'swap', label: 'Always switch' },
  { id: 'door', label: 'One-way door' },
  { id: 'islands', label: 'Locked rooms' },
];

// Chances of leaving room A and room B, first with the plain rule and then with the extra 10% chance.
const ruleChances: Record<Rule, { plain: [number, number]; extra: [number, number]; extraLabel: string }> = {
  swap: { plain: [1, 1], extra: [1 - EXTRA, 1 - EXTRA], extraLabel: '10% chance to stay' },
  door: { plain: [0.2, 0], extra: [0.2, EXTRA], extraLabel: '10% chance to come back' },
  islands: { plain: [0, 0], extra: [EXTRA, EXTRA], extraLabel: '10% chance to cross' },
};

const ruleNotes: Record<Rule, { plain: string; extra: string }> = {
  swap: {
    plain: 'The robot is in A at every second step. Its chance of being there jumps between 0% and 100% and never settles.',
    extra: 'A small chance to stay breaks the rhythm. The jumps shrink, and both starts settle at 50%.',
  },
  door: {
    plain: 'The robot leaves A sooner or later and cannot return. Both starts settle, but A ends with nothing.',
    extra: 'Now the robot can come back. Both starts settle at one third in A.',
  },
  islands: {
    plain: 'Nothing ever moves. Each start settles at once, but at a different place. The chain never forgets.',
    extra: 'Now the rooms are connected. Both starts settle at 50%, and the start is forgotten.',
  },
};

type RobotGuess = 'half' | 'jumps' | 'zero';

const robotGuesses: { id: RobotGuess; label: string }[] = [
  { id: 'half', label: 'It settles at 50%' },
  { id: 'jumps', label: 'It never settles' },
  { id: 'zero', label: 'It ends at 0%' },
];

const extraChoices = (label: string) => [
  { id: 'plain', label: 'No, keep the rule' },
  { id: 'extra', label },
];

function BreakPanel() {
  const [guess, setGuess] = useState<RobotGuess | null>(null);
  const [rule, setRule] = useState<Rule>('swap');
  const [hasExtra, setHasExtra] = useState(false);

  const hasGuessed = guess !== null;
  const variant = hasExtra ? 'extra' : 'plain';
  const [leaveA, leaveB] = ruleChances[rule][variant];
  const matrix = twoStateMatrix(leaveA, leaveB);
  const fromA = sharesOverTime([1, 0], matrix, ROBOT_STEPS).map((item) => item[0]);
  const fromB = sharesOverTime([0, 1], matrix, ROBOT_STEPS).map((item) => item[0]);
  const settles = [fromA, fromB].every((values) => Math.abs(values[ROBOT_STEPS] - values[ROBOT_STEPS - 1]) < 0.005);
  const forgets = Math.abs(fromA[ROBOT_STEPS] - fromB[ROBOT_STEPS]) < 0.005;
  const verdict = settles ? (forgets ? 'One steady state' : 'Depends on the start') : 'Never settles';

  const chooseRule = (next: Rule) => {
    setRule(next);
    setHasExtra(false);
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 112" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="markov-rooms-title markov-rooms-description">
        <title id="markov-rooms-title">A robot that moves between two rooms</title>
        <desc id="markov-rooms-description">{`At each step, the robot moves from A to B with a chance of ${whole(leaveA)} and from B to A with a chance of ${whole(leaveB)}.`}</desc>
        {[{ name: 'A', stay: 1 - leaveA, x: 10 }, { name: 'B', stay: 1 - leaveB, x: 246 }].map((room) => <g key={room.name}>
          <rect x={room.x} y="12" width="84" height="88" rx="10" strokeWidth="1.5" className="fill-primary/10 stroke-primary" />
          <text x={room.x + 42} y="54" fontSize="22" fontWeight="700" textAnchor="middle" className="fill-base-content">{room.name}</text>
          <text x={room.x + 42} y="80" fontSize="11" textAnchor="middle" className="fill-base-content">{`stays ${whole(room.stay)}`}</text>
        </g>)}
        <text x="170" y="26" fontSize="11" textAnchor="middle" className="fill-base-content">{`A to B: ${whole(leaveA)}`}</text>
        {leaveA > 0 && <>
          <line x1="102" x2="229" y1="40" y2="40" strokeWidth={1 + leaveA * 5} className="stroke-secondary" />
          <polygon points="240,40 227,31 227,49" className="fill-secondary" />
        </>}
        {leaveB > 0 && <>
          <line x1="111" x2="238" y1="74" y2="74" strokeWidth={1 + leaveB * 5} className="stroke-secondary" />
          <polygon points="100,74 113,65 113,83" className="fill-secondary" />
        </>}
        <text x="170" y="98" fontSize="11" textAnchor="middle" className="fill-base-content">{`B to A: ${whole(leaveB)}`}</text>
      </svg>
      {hasGuessed && <>
        <Choices label="Which rule does the robot follow?" options={rules} value={rule} onChange={chooseRule} />
        <Choices label="Add a small chance?" options={extraChoices(ruleChances[rule].extraLabel)} value={variant} onChange={(next) => setHasExtra(next === 'extra')} />
        <ShareChart
          id="markov-robot"
          title="Chance that the robot is in room A"
          description={`After ${ROBOT_STEPS} steps: ${whole(fromA[ROBOT_STEPS])} if it starts in A, ${whole(fromB[ROBOT_STEPS])} if it starts in B. ${verdict}.`}
          axis="Chance of being in room A"
          unit="Steps"
          series={[{ name: 'Start in A', values: fromA }, { name: 'Start in B', values: fromB, isDashed: true }]}
        />
        <p className="text-xs leading-5 text-base-content/70">Solid line: the robot starts in A. Dashed line: it starts in B.</p>
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="In the long run" value={hasGuessed ? verdict : '?'}>
        {hasGuessed ? ruleNotes[rule][variant] : 'This robot changes rooms at every step, without exception. It starts in room A.'}
      </Result>
      {!hasGuessed && <Choices label="Predict: what happens to its chance of being in room A?" options={robotGuesses} value={guess} onChange={setGuess} />}
      {hasGuessed && <>
        <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 'jumps' ? 'Right: it never settles.' : 'With “Always switch”, it never settles.'}</strong> The robot still spends half of its time in A. But at any single step, you know exactly where it is. Now test the other rules.</p>
        <Facts caption="Chance of being in room A" columns={['Step', 'Start in A', 'Start in B']} rows={[1, 2, ROBOT_STEPS - 1, ROBOT_STEPS].map((step) => [`${step}`, whole(fromA[step]), whole(fromB[step])])} />
        <Facts caption="Two tests" columns={['Test', 'Result']} rows={[
          ['Do the chances settle?', settles ? 'Yes' : 'No'],
          ['Do both starts end the same?', forgets ? 'Yes' : 'No'],
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">The two tests compare the last steps on the chart. A result of 50% or 33% is rounded.</p>
    </div>
  </div>;
}

type View = 'weather' | 'balance' | 'break';

const tabs: { id: View; label: string }[] = [
  { id: 'weather', label: 'Look ahead' },
  { id: 'balance', label: 'Balance the flow' },
  { id: 'break', label: 'Break the chain' },
];

export default function MarkovChainLab() {
  const [view, setView] = useState<View>('weather');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'weather' && <WeatherPanel />}
    {view === 'balance' && <BalancePanel />}
    {view === 'break' && <BreakPanel />}
  </div>;
}
