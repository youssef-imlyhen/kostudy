import { useEffect, useState } from 'react';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';
import {
  arcLength,
  EARTH_SPEED,
  ENERGY_UNIT,
  launchFromOneAu,
  orbitalPeriod,
  orbitalSpeed,
  orbitArc,
  orbitPosition,
  Point,
  semiMinorAxis,
  sweptArea,
  wellDepth,
} from '../../utils/orbitalMechanics';

const FRAME_MS = 50;

const signed = (value: number) => {
  const text = String(Math.abs(Math.round(value)));
  if (text === '0') return '0';
  return value < 0 ? `−${text}` : `+${text}`;
};

const formatYears = (years: number) => `${years.toFixed(2)} ${years.toFixed(2) === '1.00' ? 'year' : 'years'}`;

function Slider({ label, value, display, min, max, step, disabled = false, onChange }: { label: string; value: number; display: string; min: number; max: number; step: number; disabled?: boolean; onChange: (next: number) => void }) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="shrink-0 font-bold tabular-nums">{display}</span></span>
    <input className="range range-primary range-sm" type="range" min={min} max={max} step={step} value={value} disabled={disabled} aria-valuetext={display} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}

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

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-base-100 p-3"><dt className="text-xs">{label}</dt><dd className="mt-1 text-lg font-bold tabular-nums">{value}</dd></div>;
}

const toPoints = (points: Point[], x: (value: number) => number, y: (value: number) => number) =>
  points.map(([px, py]) => `${x(px).toFixed(1)},${y(py).toFixed(1)}`).join(' ');

const TRACE_SCALE = 88;
const TRACE_CENTER_X = 170;
const TRACE_Y = 110;
const MONTHS = 12;

