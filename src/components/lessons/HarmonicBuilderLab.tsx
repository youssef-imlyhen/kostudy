import { useEffect, useMemo, useRef, useState } from 'react';

type WebkitWindow = Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext };

interface Target {
  label: string;
  // Best strength of sin(2πnt) for harmonic n.
  strength: (n: number) => number;
  recipe: string;
  // Average of the squared height over one cycle.
  power: number;
  hasJumps: boolean;
  usesEven: boolean;
  // Corners of the drawn shape as [cycles, height].
  outline: [number, number][];
}

const targets: Target[] = [
  {
    label: 'Square', strength: (n) => (n % 2 ? 4 / (Math.PI * n) : 0), recipe: 'Odd harmonics only, with strength 1.27 ÷ n.', power: 1, hasJumps: true, usesEven: false,
    outline: [[-0.25, -1], [0, -1], [0, 1], [0.5, 1], [0.5, -1], [1, -1], [1, 1], [1.25, 1]],
  },
  {
    label: 'Sawtooth', strength: (n) => 2 / (Math.PI * n), recipe: 'Every harmonic, with strength 0.64 ÷ n.', power: 1 / 3, hasJumps: true, usesEven: true,
    outline: [[-0.25, -0.5], [0, -1], [0, 1], [1, -1], [1, 1], [1.25, 0.5]],
  },
  {
    label: 'Triangle', strength: (n) => (n % 2 ? (8 / (Math.PI * n) ** 2) * (n % 4 === 1 ? 1 : -1) : 0), recipe: 'Odd harmonics only, with strength 0.81 ÷ n² and every other one flipped.', power: 1 / 3, hasJumps: false, usesEven: false,
    outline: [[-0.25, -1], [0.25, 1], [0.75, -1], [1.25, 1]],
  },
];

const HAND_COUNT = 5;
const EMPTY_HAND = Array.from({ length: HAND_COUNT }, () => 0);
// The strength sliders move in steps of 0.05, so this is as close as they can always get.
const SLIDER_REACH = 0.025 + 1e-9;
const LIMITS = [1, 3, 5, 9, 19, 49];

const WIDTH = 360;
const HEIGHT = 230;
const CENTER_Y = 105;
const UNIT_Y = 50;
const START = -0.25;
const SPAN = 1.5;
const MOMENTS = Array.from({ length: 721 }, (_, index) => START + (index / 720) * SPAN);
const CYCLE_MOMENTS = Array.from({ length: 800 }, (_, index) => index / 800);

const BAR_WIDTH = 320;
const BAR_ZERO = 60;
const BAR_UNIT = 34;

const TONE_HERTZ = 220;
const TONE_GAIN = 0.12;

const toX = (cycles: number) => ((cycles - START) / SPAN) * WIDTH;
const toY = (height: number) => CENTER_Y - height * UNIT_Y;
const toPoints = (points: [number, number][]) => points.map(([cycles, height]) => `${toX(cycles).toFixed(2)},${toY(height).toFixed(2)}`).join(' ');

const addWaves = (strengths: number[], cycles: number) => strengths.reduce((sum, strength, index) => sum + strength * Math.sin(2 * Math.PI * (index + 1) * cycles), 0);
const findPeak = (strengths: number[]) => Math.max(...CYCLE_MOMENTS.map((cycles) => addWaves(strengths, cycles)));
const recipeUpTo = (target: Target, limit: number) => Array.from({ length: limit }, (_, index) => target.strength(index + 1));

// Average squared gap ÷ average squared height of the target. Different harmonics average out to
// zero when multiplied together, so each one adds its own separate term.
const findMismatch = (target: Target, strengths: number[]) => Math.max(0, 1 + strengths.reduce(
  (sum, strength, index) => sum + strength * strength - 2 * strength * target.strength(index + 1),
  0,
) / (2 * target.power));

