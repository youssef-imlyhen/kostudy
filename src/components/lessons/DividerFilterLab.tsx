import { useState } from 'react';
import {
  capacitorReactance,
  current,
  cutoffFrequency,
  divide,
  FilterOutput,
  filterResponse,
  settledShare,
  timeConstant,
} from '../../utils/circuits';

function Slider({ label, value, display, min, max, step, onChange }: { label: string; value: number; display: string; min: number; max: number; step: number; onChange: (next: number) => void }) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="shrink-0 font-bold tabular-nums">{display}</span></span>
    <input className="range range-primary range-sm" type="range" min={min} max={max} step={step} value={value} aria-valuetext={display} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}

function Choices<T extends string | number>({ label, options, value, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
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

function Result({ label, value, children }: { label: string; value: string; children: string }) {
  return <div className="text-center">
    <div className="text-xs font-bold uppercase tracking-wider text-primary">{label}</div>
    <div className="mt-1 text-4xl font-black tabular-nums">{value}</div>
    <p className="mt-2 min-h-16 text-sm leading-5" role="status" aria-live="polite">{children}</p>
  </div>;
}

type Point = [x: number, y: number];

const toPoints = (points: Point[]) => points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

const PLOT_LEFT = 38;
const PLOT_RIGHT = 326;
const PLOT_WIDTH = PLOT_RIGHT - PLOT_LEFT;

const MAX_VOLTS = 12;
const MAX_MILLIAMPS = 60;
const RESISTOR_LIMIT = 250; // mW, for a common quarter-watt resistor
const ohmX = (volts: number) => PLOT_LEFT + volts / MAX_VOLTS * PLOT_WIDTH;
const ohmY = (milliamps: number) => 172 - milliamps / MAX_MILLIAMPS * 152;

function OhmPanel() {
  const [volts, setVolts] = useState(6);
  const [ohms, setOhms] = useState(300);

  const milliamps = current(volts, ohms) * 1000;
  const milliwatts = volts * milliamps;

  const explain = () => {
    if (volts === 0) return 'There is no voltage across the resistor, so nothing drives a current.';
    if (milliwatts > RESISTOR_LIMIT) return `The resistor turns ${milliwatts.toFixed(0)} mW into heat. A common quarter-watt resistor is made for 250 mW, so it would overheat.`;
    return `Each volt across this resistor drives ${(1000 / ohms).toFixed(2)} mA through it.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 210" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="ohm-title ohm-description">
        <title id="ohm-title">{`Current against voltage for a ${ohms} ohm resistor`}</title>
        <desc id="ohm-description">{`A straight line through zero. At ${volts} volts, the current is ${milliamps.toFixed(1)} milliamperes.`}</desc>
        {[0, 20, 40, 60].map((tick) => <g key={tick}>
          <line x1={PLOT_LEFT} x2={PLOT_RIGHT} y1={ohmY(tick)} y2={ohmY(tick)} strokeWidth="1" className="stroke-base-content/20" />
          <text x={PLOT_LEFT - 6} y={ohmY(tick) + 4} textAnchor="end" fontSize="11" className="fill-base-content/70">{tick}</text>
        </g>)}
        {[0, 3, 6, 9, 12].map((tick) => <text key={tick} x={ohmX(tick)} y="187" textAnchor="middle" fontSize="11" className="fill-base-content/70">{tick}</text>)}
        <text x={(PLOT_LEFT + PLOT_RIGHT) / 2} y="203" textAnchor="middle" fontSize="11" className="fill-base-content/70">Voltage across the resistor (V)</text>
        <line x1={ohmX(0)} y1={ohmY(0)} x2={ohmX(MAX_VOLTS)} y2={ohmY(current(MAX_VOLTS, ohms) * 1000)} strokeWidth="3" className="stroke-primary" />
        <polyline points={toPoints([[ohmX(volts), ohmY(0)], [ohmX(volts), ohmY(milliamps)], [ohmX(0), ohmY(milliamps)]])} fill="none" strokeWidth="1.5" strokeDasharray="4 3" className="stroke-secondary" />
        <circle cx={ohmX(volts)} cy={ohmY(milliamps)} r="6" strokeWidth="1.5" className="fill-secondary stroke-base-100" />
      </svg>
      <p className="text-xs leading-5 text-base-content/70">The vertical scale is the current in mA. A steeper line means a smaller resistance.</p>
      <Slider label="Voltage across the resistor" value={volts} display={`${volts} V`} min={0} max={MAX_VOLTS} step={0.5} onChange={setVolts} />
      <Slider label="Resistance" value={ohms} display={`${ohms} Ω`} min={200} max={1000} step={50} onChange={setOhms} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Current" value={`${milliamps.toFixed(1)} mA`}>{explain()}</Result>
      <div className="space-y-2 rounded-2xl bg-base-100 p-4 text-center text-sm tabular-nums">
        <div className="font-bold">Check the rule</div>
        <div>current = voltage ÷ resistance</div>
        <div>{volts} V ÷ {ohms} Ω = <strong>{(milliamps / 1000).toFixed(4)} A</strong></div>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-center text-sm">
        <Stat label="Power as heat" value={`${milliwatts.toFixed(0)} mW`} />
        <Stat label="Common resistor limit" value={`${RESISTOR_LIMIT} mW`} />
      </dl>
      <p className="text-xs leading-5 text-base-content/60">Power is voltage × current. 1 A is 1,000 mA, and 1 W is 1,000 mW.</p>
    </div>
  </div>;
}

const NO_LOAD = 0;
const loads = [
  { id: NO_LOAD, label: 'Nothing' },
  { id: 100, label: '100 kΩ' },
  { id: 10, label: '10 kΩ' },
  { id: 1, label: '1 kΩ' },
];

const BAR_BOTTOM = 182;
const barY = (volts: number) => BAR_BOTTOM - volts / MAX_VOLTS * 160;

function DividerPanel() {
  const [input, setInput] = useState(9);
  const [upper, setUpper] = useState(2);
  const [lower, setLower] = useState(1);
  const [load, setLoad] = useState(NO_LOAD);

  const hasLoad = load !== NO_LOAD;
  const { output, unloadedOutput, sourceCurrent } = divide(input, upper * 1000, lower * 1000, hasLoad ? load * 1000 : null);
  const drop = unloadedOutput - output;
  const labelY = Math.min(BAR_BOTTOM - 10, Math.max(barY(input) + 18, barY(output) + 4));

  const explain = () => {
    if (!hasLoad) return `R2 is ${lower} of the ${upper + lower} kΩ in the path, so it gets the same share of the input voltage.`;
    if (drop / unloadedOutput < 0.05) return `The device pulls the output down by only ${drop.toFixed(2)} V, because its resistance is much larger than R1 and R2 together in parallel.`;
    return `The device gives the current a second path beside R2. The output falls from ${unloadedOutput.toFixed(2)} V to ${output.toFixed(2)} V.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 206" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="divider-title divider-description">
        <title id="divider-title">Voltage divider with its output voltage</title>
        <desc id="divider-description">{`R1 and R2 are in series across ${input} volts. The output is taken across R2 and is ${output.toFixed(2)} volts. ${hasLoad ? `A device of ${load} kilohms is connected across R2.` : 'Nothing is connected to the output.'}`}</desc>
        <g fill="none" strokeWidth="2" className="stroke-base-content/60">
          <path d="M60 22 V182 M60 102 H200 M36 182 H200" />
          {hasLoad && <path d="M140 102 V182" />}
        </g>
        <rect x="38" y="42" width="44" height="38" rx="5" strokeWidth="2" className="fill-base-100 stroke-warning" />
        <text x="60" y="65" textAnchor="middle" fontSize="12" className="fill-base-content">R1</text>
        <rect x="38" y="123" width="44" height="38" rx="5" strokeWidth="2" className="fill-base-100 stroke-secondary" />
        <text x="60" y="146" textAnchor="middle" fontSize="12" className="fill-base-content">R2</text>
        {hasLoad && <>
          <rect x="112" y="123" width="56" height="38" rx="5" strokeWidth="2" className="fill-base-100 stroke-accent" />
          <text x="140" y="146" textAnchor="middle" fontSize="12" className="fill-base-content">device</text>
        </>}
        <text x="70" y="26" fontSize="12" className="fill-base-content">input</text>
        <circle cx="60" cy="22" r="4" className="fill-base-content" />
        <circle cx="200" cy="102" r="4" className="fill-secondary" />
        <text x="198" y="92" textAnchor="end" fontSize="12" className="fill-base-content">output</text>
        <text x="120" y="198" textAnchor="middle" fontSize="12" className="fill-base-content/70">0 V side</text>
        <rect x="240" y={barY(input)} width="36" height={barY(output) - barY(input)} className="fill-warning/60" />
        <rect x="240" y={barY(output)} width="36" height={BAR_BOTTOM - barY(output)} className="fill-secondary/60" />
        {hasLoad && <line x1="234" x2="282" y1={barY(unloadedOutput)} y2={barY(unloadedOutput)} strokeWidth="2" strokeDasharray="4 3" className="stroke-base-content" />}
        <text x="286" y={barY(input) + 4} fontSize="12" className="fill-base-content">{input} V</text>
        <text x="286" y={labelY} fontSize="12" fontWeight="700" className="fill-base-content">{output.toFixed(2)} V</text>
        <text x="286" y={BAR_BOTTOM + 4} fontSize="12" className="fill-base-content/70">0 V</text>
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-2"><span className="h-3 w-5 rounded bg-warning/60" aria-hidden="true" />voltage across R1</span>
        <span className="flex items-center gap-2"><span className="h-3 w-5 rounded bg-secondary/60" aria-hidden="true" />output, across R2</span>
        {hasLoad && <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-base-content" aria-hidden="true" />output with nothing connected</span>}
      </div>
      <Slider label="Input voltage" value={input} display={`${input} V`} min={3} max={MAX_VOLTS} step={1} onChange={setInput} />
      <Slider label="R1 (upper)" value={upper} display={`${upper} kΩ`} min={1} max={20} step={1} onChange={setUpper} />
      <Slider label="R2 (lower)" value={lower} display={`${lower} kΩ`} min={1} max={20} step={1} onChange={setLower} />
      <Choices label="Device connected to the output" options={loads} value={load} onChange={setLoad} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Output voltage" value={`${output.toFixed(2)} V`}>{explain()}</Result>
      <div className="space-y-2 rounded-2xl bg-base-100 p-4 text-center text-sm tabular-nums">
        <div className="font-bold">With nothing connected</div>
        <div>input × R2 ÷ (R1 + R2)</div>
        <div>{input} × {lower} ÷ {upper + lower} = <strong>{unloadedOutput.toFixed(2)} V</strong></div>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-center text-sm">
        <Stat label="Lost to the device" value={`${drop.toFixed(2)} V`} />
        <Stat label="Current from the source" value={`${(sourceCurrent * 1000).toFixed(2)} mA`} />
      </dl>
      <p className="text-xs leading-5 text-base-content/60">1 kΩ is 1,000 Ω. The device is modeled as a plain resistor.</p>
    </div>
  </div>;
}

type Direction = 'charge' | 'discharge';

const directions: { id: Direction; label: string }[] = [
  { id: 'charge', label: 'Charge from 0 V' },
  { id: 'discharge', label: 'Discharge from 5 V' },
];

const chargeCapacitors = [
  { id: 1, label: '1 µF' },
  { id: 2, label: '2 µF' },
  { id: 5, label: '5 µF' },
];

const SOURCE_VOLTS = 5;
const WINDOW_MS = 1000;
const chargeX = (ms: number) => PLOT_LEFT + ms / WINDOW_MS * PLOT_WIDTH;
const chargeY = (volts: number) => 172 - volts / SOURCE_VOLTS * 146;

function ChargePanel() {
  const [direction, setDirection] = useState<Direction>('charge');
  const [kiloohms, setKiloohms] = useState(50);
  const [microfarads, setMicrofarads] = useState(2);
  const [time, setTime] = useState(0);

  const tau = Math.round(timeConstant(kiloohms * 1e3, microfarads * 1e-6) * 1000);
  const capacitorVolts = (ms: number) => {
    const share = settledShare(ms, tau);
    return SOURCE_VOLTS * (direction === 'charge' ? share : 1 - share);
  };
  const volts = capacitorVolts(time);
  const share = settledShare(time, tau);
  const resistorVolts = SOURCE_VOLTS * (1 - share);
  const microamps = current(resistorVolts, kiloohms * 1e3) * 1e6;
  const curve = Array.from({ length: 201 }, (_, index): Point => {
    const ms = index * WINDOW_MS / 200;
    return [chargeX(ms), chargeY(capacitorVolts(ms))];
  });

  const explain = () => {
    if (time === 0) return `The full ${SOURCE_VOLTS} V is across the resistor, so the current is at its largest.`;
    if (time === tau) return 'One time constant has passed. The change is 63% complete, whatever R and C are.';
    if (time >= 5 * tau) return 'At least five time constants have passed. The change is more than 99% complete.';
    return `${resistorVolts.toFixed(2)} V is left across the resistor. As this gap shrinks, the current falls and the change slows down.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 210" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="charge-title charge-description">
        <title id="charge-title">{`Capacitor voltage over one second with a time constant of ${tau} milliseconds`}</title>
        <desc id="charge-description">{`At ${time} milliseconds, the capacitor is at ${volts.toFixed(2)} volts. The curve is steep at first and then flattens.`}</desc>
        {[0, 1, 2, 3, 4, 5].map((tick) => <g key={tick}>
          <line x1={PLOT_LEFT} x2={PLOT_RIGHT} y1={chargeY(tick)} y2={chargeY(tick)} strokeWidth="1" className="stroke-base-content/20" />
          <text x={PLOT_LEFT - 6} y={chargeY(tick) + 4} textAnchor="end" fontSize="11" className="fill-base-content/70">{tick}</text>
        </g>)}
        {[0, 250, 500, 750].map((tick) => <text key={tick} x={chargeX(tick)} y="187" textAnchor="middle" fontSize="11" className="fill-base-content/70">{tick}</text>)}
        <text x={PLOT_RIGHT + 8} y="187" textAnchor="end" fontSize="11" className="fill-base-content/70">1000</text>
        <text x={(PLOT_LEFT + PLOT_RIGHT) / 2} y="203" textAnchor="middle" fontSize="11" className="fill-base-content/70">Time (ms)</text>
        <line x1={chargeX(tau)} x2={chargeX(tau)} y1="18" y2={chargeY(0)} strokeWidth="1.5" strokeDasharray="4 3" className="stroke-accent" />
        <text x={chargeX(tau)} y="13" textAnchor="middle" fontSize="11" className="fill-base-content">RC</text>
        <polyline points={toPoints(curve)} fill="none" strokeWidth="3" className="stroke-primary" />
        <circle cx={chargeX(time)} cy={chargeY(volts)} r="6" strokeWidth="1.5" className="fill-secondary stroke-base-100" />
      </svg>
      <p className="text-xs leading-5 text-base-content/70">The vertical scale is the capacitor voltage in V. The dashed line marks one time constant, RC.</p>
      <Choices label="Experiment" options={directions} value={direction} onChange={setDirection} />
      <Slider label="Resistance" value={kiloohms} display={`${kiloohms} kΩ`} min={10} max={100} step={10} onChange={setKiloohms} />
      <Choices label="Capacitance" options={chargeCapacitors} value={microfarads} onChange={setMicrofarads} />
      <Slider label="Time since the switch" value={time} display={`${time} ms`} min={0} max={WINDOW_MS} step={10} onChange={setTime} />
      <button type="button" className="btn btn-primary min-h-11 w-full normal-case" onClick={() => setTime(tau)}>Jump to one time constant</button>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Capacitor voltage" value={`${volts.toFixed(2)} V`}>{explain()}</Result>
      <div className="space-y-2 rounded-2xl bg-base-100 p-4 text-center text-sm tabular-nums">
        <div className="font-bold">Time constant</div>
        <div>R × C = {kiloohms} kΩ × {microfarads} µF = <strong>{tau} ms</strong></div>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-center text-sm">
        <Stat label="Change complete" value={`${(share * 100).toFixed(1)}%`} />
        <Stat label="Time constants passed" value={(time / tau).toFixed(1)} />
        <Stat label="Across the resistor" value={`${resistorVolts.toFixed(2)} V`} />
        <Stat label="Size of the current" value={`${microamps.toFixed(1)} µA`} />
      </dl>
      <p className="text-xs leading-5 text-base-content/60">1 kΩ × 1 µF is 1 ms. When the capacitor discharges, the current flows in the opposite direction.</p>
    </div>
  </div>;
}

const outputs: { id: FilterOutput; label: string }[] = [
  { id: 'capacitor', label: 'Across the capacitor' },
  { id: 'resistor', label: 'Across the resistor' },
];

const filterCapacitors = [
  { id: 10, label: '10 nF' },
  { id: 47, label: '47 nF' },
  { id: 100, label: '100 nF' },
];

const formatHertz = (hertz: number) => (hertz < 999.5 ? `${hertz.toFixed(0)} Hz` : `${(hertz / 1000).toFixed(2)} kHz`);

const MIN_LOG = Math.log10(20);
const MAX_LOG = Math.log10(20000);
const gainX = (hertz: number) => PLOT_LEFT + (Math.log10(hertz) - MIN_LOG) / (MAX_LOG - MIN_LOG) * PLOT_WIDTH;
const gainY = (gain: number) => 122 - gain * 100;
const waveX = (cycles: number) => PLOT_LEFT + cycles / 2 * PLOT_WIDTH;
const waveY = (volts: number) => 60 - volts * 46;

function FilterPanel() {
  const [output, setOutput] = useState<FilterOutput>('capacitor');
  const [kiloohms, setKiloohms] = useState(2);
  const [nanofarads, setNanofarads] = useState(100);
  const [hertz, setHertz] = useState(200);

  const cutoff = cutoffFrequency(kiloohms * 1e3, nanofarads * 1e-9);
  const { gain, lag } = filterResponse(hertz, cutoff, output);
  const reactance = capacitorReactance(hertz, nanofarads * 1e-9) / 1000;
  const shift = Math.round(Math.abs(lag) * 180 / Math.PI);

  const wave = (amplitude: number, delay: number) => toPoints(Array.from({ length: 121 }, (_, index): Point => {
    const cycles = index / 60;
    return [waveX(cycles), waveY(amplitude * Math.sin(2 * Math.PI * cycles - delay))];
  }));
  const gainCurve = Array.from({ length: 121 }, (_, index): Point => {
    const frequency = 10 ** (MIN_LOG + (MAX_LOG - MIN_LOG) * index / 120);
    return [gainX(frequency), gainY(filterResponse(frequency, cutoff, output).gain)];
  });

  const explain = () => {
    if (Math.abs(hertz / cutoff - 1) < 0.01) return 'This is the cutoff. The capacitor opposes the current as much as the resistor does, and 71% of the amplitude gets through.';
    if (output === 'capacitor') return hertz < cutoff
      ? 'Below the cutoff, the capacitor has time to follow the input, so most of the signal gets through.'
      : 'Above the cutoff, the input reverses before the capacitor can charge very far, so the output shrinks.';
    return hertz < cutoff
      ? 'Below the cutoff, the capacitor takes most of the voltage, so little is left across the resistor.'
      : 'Above the cutoff, the capacitor barely changes its voltage, so most of the signal is across the resistor.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 120" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="wave-title wave-description">
        <title id="wave-title">Two cycles of the input and output waves</title>
        <desc id="wave-description">{`The input is a 1 volt sine wave at ${formatHertz(hertz)}. The output has an amplitude of ${gain.toFixed(2)} volts and peaks ${shift} degrees ${lag >= 0 ? 'later' : 'earlier'}.`}</desc>
        {[1, 0, -1].map((tick) => <g key={tick}>
          <line x1={PLOT_LEFT} x2={PLOT_RIGHT} y1={waveY(tick)} y2={waveY(tick)} strokeWidth="1" className="stroke-base-content/20" />
          <text x={PLOT_LEFT - 6} y={waveY(tick) + 4} textAnchor="end" fontSize="11" className="fill-base-content/70">{tick < 0 ? '−1' : tick}</text>
        </g>)}
        <polyline points={wave(1, 0)} fill="none" strokeWidth="2" strokeDasharray="5 3" className="stroke-base-content/70" />
        <polyline points={wave(gain, lag)} fill="none" strokeWidth="3" className="stroke-primary" />
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-base-content/70" aria-hidden="true" />input (V)</span>
        <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-primary" aria-hidden="true" />output (V)</span>
      </div>
      <svg viewBox="0 0 340 166" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="gain-title gain-description">
        <title id="gain-title">Share of the amplitude that gets through at each frequency</title>
        <desc id="gain-description">{`The cutoff is at ${formatHertz(cutoff)}. ${output === 'capacitor' ? 'Low frequencies pass and high frequencies are reduced.' : 'High frequencies pass and low frequencies are reduced.'}`}</desc>
        {[0, 50, 100].map((tick) => <g key={tick}>
          <line x1={PLOT_LEFT} x2={PLOT_RIGHT} y1={gainY(tick / 100)} y2={gainY(tick / 100)} strokeWidth="1" className="stroke-base-content/20" />
          <text x={PLOT_LEFT - 4} y={gainY(tick / 100) + 4} textAnchor="end" fontSize="11" className="fill-base-content/70">{tick}%</text>
        </g>)}
        {[{ at: 20, label: '20' }, { at: 200, label: '200' }, { at: 2000, label: '2k' }, { at: 20000, label: '20k' }].map((tick) => <text key={tick.at} x={gainX(tick.at)} y="142" textAnchor="middle" fontSize="11" className="fill-base-content/70">{tick.label}</text>)}
        <text x={(PLOT_LEFT + PLOT_RIGHT) / 2} y="159" textAnchor="middle" fontSize="11" className="fill-base-content/70">Frequency (Hz, each step is × 10)</text>
        <line x1={gainX(cutoff)} x2={gainX(cutoff)} y1="16" y2={gainY(0)} strokeWidth="1.5" strokeDasharray="4 3" className="stroke-accent" />
        <text x={Math.min(gainX(cutoff), PLOT_RIGHT - 10)} y="12" textAnchor="middle" fontSize="11" className="fill-base-content">cutoff</text>
        <polyline points={toPoints(gainCurve)} fill="none" strokeWidth="3" className="stroke-primary" />
        <circle cx={gainX(hertz)} cy={gainY(gain)} r="6" strokeWidth="1.5" className="fill-secondary stroke-base-100" />
      </svg>
      <Choices label="Take the output" options={outputs} value={output} onChange={setOutput} />
      <Slider label="Input frequency" value={Math.log10(hertz)} display={formatHertz(hertz)} min={MIN_LOG} max={MAX_LOG} step={0.01} onChange={(next) => setHertz(10 ** next)} />
      <Slider label="Resistance" value={kiloohms} display={`${kiloohms} kΩ`} min={1} max={10} step={0.5} onChange={setKiloohms} />
      <Choices label="Capacitance" options={filterCapacitors} value={nanofarads} onChange={setNanofarads} />
      <button type="button" className="btn btn-primary min-h-11 w-full normal-case" onClick={() => setHertz(cutoff)}>Set the input to the cutoff</button>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Amplitude that gets through" value={`${(gain * 100).toFixed(0)}%`}>{explain()}</Result>
      <div className="space-y-2 rounded-2xl bg-base-100 p-4 text-center text-sm tabular-nums">
        <div className="font-bold">Cutoff frequency</div>
        <div>1 ÷ (2π × R × C) = <strong>{formatHertz(cutoff)}</strong></div>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-center text-sm">
        <Stat label="Resistance" value={`${kiloohms.toFixed(2)} kΩ`} />
        <Stat label="Capacitor reactance" value={`${reactance.toFixed(2)} kΩ`} />
        <Stat label="Time constant" value={`${(kiloohms * nanofarads / 1000).toFixed(3)} ms`} />
        <Stat label={lag >= 0 ? 'Output is late by' : 'Output is early by'} value={`${shift}°`} />
      </dl>
      <p className="text-xs leading-5 text-base-content/60">Reactance is how strongly the capacitor opposes a changing current. One full cycle is 360°. The wave graph always shows two cycles, so its time scale changes with the frequency.</p>
    </div>
  </div>;
}

type View = 'ohm' | 'divider' | 'charge' | 'filter';

const tabs: { id: View; label: string }[] = [
  { id: 'ohm', label: 'Drive a current' },
  { id: 'divider', label: 'Split a voltage' },
  { id: 'charge', label: 'Charge a capacitor' },
  { id: 'filter', label: 'Filter a signal' },
];

export default function DividerFilterLab() {
  const [view, setView] = useState<View>('ohm');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Circuit">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'ohm' && <OhmPanel />}
    {view === 'divider' && <DividerPanel />}
    {view === 'charge' && <ChargePanel />}
    {view === 'filter' && <FilterPanel />}
    <p className="text-xs leading-5 text-base-content/60">This model uses ideal parts and a source that never weakens. Real parts vary from their labels and change with temperature. Use these ideas only for low-voltage circuits, never for mains wiring.</p>
  </div>;
}