function TracePanel() {
  const [stretch, setStretch] = useState(0.6);
  const [month, setMonth] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;
    const timer = window.setTimeout(() => setMonth((month + 0.1) % MONTHS), FRAME_MS);
    return () => window.clearTimeout(timer);
  }, [isPlaying, month, prefersReducedMotion]);

  const xOf = (x: number) => TRACE_CENTER_X + (x + stretch) * TRACE_SCALE;
  const yOf = (y: number) => TRACE_Y - y * TRACE_SCALE;
  const position = orbitPosition(1, stretch, month / MONTHS);
  const distance = Math.hypot(position[0], position[1]);
  const speed = orbitalSpeed(distance, 1);
  // The month centered on the current moment.
  const arc = orbitArc(1, stretch, (month - 0.5) / MONTHS, (month + 0.5) / MONTHS);
  const area = sweptArea(arc);
  const isMoving = isPlaying && !prefersReducedMotion;

  const isNearest = month % MONTHS === 0;
  const place = isNearest ? 'nearest point' : month === MONTHS / 2 ? 'farthest point' : month < MONTHS / 2 ? 'moving away from the star' : 'moving toward the star';

  const explain = () => {
    if (isMoving) return 'Watch the shaded area change shape as the planet moves. Pause to read the numbers.';
    if (stretch === 0) return 'The orbit is a circle, so the distance and the speed never change.';
    if (isNearest) return 'Nearest point: the line to the star is short, so the planet covers a long path to sweep the area.';
    if (month === MONTHS / 2) return 'Farthest point: the line is long, so a short path sweeps the same area.';
    return month < MONTHS / 2
      ? 'The planet is climbing away from the star, so it is slowing down.'
      : 'The planet is falling toward the star, so it is speeding up.';
  };

  const jump = (next: number) => {
    setIsPlaying(false);
    setMonth(next);
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 220" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="kepler-trace-title kepler-trace-description">
        <title id="kepler-trace-title">{`An orbit with an eccentricity of ${stretch.toFixed(2)} and the area swept in one month`}</title>
        <desc id="kepler-trace-description">{isMoving ? 'The planet is moving around the star.' : `The planet is ${distance.toFixed(2)} AU from the star, at the ${month.toFixed(1)} month mark: ${place}. The shaded area is ${area.toFixed(3)} square AU.`}</desc>
        <ellipse cx={xOf(-stretch)} cy={TRACE_Y} rx={TRACE_SCALE} ry={semiMinorAxis(1, stretch) * TRACE_SCALE} fill="none" strokeWidth="1.5" className="stroke-base-content/60" />
        <polygon points={`${xOf(0)},${yOf(0)} ${toPoints(arc, xOf, yOf)}`} className="fill-secondary/40" />
        <polyline points={toPoints(arc, xOf, yOf)} fill="none" strokeWidth="4" className="stroke-secondary" />
        <line x1={xOf(0)} y1={yOf(0)} x2={xOf(position[0])} y2={yOf(position[1])} strokeWidth="1.5" className="stroke-base-content/60" />
        {stretch > 0 && <circle cx={xOf(-2 * stretch)} cy={TRACE_Y} r="3.5" fill="none" strokeWidth="1.5" className="stroke-base-content/60" />}
        <circle cx={xOf(0)} cy={TRACE_Y} r="8" className="fill-warning" />
        <circle cx={xOf(position[0])} cy={yOf(position[1])} r="6" strokeWidth="1.5" className="fill-primary stroke-base-100" />
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Large dot: star. Small ring: the empty focus. Shaded: the area swept in one month, half before this moment and half after it.</p>
      <Slider label="Eccentricity (stretch)" value={stretch} display={stretch.toFixed(2)} min={0} max={0.8} step={0.05} onChange={setStretch} />
      <Slider label="Time since the nearest point" value={month} display={`${month.toFixed(1)} months`} min={0} max={MONTHS} step={0.1} onChange={jump} />
      <div className="grid grid-cols-3 gap-2">
        <button type="button" className="btn btn-primary h-auto min-h-11 px-2 py-2 text-xs normal-case" onClick={() => (prefersReducedMotion ? jump((Math.floor(month) + 1) % MONTHS) : setIsPlaying(!isPlaying))}>{prefersReducedMotion ? 'Next month' : isPlaying ? 'Pause' : 'Play'}</button>
        <button type="button" className="btn btn-outline h-auto min-h-11 px-2 py-2 text-xs normal-case" onClick={() => jump(0)}>Nearest point</button>
        <button type="button" className="btn btn-outline h-auto min-h-11 px-2 py-2 text-xs normal-case" onClick={() => jump(MONTHS / 2)}>Farthest point</button>
      </div>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="text-center">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Area swept in this month</div>
        <div className="mt-1 text-4xl font-black tabular-nums">{area.toFixed(3)} AU²</div>
        <p className="mt-2 min-h-16 text-sm leading-5" role="status" aria-live="polite">{explain()}</p>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-center text-sm">
        <Stat label="Distance now" value={`${distance.toFixed(2)} AU`} />
        <Stat label="Speed now" value={`${speed.toFixed(1)} km/s`} />
        <Stat label="Path in this month" value={`${arcLength(arc).toFixed(2)} AU`} />
        <Stat label="One full orbit" value="12 months" />
      </dl>
      <p className="text-xs leading-5 text-base-content/60">Every orbit here has a semi-major axis of 1 AU around a star like the Sun. The area is measured from the drawing, so you can test the rule yourself. It is equal within one orbit, but it changes when you change the shape.</p>
    </div>
  </div>;
}

const planets = [
  { id: 0.39, label: 'Mercury' },
  { id: 1, label: 'Earth' },
  { id: 1.52, label: 'Mars' },
  { id: 5.2, label: 'Jupiter' },
  { id: 9.54, label: 'Saturn' },
];

const starMasses = [
  { id: 0.5, label: '0.5 Suns' },
  { id: 1, label: '1 Sun' },
  { id: 4, label: '4 Suns' },
];

const RACE_WIDTH = 340;
const RACE_HEIGHT = 220;
const RACE_MARGIN = 14;
const RACE_FRAMES = 160;