const formatHeight = (value: number) => value.toFixed(2).replace('-0.00', '0.00').replace('-', '−');
const formatPercent = (value: number) => (value < 0.001 ? '< 0.1%' : `${(value * 100).toFixed(1)}%`);

export default function HarmonicBuilderLab() {
  const [targetIndex, setTargetIndex] = useState(0);
  const [followsRecipe, setFollowsRecipe] = useState(false);
  const [hand, setHand] = useState(EMPTY_HAND);
  const [limitIndex, setLimitIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<{ context: AudioContext; oscillator: OscillatorNode } | null>(null);

  const target = targets[targetIndex];
  const limit = LIMITS[limitIndex];
  const strengths = useMemo(() => (followsRecipe ? recipeUpTo(target, limit) : hand), [followsRecipe, target, limit, hand]);
  const wavePoints = useMemo(() => toPoints(MOMENTS.map((cycles) => [cycles, addWaves(strengths, cycles)])), [strengths]);
  const history = useMemo(() => LIMITS.map((size) => {
    const recipe = recipeUpTo(target, size);
    return { size, mismatch: findMismatch(target, recipe), peak: findPeak(recipe) };
  }), [target]);

  const mismatch = findMismatch(target, strengths);
  const isSilent = strengths.every((strength) => strength === 0);
  const isHandMatched = hand.every((strength, index) => Math.abs(strength - target.strength(index + 1)) <= SLIDER_REACH);
  const slots = Math.max(HAND_COUNT, strengths.length);
  const slotWidth = BAR_WIDTH / slots;

  useEffect(() => {
    const audio = audioRef.current;
    if (!playing || !audio) return;
    // Dividing by the peak keeps every mix at a similar, comfortable level.
    const scale = TONE_GAIN / Math.max(1, findPeak(strengths));
    const sines = new Float32Array([0, ...strengths.map((strength) => strength * scale)]);
    audio.oscillator.setPeriodicWave(audio.context.createPeriodicWave(new Float32Array(sines.length), sines, { disableNormalization: true }));
  }, [playing, strengths]);

  useEffect(() => () => { void audioRef.current?.context.close(); }, []);

  const toggleTone = () => {
    if (audioRef.current) {
      void audioRef.current.context.close();
      audioRef.current = null;
      setPlaying(false);
      return;
    }
    const AudioCtx = window.AudioContext || (window as WebkitWindow).webkitAudioContext;
    if (!AudioCtx) return;
    const context = new AudioCtx();
    const oscillator = context.createOscillator();
    oscillator.frequency.value = TONE_HERTZ;
    // Stay silent until the effect above loads the current mix.
    oscillator.setPeriodicWave(context.createPeriodicWave(new Float32Array(2), new Float32Array(2), { disableNormalization: true }));
    oscillator.connect(context.destination);
    oscillator.start();
    audioRef.current = { context, oscillator };
    setPlaying(true);
  };

  const chooseTarget = (index: number) => {
    setTargetIndex(index);
    setHand(EMPTY_HAND);
    setLimitIndex(0);
  };

  const changeStrength = (changed: number, value: number) => setHand((current) => current.map((strength, index) => (index === changed ? value : strength)));

  const describeHand = () => {
    if (isSilent) return 'A flat line misses the whole shape. Start with harmonic 1.';
    if (isHandMatched) return 'This is as close as these five sliders can get. The rest of the shape needs faster harmonics, so try “Follow the recipe”.';
    if (mismatch > 1) return 'This is further from the shape than a flat line. At least one harmonic is too strong or points the wrong way.';
    if (!target.usesEven && (hand[1] !== 0 || hand[3] !== 0)) return 'Watch the mismatch as you move harmonics 2 and 4 back to 0. Does this shape need them?';
    return 'Move one slider at a time and stop where the mismatch is lowest. Then try the next one.';
  };

  const describeRecipe = () => {
    if (!target.hasJumps) {
      return limit === 1
        ? 'One sine is already close, because this shape has no jumps.'
        : 'Only the corners were left to sharpen. With no jump to climb, no spike appears.';
    }
    if (limit === 1) return 'One sine repeats at the right rate, but it is too smooth. Add faster harmonics.';
    return limit < 19
      ? 'Each step makes the jumps steeper and the ripples finer.'
      : 'The wave now follows the shape closely, except beside each jump. The spike there gets narrower, but it does not fade away.';
  };

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Target shape">
      {targets.map((item, index) => <button key={item.label} type="button" className={`btn min-h-11 px-2 text-sm normal-case ${index === targetIndex ? 'btn-primary' : 'btn-outline'}`} aria-pressed={index === targetIndex} onClick={() => chooseTarget(index)}>{item.label}</button>)}
    </div>
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="How to build the wave">
      <button type="button" className={`btn min-h-11 px-2 text-sm normal-case ${followsRecipe ? 'btn-outline' : 'btn-secondary'}`} aria-pressed={!followsRecipe} onClick={() => setFollowsRecipe(false)}>Build by hand</button>
      <button type="button" className={`btn min-h-11 px-2 text-sm normal-case ${followsRecipe ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={followsRecipe} onClick={() => setFollowsRecipe(true)}>Follow the recipe</button>
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="mx-auto w-full max-w-lg rounded-xl bg-base-100" role="img" aria-labelledby="harmonic-wave-title harmonic-wave-description">
          <title id="harmonic-wave-title">{`A ${target.label.toLowerCase()} wave and the sum of ${followsRecipe ? `its harmonics up to number ${limit}` : 'your five harmonics'}`}</title>
          <desc id="harmonic-wave-description">{`One and a half cycles are shown. The mismatch between the sum and the target is ${formatPercent(mismatch)}.`}</desc>
          <g strokeWidth="0.8" className="stroke-base-content/15">
            {[-1, 0, 1].map((height) => <line key={height} x1="0" y1={toY(height)} x2={WIDTH} y2={toY(height)} />)}
            {[0, 0.5, 1].map((cycles) => <line key={cycles} x1={toX(cycles)} y1="0" x2={toX(cycles)} y2={HEIGHT - 22} />)}
          </g>
          {!followsRecipe && hand.map((strength, index) => strength !== 0 && <polyline key={index} points={toPoints(MOMENTS.map((cycles) => [cycles, strength * Math.sin(2 * Math.PI * (index + 1) * cycles)]))} fill="none" strokeWidth="1" className="stroke-base-content/40" />)}
          <polyline points={toPoints(target.outline)} fill="none" strokeWidth="2" strokeDasharray="7 4" className="stroke-secondary" />
          <polyline points={wavePoints} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-primary" />
          <g fontSize="11" fontWeight="700" textAnchor="middle" className="fill-base-content/70">
            <text x={toX(0)} y={HEIGHT - 8}>0</text>
            <text x={toX(0.5)} y={HEIGHT - 8}>½ cycle</text>
            <text x={toX(1)} y={HEIGHT - 8}>1 cycle</text>
          </g>
        </svg>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <span className="font-bold text-secondary">Dashed: the target</span>
          <span className="font-bold text-primary">Thick: the sum</span>
          {!followsRecipe && <span className="font-bold text-base-content/60">Thin: each sine</span>}
        </div>

        {followsRecipe
          ? <label className="block space-y-2">
            <span className="flex justify-between text-sm"><span>Use harmonics up to</span><span className="font-bold">number {limit}</span></span>
            <input className="range range-accent range-sm" type="range" min="0" max={LIMITS.length - 1} step="1" value={limitIndex} aria-valuetext={`Harmonics up to number ${limit}`} onChange={(event) => setLimitIndex(Number(event.target.value))} />
          </label>
          : <div className="space-y-3">
            {hand.map((strength, index) => <label key={index} className="block space-y-1">
              <span className="flex justify-between text-sm"><span>Harmonic {index + 1}</span><span className="font-bold tabular-nums">{formatHeight(strength)}</span></span>
              <input className="range range-primary range-sm" type="range" min="-1.5" max="1.5" step="0.05" value={strength} aria-valuetext={`Strength ${formatHeight(strength)}`} onChange={(event) => changeStrength(index, Number(event.target.value))} />
            </label>)}
            <button type="button" className="btn btn-outline min-h-11 w-full normal-case" disabled={isSilent} onClick={() => setHand(EMPTY_HAND)}>Set all to 0</button>
          </div>}
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-3 sm:p-5">
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">Mismatch</div>
          <div className="mt-2 text-4xl font-black tabular-nums">{formatPercent(mismatch)}</div>
          <p className="mt-3 min-h-16 text-sm leading-5">{followsRecipe ? describeRecipe() : describeHand()}</p>
        </div>

        <div className="space-y-2 rounded-2xl bg-base-100 px-2 py-3 sm:p-4">
          <div className="text-sm font-bold">Spectrum: strength of each harmonic</div>
          <svg viewBox={`0 0 ${BAR_WIDTH} 136`} className="mx-auto w-full max-w-md" role="img" aria-labelledby="harmonic-spectrum-title harmonic-spectrum-description">
            <title id="harmonic-spectrum-title">Bar chart of harmonic strengths</title>
            <desc id="harmonic-spectrum-description">{strengths.slice(0, 9).map((strength, index) => `Harmonic ${index + 1}: ${formatHeight(strength)}.`).join(' ')}</desc>
            {strengths.map((strength, index) => <rect key={index} x={(index + 0.2) * slotWidth} y={BAR_ZERO - Math.max(0, strength) * BAR_UNIT} width={slotWidth * 0.6} height={Math.abs(strength) * BAR_UNIT} className="fill-primary" />)}
            <line x1="0" y1={BAR_ZERO} x2={BAR_WIDTH} y2={BAR_ZERO} strokeWidth="1" className="stroke-base-content/40" />
            <g fontSize="12" fontWeight="700" textAnchor="middle" className="fill-base-content/70">
              {Array.from({ length: slots }, (_, index) => index + 1).filter((n) => slots <= 9 || n % 10 === 9).map((n) => <text key={n} x={Math.min((n - 0.5) * slotWidth, BAR_WIDTH - 8)} y="130">{n}</text>)}
            </g>
          </svg>
          {followsRecipe && <p className="text-xs leading-5">{target.recipe}</p>}
        </div>

        {followsRecipe && <div className="space-y-2 rounded-2xl bg-base-100 px-2 py-3 sm:p-4">
          <div className="text-sm font-bold">As you add harmonics</div>
          <table className="w-full text-right text-[11px] tabular-nums sm:text-xs">
            <thead><tr className="text-base-content/60"><th scope="col" className="py-1 text-left font-semibold">Up to</th><th scope="col" className="font-semibold">Mismatch</th><th scope="col" className="font-semibold">Highest point</th></tr></thead>
            <tbody>{history.slice(0, limitIndex + 1).map((row) => <tr key={row.size} className="border-t border-base-300"><th scope="row" className="py-1.5 text-left font-semibold">{row.size}</th><td>{formatPercent(row.mismatch)}</td><td className="font-bold">{formatHeight(row.peak)}</td></tr>)}</tbody>
          </table>
          <p className="text-xs leading-5 text-base-content/60">The target’s highest point is 1.00.</p>
        </div>}

        <button type="button" className="btn btn-outline min-h-11 w-full normal-case" aria-pressed={playing} onClick={toggleTone}>{playing ? 'Stop the tone' : 'Hear this wave'}</button>
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">Mismatch is the average squared gap between the sum and the target, compared with the average squared height of the target. A flat line scores 100%. A negative strength flips a sine upside down. The tone repeats {TONE_HERTZ} times per second, so start with your volume low.</p>
  </div>;
}
