import { useEffect, useState } from 'react';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';
import {
  budgetAfter,
  budgetAtStart,
  diameterAt,
  flowRate,
  jetFromTank,
  jetHeight,
  pipeArea,
  PIPE_LENGTH,
  speedAfter,
  waterBands,
  WIDE_DIAMETER,
  type EnergyBudget,
} from '../../utils/fluidFlow';

function Slider({ label, value, display, min, max, step, onChange }: { label: string; value: number; display: string; min: number; max: number; step: number; onChange: (next: number) => void }) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="shrink-0 font-bold tabular-nums">{display}</span></span>
    <input className="range range-primary range-sm" type="range" min={min} max={max} step={step} value={value} aria-valuetext={display} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}

function Choices<T extends string | number>({ label, options, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  onChange: (next: T) => void;
}) {
  return <div>
    <div className="mb-2 text-sm">{label}</div>
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => <button key={option.id} type="button" className="btn btn-outline h-auto min-h-11 flex-1 px-3 py-2 text-xs normal-case" onClick={() => onChange(option.id)}>{option.label}</button>)}
    </div>
  </div>;
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-base-100 p-3"><dt className="text-xs">{label}</dt><dd className="mt-1 text-lg font-bold tabular-nums">{value}</dd></div>;
}

function Result({ label, value, children }: { label: string; value: string; children: string }) {
  return <div className="text-center" role="status" aria-live="polite">
    <div className="text-xs font-bold uppercase tracking-wider text-primary">{label}</div>
    <div className="mt-1 text-4xl font-black tabular-nums">{value}</div>
    <p className="mt-2 min-h-16 text-sm leading-5">{children}</p>
  </div>;
}

type Point = [x: number, y: number];

const toPoints = (points: Point[]) => points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

const FRAME_MS = 50;
const SLOWDOWN = 5;
const BAND_LITERS = 0.5;
const PIPE_CENTER = 66;
const pipeX = (meters: number) => meters / PIPE_LENGTH * 340;
const pipeRadius = (diameter: number) => diameter * 3.2;

// Outline of the pipe between two positions, along the top and back along the bottom.
const pipeShape = (middle: number, from: number, to: number): string => {
  const steps = 48;
  const edge = Array.from({ length: steps + 1 }, (_, index) => {
    const x = from + (to - from) * index / steps;
    return { x: pipeX(x), radius: pipeRadius(diameterAt(x, middle)) };
  });
  return toPoints([
    ...edge.map(({ x, radius }): Point => [x, PIPE_CENTER - radius]),
    ...edge.reverse().map(({ x, radius }): Point => [x, PIPE_CENTER + radius]),
  ]);
};

const speedGuesses = [
  { id: 2, label: '2 times as fast' },
  { id: 4, label: '4 times as fast' },
  { id: 8, label: '8 times as fast' },
];

function SqueezePanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [middle, setMiddle] = useState(WIDE_DIAMETER);
  const [speed, setSpeed] = useState(1);
  const [moved, setMoved] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  const wideArea = pipeArea(WIDE_DIAMETER);
  const middleArea = pipeArea(middle);
  const flow = flowRate(wideArea, speed);
  const middleSpeed = speedAfter(speed, WIDE_DIAMETER, middle);

  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;
    const timer = window.setTimeout(() => setMoved((moved + flow * FRAME_MS / 1000 / SLOWDOWN) % (2 * BAND_LITERS)), FRAME_MS);
    return () => window.clearTimeout(timer);
  }, [flow, isPlaying, moved, prefersReducedMotion]);

  const answer = (next: number) => {
    setGuess(next);
    setMiddle(WIDE_DIAMETER / 2);
  };

  const explain = () => {
    if (guess === null) return 'The pipe has the same width everywhere, so the water keeps the same speed. Now predict what a squeeze does.';
    if (middle === WIDE_DIAMETER) return 'The areas are equal, so the speeds are equal too.';
    if (middle < WIDE_DIAMETER) return `The middle has ${(middleArea / wideArea * 100).toFixed(0)}% of the area, so the water must move ${(middleSpeed / speed).toFixed(1)} times as fast to let the same liters through.`;
    return `The middle has ${(middleArea / wideArea).toFixed(1)} times the area, so the water slows down. The same liters still pass every second.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 132" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="fluid-squeeze-title fluid-squeeze-description">
        <title id="fluid-squeeze-title">A full pipe with an adjustable middle part</title>
        <desc id="fluid-squeeze-description">{`The pipe is ${WIDE_DIAMETER} centimeters wide at both ends and ${middle} centimeters wide in the middle. Water flows from left to right at ${speed.toFixed(2)} meters per second at the ends and ${middleSpeed.toFixed(2)} in the middle.`}</desc>
        <polygon points={pipeShape(middle, 0, PIPE_LENGTH)} className="fill-primary/20" />
        {waterBands(middle, BAND_LITERS, moved).map(([from, to], index) => <polygon key={index} points={pipeShape(middle, from, to)} className="fill-primary/70" />)}
        <polygon points={pipeShape(middle, 0, PIPE_LENGTH)} fill="none" strokeWidth="2" className="stroke-base-content/70" />
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Water flows from left to right. Each full band, dark or light, holds half a liter. The motion is slowed down {SLOWDOWN} times.</p>
      {guess !== null && <Slider label="Diameter of the middle part" value={middle} display={`${middle} cm`} min={5} max={15} step={1} onChange={setMiddle} />}
      <Slider label="Speed in the wide ends" value={speed} display={`${speed.toFixed(2)} m/s`} min={0.5} max={2} step={0.25} onChange={setSpeed} />
      <button type="button" className="btn btn-primary min-h-11 w-full normal-case" onClick={() => (prefersReducedMotion ? setMoved((moved + BAND_LITERS / 2) % (2 * BAND_LITERS)) : setIsPlaying(!isPlaying))}>{prefersReducedMotion ? 'Move the water a little' : isPlaying ? 'Pause' : 'Let it flow'}</button>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Speed in the middle" value={`${middleSpeed.toFixed(2)} m/s`}>{explain()}</Result>
      {guess === null && <Choices label={`Predict: the middle shrinks to ${WIDE_DIAMETER / 2} cm, half the diameter. How fast is the water there?`} options={speedGuesses} onChange={answer} />}
      {guess !== null && <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 4 ? 'Right: 4 times as fast.' : `You chose ${guess} times. It is 4 times.`}</strong> Half the diameter leaves only a quarter of the area, because area depends on diameter × diameter.</p>}
      <div className="space-y-2 rounded-2xl bg-base-100 p-4 text-center text-sm tabular-nums">
        <div className="font-bold">Check the rule: area × speed</div>
        <div>Ends: {wideArea.toFixed(1)} cm² × {speed.toFixed(2)} m/s = <strong>{flow.toFixed(2)} L/s</strong></div>
        <div>Middle: {middleArea.toFixed(1)} cm² × {middleSpeed.toFixed(2)} m/s = <strong>{flowRate(middleArea, middleSpeed).toFixed(2)} L/s</strong></div>
      </div>
      <p className="text-xs leading-5 text-base-content/60">1 cm² × 1 m/s is 0.1 L/s. Speeds are averages across the pipe. Real water moves more slowly near the wall. Displayed values are rounded.</p>
    </div>
  </div>;
}

const START_PRESSURE = 40; // kPa above air pressure
const BUDGET_BASE = 150;
const budgetY = (joules: number) => BUDGET_BASE - joules * 2.9;
const budgetParts: { id: 'pressure' | 'motion' | 'height'; label: string; fill: string; swatch: string }[] = [
  { id: 'pressure', label: 'Pressure', fill: 'fill-primary', swatch: 'bg-primary' },
  { id: 'motion', label: 'Motion', fill: 'fill-secondary', swatch: 'bg-secondary' },
  { id: 'height', label: 'Height', fill: 'fill-accent', swatch: 'bg-accent' },
];

function BudgetBar({ x, name, budget }: { x: number; name: string; budget: EnergyBudget }) {
  let below = 0;
  return <g>
    {budgetParts.map((part) => {
      const bottom = below;
      below += budget[part.id];
      return <rect key={part.id} x={x} y={budgetY(below)} width="80" height={budgetY(bottom) - budgetY(below)} className={part.fill} />;
    })}
    <text x={x + 40} y={BUDGET_BASE + 15} fontSize="12" fontWeight="700" textAnchor="middle" className="fill-base-content">{name}</text>
  </g>;
}

const START_Y = 104;
const sectionRadius = (diameter: number) => diameter * 2;

function SpeedArrow({ x, y, speed }: { x: number; y: number; speed: number }) {
  const end = x + 12 + speed * 11;
  return <path d={`M${x},${y}H${end}m-6,-5l6,5l-6,5`} fill="none" strokeWidth="2.5" className="stroke-base-content" />;
}

type PressureGuess = 'wide' | 'narrow' | 'same';

const pressureGuesses: { id: PressureGuess; label: string }[] = [
  { id: 'wide', label: 'Wide part A' },
  { id: 'narrow', label: 'Narrow part B' },
  { id: 'same', label: 'Equal in both' },
];

function PressurePanel() {
  const [guess, setGuess] = useState<PressureGuess | null>(null);
  const [diameter, setDiameter] = useState(5);
  const [speed, setSpeed] = useState(1);
  const [rise, setRise] = useState(0);

  const nextSpeed = speedAfter(speed, WIDE_DIAMETER, diameter);
  const start = budgetAtStart(START_PRESSURE, speed);
  const end = budgetAfter(start, nextSpeed, rise);
  const motionCost = end.motion - start.motion;

  const endY = START_Y - rise * 50;
  const startRadius = sectionRadius(WIDE_DIAMETER);
  const endRadius = sectionRadius(diameter);
  const outline = toPoints([
    [0, START_Y - startRadius], [130, START_Y - startRadius], [190, endY - endRadius], [340, endY - endRadius],
    [340, endY + endRadius], [190, endY + endRadius], [130, START_Y + startRadius], [0, START_Y + startRadius],
  ]);

  const explain = () => {
    if (guess === null) return `At A, the pressure is ${START_PRESSURE} kPa above air pressure. The water speeds up as it enters B.`;
    if (motionCost === 0 && rise === 0) return 'Same width and same height: nothing changes, so the pressure stays the same.';
    if (motionCost === 0) return `The speed is the same, so only height uses energy. The climb takes ${end.height.toFixed(1)} kPa.`;
    if (rise === 0) return `Speeding up takes ${motionCost.toFixed(1)} J for each liter. Pressure pays for it, so it falls by ${motionCost.toFixed(1)} kPa.`;
    return `Speeding up takes ${motionCost.toFixed(1)} kPa and the climb takes ${end.height.toFixed(1)} kPa. Pressure pays for both.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 132" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="fluid-pressure-title fluid-pressure-description">
        <title id="fluid-pressure-title">Water flowing from wide part A into part B</title>
        <desc id="fluid-pressure-description">{`A is ${WIDE_DIAMETER} centimeters wide and the water moves at ${speed.toFixed(2)} meters per second. B is ${diameter} centimeters wide, ${rise.toFixed(2)} meters higher, and the water moves at ${nextSpeed.toFixed(2)} meters per second.`}</desc>
        <polygon points={outline} strokeWidth="2" className="fill-primary/20 stroke-base-content/70" />
        <SpeedArrow x={20} y={START_Y} speed={speed} />
        <SpeedArrow x={206} y={endY} speed={nextSpeed} />
        <text x="65" y={START_Y - startRadius - 8} fontSize="12" textAnchor="middle" className="fill-base-content">A: {speed.toFixed(2)} m/s</text>
        <text x="265" y={endY - endRadius - 8} fontSize="12" textAnchor="middle" className="fill-base-content">B: {nextSpeed.toFixed(2)} m/s</text>
      </svg>
      {guess !== null && <>
        <svg viewBox="0 0 340 172" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="fluid-budget-title fluid-budget-description">
          <title id="fluid-budget-title">Energy in each liter of water at A and at B</title>
          <desc id="fluid-budget-description">{`At A: pressure ${start.pressure.toFixed(1)}, motion ${start.motion.toFixed(1)}, height 0. At B: pressure ${end.pressure.toFixed(1)}, motion ${end.motion.toFixed(1)}, height ${end.height.toFixed(1)}. Both add up to ${start.total.toFixed(1)} joules.`}</desc>
          <text x="10" y="14" fontSize="11" className="fill-base-content/70">Energy in each liter (J)</text>
          {[0, 20, 40].map((tick) => <g key={tick}>
            <line x1="38" x2="326" y1={budgetY(tick)} y2={budgetY(tick)} strokeWidth="1" className="stroke-base-content/20" />
            <text x="32" y={budgetY(tick) + 4} fontSize="11" textAnchor="end" className="fill-base-content/70">{tick}</text>
          </g>)}
          <BudgetBar x={70} name="A" budget={start} />
          <BudgetBar x={214} name="B" budget={end} />
          <line x1="38" x2="326" y1={budgetY(start.total)} y2={budgetY(start.total)} strokeWidth="1.5" strokeDasharray="4 3" className="stroke-base-content" />
        </svg>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {budgetParts.map((part) => <span key={part.id} className="flex items-center gap-2"><span className={`h-3 w-5 rounded ${part.swatch}`} aria-hidden="true" />{part.label}</span>)}
          <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-base-content" aria-hidden="true" />Total</span>
        </div>
        <Slider label="Diameter of B" value={diameter} display={`${diameter} cm`} min={5} max={WIDE_DIAMETER} step={1} onChange={setDiameter} />
        <Slider label="Speed at A" value={speed} display={`${speed.toFixed(2)} m/s`} min={0.5} max={2} step={0.25} onChange={setSpeed} />
        <Slider label="Height of B above A" value={rise} display={`${rise.toFixed(2)} m`} min={0} max={1} step={0.25} onChange={setRise} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Pressure at B" value={guess === null ? '?' : `${end.pressure.toFixed(1)} kPa`}>{explain()}</Result>
      {guess === null && <Choices label="Predict: where is the pressure higher?" options={pressureGuesses} onChange={setGuess} />}
      {guess !== null && <>
        <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 'wide' ? 'Right: it is higher in the wide part.' : 'It is higher in the wide part.'}</strong> Water speeds up only if something pushes it forward. The push comes from higher pressure behind it and lower pressure ahead.</p>
        <div className="rounded-2xl bg-base-100 p-4">
          <table className="w-full text-right text-sm tabular-nums">
            <caption className="pb-2 text-left text-sm font-bold">Energy in each liter (J)</caption>
            <thead><tr><th scope="col" className="py-2 text-left font-semibold">Part</th><th scope="col">A</th><th scope="col">B</th></tr></thead>
            <tbody>
              {budgetParts.map((part) => <tr key={part.id} className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">{part.label}</th><td>{start[part.id].toFixed(1)}</td><td>{end[part.id].toFixed(1)}</td></tr>)}
              <tr className="border-t border-base-300 font-bold"><th scope="row" className="py-2 text-left">Total</th><td>{start.total.toFixed(1)}</td><td>{end.total.toFixed(1)}</td></tr>
            </tbody>
          </table>
        </div>
      </>}
      <p className="text-xs leading-5 text-base-content/60">A pump keeps A at {START_PRESSURE} kPa above air pressure and at the speed you choose. A pressure of 1 kPa counts as 1 J per liter. Heights are measured from A. Rounded values can differ by 0.1.</p>
    </div>
  </div>;
}

const GROUND = 178;
const TANK_LEFT = 12;
const TANK_RIGHT = 100;
const TANK_SCALE = 130; // pixels per meter
const tankX = (meters: number) => TANK_RIGHT + meters * TANK_SCALE;
const tankY = (meters: number) => GROUND - meters * TANK_SCALE;
const HOLE_MARGIN = 0.1;

const jetPath = (level: number, hole: number): string => {
  const jet = jetFromTank(level, hole);
  return toPoints(Array.from({ length: 41 }, (_, index): Point => {
    const sideways = jet.distance * index / 40;
    return [tankX(sideways), tankY(jetHeight(jet, hole, sideways))];
  }));
};

const holeGuesses = [
  { id: 0.75, label: 'Top hole' },
  { id: 0.5, label: 'Middle hole' },
  { id: 0.25, label: 'Bottom hole' },
];

function TankPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [level, setLevel] = useState(1);
  const [hole, setHole] = useState(0.5);

  const hasGuessed = guess !== null;
  const jet = jetFromTank(level, hole);

  const changeLevel = (next: number) => {
    setLevel(next);
    setHole(Math.min(hole, Number((next - HOLE_MARGIN).toFixed(2))));
  };

  const answer = (next: number) => {
    setGuess(next);
    setHole(next);
  };

  const explain = () => {
    if (!hasGuessed) return 'The water is 1 m deep. The holes are 25, 50, and 75 cm above the ground. Only one jet lands farthest away.';
    const offset = hole - level / 2;
    if (Math.abs(offset) < 0.001) return 'Halfway up is the best trade: enough depth for speed, and enough height for time in the air.';
    return offset > 0
      ? 'Compared with a hole halfway up, this jet has more time in the air. But less water is above the hole, so it leaves more slowly.'
      : 'Compared with a hole halfway up, more water is above this one, so the jet leaves faster. But it hits the ground sooner.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 208" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="fluid-tank-title fluid-tank-description">
        <title id="fluid-tank-title">An open tank with holes in its side</title>
        <desc id="fluid-tank-description">{hasGuessed ? `The water is ${level.toFixed(1)} meters deep. The jet from the hole at ${hole.toFixed(2)} meters lands ${jet.distance.toFixed(2)} meters from the tank.` : 'The water is 1 meter deep. There are holes at 25, 50, and 75 centimeters above the ground. The jets are hidden until you predict.'}</desc>
        <rect x={TANK_LEFT} y={tankY(level)} width={TANK_RIGHT - TANK_LEFT} height={GROUND - tankY(level)} className="fill-primary/30" />
        <path d={`M${TANK_LEFT},12V${GROUND}H${TANK_RIGHT}V12`} fill="none" strokeWidth="2.5" className="stroke-base-content/70" />
        <line x1={TANK_RIGHT} x2="334" y1={GROUND} y2={GROUND} strokeWidth="1.5" className="stroke-base-content/70" />
        {[0, 0.5, 1, 1.5].map((tick) => <g key={tick}>
          <line x1={tankX(tick)} x2={tankX(tick)} y1={GROUND} y2={GROUND + 5} strokeWidth="1.5" className="stroke-base-content/70" />
          <text x={tankX(tick)} y={GROUND + 18} fontSize="11" textAnchor="middle" className="fill-base-content">{tick === 0 ? '0' : `${tick} m`}</text>
        </g>)}
        {hasGuessed && holeGuesses.map(({ id }) => <polyline key={id} points={jetPath(level, id * level)} fill="none" strokeWidth="1.5" strokeDasharray="4 3" className="stroke-base-content/50" />)}
        {!hasGuessed && holeGuesses.map(({ id }) => <circle key={id} cx={TANK_RIGHT} cy={tankY(id)} r="4" className="fill-secondary" />)}
        {hasGuessed && <>
          <polyline points={jetPath(level, hole)} fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-primary" />
          <circle cx={TANK_RIGHT} cy={tankY(hole)} r="4.5" className="fill-secondary" />
        </>}
      </svg>
      <p className="text-xs leading-5 text-base-content/70">{hasGuessed ? 'Thick line: your jet. Dashed lines: holes at 25%, 50%, and 75% of the water level.' : 'Dots: three small holes of the same size.'}</p>
      {hasGuessed && <>
        <Slider label="Height of the hole" value={hole} display={`${hole.toFixed(2)} m`} min={HOLE_MARGIN} max={Number((level - HOLE_MARGIN).toFixed(2))} step={0.05} onChange={setHole} />
        <Slider label="Water level" value={level} display={`${level.toFixed(1)} m`} min={0.6} max={1.2} step={0.1} onChange={changeLevel} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="The jet lands at" value={hasGuessed ? `${jet.distance.toFixed(2)} m` : '?'}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: which jet lands farthest from the tank?" options={holeGuesses} onChange={answer} />}
      {hasGuessed && <>
        <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 0.5 ? 'Right: the middle jet lands farthest.' : 'The middle jet lands farthest.'}</strong> With 1 m of water, it reaches 1.00 m. The top and bottom jets both reach 0.87 m.</p>
        <dl className="grid grid-cols-2 gap-2 text-center text-sm">
          <Stat label="Water above the hole" value={`${jet.depth.toFixed(2)} m`} />
          <Stat label="Speed of the jet" value={`${jet.speed.toFixed(2)} m/s`} />
          <Stat label="Time in the air" value={`${jet.fallTime.toFixed(2)} s`} />
          <Stat label="Height of the hole" value={`${hole.toFixed(2)} m`} />
        </dl>
      </>}
      <p className="text-xs leading-5 text-base-content/60">The hole is much smaller than the tank, and the tank is refilled to keep the level steady. Friction and air resistance are left out, so real jets land a little closer.</p>
    </div>
  </div>;
}

type View = 'squeeze' | 'pressure' | 'tank';

const tabs: { id: View; label: string }[] = [
  { id: 'squeeze', label: 'Squeeze the flow' },
  { id: 'pressure', label: 'Track the pressure' },
  { id: 'tank', label: 'Drain a tank' },
];

export default function FluidFlowLab() {
  const [view, setView] = useState<View>('squeeze');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'squeeze' && <SqueezePanel />}
    {view === 'pressure' && <PressurePanel />}
    {view === 'tank' && <TankPanel />}
  </div>;
}