function PeriodPanel() {
  const [axis, setAxis] = useState(2);
  const [stretch, setStretch] = useState(0);
  const [mass, setMass] = useState(1);
  const [lap, setLap] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      const next = Math.min(1, lap + 1 / RACE_FRAMES);
      setLap(next);
      if (next === 1) setIsPlaying(false);
    }, FRAME_MS);
    return () => window.clearTimeout(timer);
  }, [isPlaying, lap]);

  const period = orbitalPeriod(axis, mass);
  const innerPeriod = orbitalPeriod(1, mass);
  const elapsed = lap * period;

  const left = Math.min(-1, -axis * (1 + stretch));
  const right = Math.max(1, axis * (1 - stretch));
  const halfHeight = Math.max(1, semiMinorAxis(axis, stretch));
  const scale = Math.min((RACE_WIDTH - 2 * RACE_MARGIN) / (right - left), (RACE_HEIGHT - 2 * RACE_MARGIN) / (2 * halfHeight));
  const xOf = (x: number) => RACE_WIDTH / 2 + (x - (left + right) / 2) * scale;
  const yOf = (y: number) => RACE_HEIGHT / 2 - y * scale;
  const planet = orbitPosition(axis, stretch, lap);
  const inner = orbitPosition(1, 0, elapsed / innerPeriod);

  const change = (update: () => void) => {
    update();
    setLap(0);
    setIsPlaying(false);
  };

  const race = () => {
    if (prefersReducedMotion) {
      setLap(1);
      return;
    }
    if (lap === 1) setLap(0);
    setIsPlaying(!isPlaying);
  };

  const status = isPlaying
    ? 'Both planets are moving on the same clock.'
    : lap === 1
      ? `One orbit is complete. In the same time, the planet at 1 AU made ${(period / innerPeriod).toFixed(2)} orbits.`
      : 'Predict the time for one orbit, then check the numbers or run the race.';

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox={`0 0 ${RACE_WIDTH} ${RACE_HEIGHT}`} className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="kepler-race-title kepler-race-description">
        <title id="kepler-race-title">{`Your planet’s orbit compared with a circular orbit at 1 AU`}</title>
        <desc id="kepler-race-description">{`Your planet has a semi-major axis of ${axis} AU and an eccentricity of ${stretch.toFixed(1)}. One orbit takes ${formatYears(period)}. At 1 AU, one orbit takes ${formatYears(innerPeriod)}.`}</desc>
        <circle cx={xOf(0)} cy={yOf(0)} r={scale} fill="none" strokeWidth="1.5" strokeDasharray="4 3" className="stroke-accent" />
        <ellipse cx={xOf(-axis * stretch)} cy={yOf(0)} rx={axis * scale} ry={semiMinorAxis(axis, stretch) * scale} fill="none" strokeWidth="1.5" className="stroke-primary" />
        <circle cx={xOf(0)} cy={yOf(0)} r="4" className="fill-warning" />
        <circle cx={xOf(inner[0])} cy={yOf(inner[1])} r="4" className="fill-accent" />
        <circle cx={xOf(planet[0])} cy={yOf(planet[1])} r="6" strokeWidth="1.5" className="fill-primary stroke-base-100" />
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-primary" aria-hidden="true" />your planet</span>
        <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-accent" aria-hidden="true" />planet at 1 AU</span>
      </div>
      <Slider label="Average distance (semi-major axis)" value={axis} display={`${axis} AU`} min={0.3} max={10} step={0.1} onChange={(next) => change(() => setAxis(next))} />
      <Slider label="Eccentricity (stretch)" value={stretch} display={stretch.toFixed(1)} min={0} max={0.8} step={0.1} onChange={(next) => change(() => setStretch(next))} />
      <Choices label="Use the distance of a real planet" options={planets} value={axis} onChange={(next) => change(() => setAxis(next))} />
      <Choices label="Mass of the star" options={starMasses} value={mass} onChange={(next) => change(() => setMass(next))} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="text-center">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Time for one orbit</div>
        <div className="mt-1 text-4xl font-black tabular-nums">{formatYears(period)}</div>
        <p className="mt-2 min-h-16 text-sm leading-5" role="status" aria-live="polite">{status}</p>
      </div>
      <button type="button" className="btn btn-primary min-h-11 w-full normal-case" onClick={race}>{prefersReducedMotion ? 'Show one full orbit' : isPlaying ? 'Pause' : lap === 1 ? 'Run again' : 'Run one orbit'}</button>
      <div className="space-y-2 rounded-2xl bg-base-100 p-4 text-center text-sm tabular-nums">
        <div className="font-bold">Check the rule</div>
        <div>distance³ ÷ mass = {(axis ** 3).toFixed(2)} ÷ {mass} = <strong>{(axis ** 3 / mass).toFixed(2)}</strong></div>
        <div>period² = {period.toFixed(2)}² ≈ <strong>{(period ** 2).toFixed(2)}</strong></div>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-center text-sm">
        <Stat label="Nearest distance" value={`${(axis * (1 - stretch)).toFixed(2)} AU`} />
        <Stat label="Farthest distance" value={`${(axis * (1 + stretch)).toFixed(2)} AU`} />
      </dl>
      <p className="text-xs leading-5 text-base-content/60">The drawing zooms to fit the larger orbit. The buttons for real planets change only the distance, not the shape.</p>
    </div>
  </div>;
}

const directions = [
  { id: 0, label: 'Sideways' },
  { id: 45, label: 'Tilted 45°' },
  { id: 90, label: 'Straight out' },
];

const WELL_RIGHT = 6;
const WELL_TOP = 0.4;
const WELL_BOTTOM = -2.6;
const WELL_NEAREST = 0.4;
const wellX = (distance: number) => 34 + distance * 49;
const wellY = (energy: number) => 12 + (WELL_TOP - energy) / (WELL_TOP - WELL_BOTTOM) * 180;
const wellCurve = Array.from({ length: 113 }, (_, index): Point => {
  const distance = WELL_NEAREST + index * 0.05;
  return [distance, wellDepth(distance)];
});

function WellPanel() {
  const [speed, setSpeed] = useState(100);
  const [angle, setAngle] = useState(0);
  const [probeAt, setProbeAt] = useState(1);

  const launch = launchFromOneAu(speed / 100, angle);
  const escapes = launch.semiMajorAxis === null;
  const isCircle = speed === 100 && angle === 0;
  const lowest = Math.max(launch.nearest, WELL_NEAREST);
  const highest = Math.min(launch.farthest, WELL_RIGHT);
  const distance = Math.min(highest, Math.max(lowest, probeAt));
  const depth = wellDepth(distance);
  const motion = Math.max(0, launch.total - depth);

  const explain = () => {
    if (escapes) return 'The total is zero or more. The probe slows down as it climbs, but it never stops and never comes back.';
    if (angle === 90) return 'The probe climbs until its motion energy is used up, then falls straight back into the star.';
    if (isCircle) return 'The probe stays at 1 AU. Its motion energy is exactly half the depth of the well.';
    return `The total is negative, so the probe is bound. It moves between ${launch.nearest.toFixed(2)} and ${launch.farthest.toFixed(2)} AU from the star.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 224" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="kepler-well-title kepler-well-description">
        <title id="kepler-well-title">Gravity well of the Sun with the total energy of the probe</title>
        <desc id="kepler-well-description">{`The total energy is ${signed(launch.total * ENERGY_UNIT)} megajoules per kilogram. ${escapes ? 'The energy line continues past the right edge.' : `The energy line ends ${launch.farthest.toFixed(2)} AU from the Sun.`} At ${distance.toFixed(2)} AU, the motion energy is ${Math.round(motion * ENERGY_UNIT)}.`}</desc>
        <line x1={wellX(0)} x2={wellX(WELL_RIGHT)} y1={wellY(0)} y2={wellY(0)} strokeWidth="1" strokeDasharray="4 4" className="stroke-base-content/60" />
        <text x={wellX(WELL_RIGHT)} y={wellY(0) - 14} textAnchor="end" fontSize="11" className="fill-base-content/70">zero: escape level</text>
        <line x1={wellX(0)} x2={wellX(0)} y1="12" y2="192" strokeWidth="1" className="stroke-base-content/60" />
        <polyline points={toPoints(wellCurve, wellX, wellY)} fill="none" strokeWidth="3" className="stroke-primary" />
        <line x1={wellX(lowest)} x2={wellX(highest)} y1={wellY(launch.total)} y2={wellY(launch.total)} strokeWidth="3" className="stroke-secondary" />
        <line x1={wellX(distance)} x2={wellX(distance)} y1={wellY(launch.total)} y2={wellY(depth)} strokeWidth="3" strokeDasharray="3 2" className="stroke-accent" />
        <circle cx={wellX(distance)} cy={wellY(launch.total)} r="6" strokeWidth="1.5" className="fill-secondary stroke-base-100" />
        {[1, 2, 3, 4, 5, 6].map((tick) => <text key={tick} x={wellX(tick)} y="205" textAnchor="middle" fontSize="11" className="fill-base-content/70">{tick}</text>)}
        <text x={wellX(WELL_RIGHT / 2)} y="219" textAnchor="middle" fontSize="11" className="fill-base-content/70">Distance from the Sun (AU)</text>
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-primary" aria-hidden="true" />gravity well</span>
        <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-secondary" aria-hidden="true" />total energy</span>
        <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-accent" aria-hidden="true" />motion energy</span>
      </div>
      <Slider label="Launch speed (share of circular speed)" value={speed} display={`${speed}%`} min={50} max={150} step={1} onChange={setSpeed} />
      <Choices label="Launch direction" options={directions} value={angle} onChange={setAngle} />
      <Slider label="Look at the probe at" value={distance} display={`${distance.toFixed(2)} AU`} min={lowest} max={highest} step={0.01} disabled={isCircle} onChange={setProbeAt} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Result</div>
        <div className="mt-1 text-3xl font-black">{escapes ? 'Escapes' : angle === 90 ? 'Falls back' : 'Stays in orbit'}</div>
        <p className="mt-2 min-h-16 text-sm leading-5">{explain()}</p>
      </div>
      <div className="rounded-2xl bg-base-100 p-4">
        <table className="w-full text-right text-sm tabular-nums">
          <caption className="pb-2 text-left text-sm font-bold">Energy at {distance.toFixed(2)} AU (MJ per kg)</caption>
          <tbody>
            <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">Motion</th><td>{signed(motion * ENERGY_UNIT)}</td></tr>
            <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">Gravity</th><td>{signed(depth * ENERGY_UNIT)}</td></tr>
            <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-bold">Total (never changes)</th><td className="font-bold">{signed(launch.total * ENERGY_UNIT)}</td></tr>
          </tbody>
        </table>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-center text-sm">
        <Stat label="Speed here" value={`${(EARTH_SPEED * Math.sqrt(2 * motion)).toFixed(1)} km/s`} />
        <Stat label="Farthest distance" value={escapes ? 'no limit' : `${launch.farthest.toFixed(2)} AU`} />
        <Stat label="Semi-major axis" value={launch.semiMajorAxis === null || angle === 90 ? '—' : `${launch.semiMajorAxis.toFixed(2)} AU`} />
        <Stat label="One orbit" value={launch.semiMajorAxis === null || angle === 90 ? '—' : formatYears(orbitalPeriod(launch.semiMajorAxis))} />
      </dl>
      <p className="text-xs leading-5 text-base-content/60">Every launch starts 1 AU from the Sun, where circular speed is 29.8 km/s. The graph shows distances from {WELL_NEAREST} to {WELL_RIGHT} AU. Some paths go beyond it. Rounded values can differ by 1.</p>
    </div>
  </div>;
}

type View = 'trace' | 'period' | 'well';

const tabs: { id: View; label: string }[] = [
  { id: 'trace', label: 'Trace an orbit' },
  { id: 'period', label: 'Compare periods' },
  { id: 'well', label: 'Climb the well' },
];

export default function KeplerOrbitLab() {
  const [view, setView] = useState<View>('trace');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'trace' && <TracePanel />}
    {view === 'period' && <PeriodPanel />}
    {view === 'well' && <WellPanel />}
    <p className="text-xs leading-5 text-base-content/60">This model has one star that does not move and one small object. It leaves out other planets, air, and relativity. Stars and planets are not drawn to scale.</p>
  </div>;
}
