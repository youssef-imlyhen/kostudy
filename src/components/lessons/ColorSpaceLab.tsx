import { useState } from 'react';
import { Triple, WAVELENGTHS, coneSensitivity, eyeBrightness, hslToRgb, lampCones, lampsToRgb, rgbToHsl, toCss } from '../../utils/colorVision';

function Choices<T extends string | number>({ label, options, value = null, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  value?: T | null;
  onChange: (next: T) => void;
}) {
  return <div>
    <div className="mb-2 text-sm">{label}</div>
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => <button key={option.id} type="button" className={`btn h-auto min-h-11 flex-1 px-3 py-2 text-xs normal-case ${option.id === value ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={option.id === value} onClick={() => onChange(option.id)}>{option.label}</button>)}
    </div>
  </div>;
}

function Slider({ label, value, display, max, step, onChange }: { label: string; value: number; display: string; max: number; step: number; onChange: (next: number) => void }) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="shrink-0 font-bold tabular-nums">{display}</span></span>
    <input className="range range-primary range-sm" type="range" min={0} max={max} step={step} value={value} aria-valuetext={display} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}

function Result({ label, value, children }: { label: string; value: string; children: string }) {
  return <div className="text-center" role="status" aria-live="polite">
    <div className="text-xs font-bold uppercase tracking-wider text-primary">{label}</div>
    <div className="mt-1 text-2xl font-black tabular-nums sm:text-3xl">{value}</div>
    <p className="mt-2 min-h-16 text-sm leading-5">{children}</p>
  </div>;
}

function Answer({ isRight, answer, children }: { isRight: boolean; answer: string; children: string }) {
  return <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{isRight ? `Right: ${answer}.` : `The answer is ${answer}.`}</strong> {children}</p>;
}

function Facts({ caption, columns, rows }: { caption: string; columns: string[]; rows: { label: string; values: string[] }[] }) {
  return <table className="w-full rounded-2xl bg-base-100 text-sm">
    <caption className="mb-2 text-left text-sm font-bold">{caption}</caption>
    <thead className="text-xs"><tr>{columns.map((column, index) => <th key={column} scope="col" className={`px-2 pt-2 ${index === 0 ? 'text-left' : 'text-right'}`}>{column}</th>)}</tr></thead>
    <tbody>
      {rows.map((row) => <tr key={row.label}>
        <th scope="row" className="px-2 py-2 text-left font-normal">{row.label}</th>
        {row.values.map((value, index) => <td key={index} className="px-2 py-2 text-right font-bold tabular-nums">{value}</td>)}
      </tr>)}
    </tbody>
  </table>;
}

// Two colors that touch, so that even a small difference shows as an edge.
function Swatches({ items }: { items: { label: string; color: string | null }[] }) {
  return <div className="grid grid-cols-2">
    {items.map(({ label, color }, index) => <div key={label}>
      <div className={`flex h-20 items-center justify-center border border-base-300 text-2xl font-bold ${index === 0 ? 'rounded-l-2xl border-r-0' : 'rounded-r-2xl border-l-0'}`} style={color ? { background: color } : undefined}>{color ? null : '?'}</div>
      <div className="mt-1 text-center text-xs">{label}</div>
    </div>)}
  </div>;
}

const formatHsl = ([hue, saturation, lightness]: Triple) => `${hue}°, ${saturation}%, ${lightness}%`;

const CHANNELS = ['Red', 'Green', 'Blue'] as const;
const MATCH_DISTANCE = 15;

type Target = 'orange' | 'teal' | 'pink';

const targets: { id: Target; label: string; rgb: Triple }[] = [
  { id: 'orange', label: 'Orange', rgb: [255, 130, 0] },
  { id: 'teal', label: 'Teal', rgb: [0, 130, 130] },
  { id: 'pink', label: 'Pink', rgb: [255, 180, 205] },
];
const mixGuesses = ['Brown', 'Yellow', 'Black'].map((id) => ({ id, label: id }));

const apart = [{ x: 90, y: 95 }, { x: 250, y: 95 }, { x: 170, y: 130 }];
const together = [{ x: 142, y: 82 }, { x: 198, y: 82 }, { x: 170, y: 130 }];

function MixPanel() {
  const [guess, setGuess] = useState<string | null>(null);
  const [rgb, setRgb] = useState<Triple>([255, 255, 0]);
  const [targetId, setTargetId] = useState<Target>('orange');
  const hasGuessed = guess !== null;

  const target = targets.find(({ id }) => id === targetId) ?? targets[0];
  const isMatch = rgb.every((value, index) => Math.abs(value - target.rgb[index]) <= MATCH_DISTANCE);
  const spots = hasGuessed ? together : apart;

  const explain = () => {
    if (!hasGuessed) return 'A red and a green light shine on a black wall. Next, we move them so that they overlap.';
    if (isMatch) return `You matched ${target.label.toLowerCase()}. Its HSL values are ${formatHsl(rgbToHsl(target.rgb))}.`;
    if (Math.max(...rgb) === 0) return 'All lights are off, so the wall is black. Black is the absence of light.';
    if (Math.min(...rgb) === 255) return 'All three lights at full power make white.';
    if (rgb[0] === rgb[1] && rgb[1] === rgb[2]) return 'Three equal lights make gray. No color wins.';
    return 'Each light adds to the others. The area in the center is where all three overlap.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 200" className="w-full rounded-xl" role="img" aria-labelledby="color-mix-title color-mix-description">
        <title id="color-mix-title">Colored lights on a black wall</title>
        <desc id="color-mix-description">{hasGuessed ? `Red ${rgb[0]}, green ${rgb[1]}, and blue ${rgb[2]} overlap in the center.` : 'A red light and a green light, side by side. They do not overlap yet.'}</desc>
        <g style={{ isolation: 'isolate' }}>
          <rect width="340" height="200" fill="black" />
          {spots.map(({ x, y }, index) => (hasGuessed || index < 2) && <circle key={CHANNELS[index]} cx={x} cy={y} r="56" fill={toCss(rgb.map((value, channel) => (channel === index ? value : 0)) as Triple)} style={{ mixBlendMode: 'screen' }} />)}
        </g>
        {hasGuessed
          ? <>
            <text x="78" y="50" fontSize="13" fontWeight="700" textAnchor="end" fill="white">Red</text>
            <text x="262" y="50" fontSize="13" fontWeight="700" fill="white">Green</text>
            <text x="234" y="170" fontSize="13" fontWeight="700" fill="white">Blue</text>
          </>
          : <>
            <text x="90" y="175" fontSize="13" fontWeight="700" textAnchor="middle" fill="white">Red</text>
            <text x="250" y="175" fontSize="13" fontWeight="700" textAnchor="middle" fill="white">Green</text>
          </>}
      </svg>
      {hasGuessed && CHANNELS.map((channel, index) => <Slider key={channel} label={`${channel} light`} value={rgb[index]} display={`${rgb[index]}`} max={255} step={5} onChange={(next) => setRgb(rgb.map((value, other) => (other === index ? next : value)) as Triple)} />)}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={hasGuessed ? 'Your mix: red, green, blue' : 'Two lights'} value={hasGuessed ? rgb.join(', ') : 'Red and green'}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: what color appears where red and green light overlap?" options={mixGuesses} onChange={setGuess} />}
      {hasGuessed && <>
        <Answer isRight={guess === 'Yellow'} answer="yellow">Paint gets darker when you mix it, because each paint removes light. Lamps add light, so the mix gets brighter.</Answer>
        <Choices label="Now match a color with the three sliders" options={targets} value={targetId} onChange={setTargetId} />
        <Swatches items={[{ label: 'Your mix', color: toCss(rgb) }, { label: `Goal: ${target.label.toLowerCase()}`, color: toCss(target.rgb) }]} />
        <Facts caption="The same color in two systems" columns={['System', 'Your mix']} rows={[
          { label: 'Red, green, blue', values: [rgb.join(', ')] },
          { label: 'Hue, saturation, lightness', values: [formatHsl(rgbToHsl(rgb))] },
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">Each light goes from 0 (off) to 255 (full power). A match means that every light is within {MATCH_DISTANCE} of the goal.</p>
    </div>
  </div>;
}

const HUE_STEP = 15;
const HUE_CELLS = Array.from({ length: 360 / HUE_STEP }, (_, index) => index * HUE_STEP);
const CELL_WIDTH = 12;
const HUE_LEFT = 38;
const HUE_BASE = 130;
const HUE_HEIGHT = 105;
const hueX = (hue: number) => HUE_LEFT + (hue / HUE_STEP + 0.5) * CELL_WIDTH;
const hueY = (brightness: number) => HUE_BASE - brightness / 100 * HUE_HEIGHT;

const YELLOW = hslToRgb(60, 100, 50);
const BLUE = hslToRgb(240, 100, 50);
const brightnessGuesses = [
  { id: 1, label: 'The same' },
  { id: 2, label: 'About 2 times' },
  { id: 13, label: 'About 13 times' },
];

function DialPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [hue, setHue] = useState(60);
  const [saturation, setSaturation] = useState(100);
  const [lightness, setLightness] = useState(50);
  const hasGuessed = guess !== null;

  const rgb = hslToRgb(hue, saturation, lightness);
  const brightness = eyeBrightness(rgb);

  const explain = () => {
    if (!hasGuessed) return 'Both colors have saturation 100% and lightness 50%. Only the hue is different.';
    if (lightness === 0) return 'Lightness 0% is always black. Hue and saturation make no difference here.';
    if (lightness === 100) return 'Lightness 100% is always white. Hue and saturation make no difference here.';
    if (saturation === 0) return 'Without saturation there is only gray. You can turn the hue, and nothing happens.';
    return 'Turn only the hue. The HSL lightness stays the same, but the brightness for your eye goes up and down.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 186" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="color-dial-title color-dial-description">
        <title id="color-dial-title">Brightness for the eye at every hue</title>
        <desc id="color-dial-description">{hasGuessed ? `All bars have saturation ${saturation}% and lightness ${lightness}%. Your color, at hue ${hue} degrees, has a brightness of ${Math.round(brightness)}% of white.` : 'The brightness bars are hidden until you predict. A strip below shows all hues.'}</desc>
        {[0, 50, 100].map((tick) => <text key={tick} x="32" y={hueY(tick) + 4} fontSize="12" textAnchor="end" className="fill-base-content">{tick}</text>)}
        {hasGuessed
          ? HUE_CELLS.map((cell) => {
            const color = hslToRgb(cell, saturation, lightness);
            const top = hueY(eyeBrightness(color));
            return <rect key={cell} x={hueX(cell) - CELL_WIDTH / 2 + 1} y={top} width={CELL_WIDTH - 2} height={HUE_BASE - top} fill={toCss(color)} strokeOpacity="0.4" className="stroke-base-content" />;
          })
          : <text x="182" y="88" fontSize="24" fontWeight="700" textAnchor="middle" className="fill-secondary">?</text>}
        <line x1={HUE_LEFT} x2={HUE_LEFT + 288} y1={HUE_BASE} y2={HUE_BASE} className="stroke-base-content" strokeOpacity="0.5" />
        {HUE_CELLS.map((cell) => <rect key={cell} x={hueX(cell) - CELL_WIDTH / 2} y="135" width={CELL_WIDTH} height="12" fill={toCss(hslToRgb(cell, 100, 50))} />)}
        {hasGuessed && <path d={`M${hueX(hue)} 148 l5 8 h-10 z`} className="fill-base-content" />}
        {[0, 60, 120, 180, 240, 300].map((tick) => <text key={tick} x={hueX(tick)} y="169" fontSize="12" textAnchor="middle" className="fill-base-content">{`${tick}°`}</text>)}
        <text x="182" y="183" fontSize="12" textAnchor="middle" className="fill-base-content">Hue</text>
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Bar height: brightness for the eye, in percent of white. All bars share the same saturation and lightness.</p>
      {hasGuessed && <>
        <Slider label="Hue: which color?" value={hue} display={`${hue}°`} max={355} step={5} onChange={setHue} />
        <Slider label="Saturation: how strong?" value={saturation} display={`${saturation}%`} max={100} step={5} onChange={setSaturation} />
        <Slider label="Lightness: from black to white" value={lightness} display={`${lightness}%`} max={100} step={5} onChange={setLightness} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={hasGuessed ? 'Brightness for the eye' : 'Yellow and blue'} value={hasGuessed ? `${Math.round(brightness)}% of white` : 'Lightness 50%'}>{explain()}</Result>
      {!hasGuessed && <>
        <Swatches items={[{ label: 'Hue 60°', color: toCss(YELLOW) }, { label: 'Hue 240°', color: toCss(BLUE) }]} />
        <Choices label="Predict: how much brighter is this yellow for the eye than this blue, if you measure it?" options={brightnessGuesses} onChange={setGuess} />
      </>}
      {hasGuessed && <>
        <Answer isRight={guess === 13} answer="about 13 times">Pure yellow has 93% of the brightness of white, and pure blue only 7%. HSL calls both of them 50% light.</Answer>
        <div className="h-20 rounded-2xl border border-base-300" style={{ background: toCss(rgb) }} />
        <Facts caption="Your color" columns={['System', 'Values']} rows={[
          { label: 'Hue, saturation, lightness', values: [formatHsl([hue, saturation, lightness])] },
          { label: 'Red, green, blue', values: [rgb.join(', ')] },
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">Brightness here is relative luminance: the measured light, weighted by how strongly the eye reacts to it. A color with twice the value does not simply look twice as bright.</p>
    </div>
  </div>;
}

const CONES = [
  { name: 'L', dash: undefined, stroke: 'stroke-primary', fill: 'fill-primary' },
  { name: 'M', dash: '7 4', stroke: 'stroke-secondary', fill: 'fill-secondary' },
  { name: 'S', dash: '2 3', stroke: 'stroke-accent', fill: 'fill-accent' },
];
const YELLOW_NM = 575;
const RED_NM = 630;
const GREEN_NM = 550;
const EXPOSURE = 0.6;
const CONE_TOLERANCE = 2;
const yellowLamp = [{ nm: YELLOW_NM, power: 1 }];
const yellowCones = lampCones(yellowLamp);

const waveX = (nm: number) => 26 + (nm - 400) * 0.96;
const waveY = (sensitivity: number) => 130 - sensitivity;
const curvePaths = CONES.map((_, cone) => WAVELENGTHS.map((nm, index) => `${index === 0 ? 'M' : 'L'}${waveX(nm).toFixed(1)} ${waveY(coneSensitivity(nm)[cone]).toFixed(1)}`).join(' '));
const curvePeaks = [576, 547, 448];
const signalWidth = (signal: number) => signal / 150 * 270;

const matchGuesses = [
  { id: 'exact', label: 'Yes, exactly the same' },
  { id: 'close', label: 'Close, but never the same' },
  { id: 'never', label: 'No, you see red and green' },
];

function ConePanel() {
  const [guess, setGuess] = useState<string | null>(null);
  const [red, setRed] = useState(40);
  const [green, setGreen] = useState(40);
  const hasGuessed = guess !== null;

  const mix = [{ nm: RED_NM, power: red / 100 }, { nm: GREEN_NM, power: green / 100 }];
  const cones = lampCones(mix);
  const gaps = cones.map((signal, index) => signal - yellowCones[index]);
  const isMatch = gaps.every((gap) => Math.abs(gap) <= CONE_TOLERANCE);

  const explain = () => {
    if (!hasGuessed) return 'The left lamp sends out one wavelength, 575 nm, which looks yellow. The right side has only a red lamp and a green lamp.';
    if (isMatch) return 'All three cone types send the same signals for both sides. Your brain cannot tell them apart, although the light is different.';
    if (gaps[0] > CONE_TOLERANCE && gaps[1] > CONE_TOLERANCE) return 'L and M are both too high. The mix is too bright, so turn a lamp down.';
    if (gaps[0] < -CONE_TOLERANCE && gaps[1] < -CONE_TOLERANCE) return 'L and M are both too low. The mix is too dark, so turn a lamp up.';
    return 'One of the two signals is still off. Green light moves both L and M. Red light moves mostly L.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 170" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="cone-curve-title cone-curve-description">
        <title id="cone-curve-title">How strongly each cone type reacts to each wavelength</title>
        <desc id="cone-curve-description">S cones react most near 450 nanometers. M cones react most near 550 and L cones near 575, and their curves overlap a lot. Vertical lines mark the lamps at 550, 575, and 630 nanometers.</desc>
        {[GREEN_NM, YELLOW_NM, RED_NM].map((nm) => <line key={nm} x1={waveX(nm)} x2={waveX(nm)} y1="28" y2="130" strokeWidth="3" strokeOpacity="0.6" stroke={toCss(lampsToRgb([{ nm, power: 1 }], EXPOSURE))} />)}
        {CONES.map((cone, index) => <path key={cone.name} d={curvePaths[index]} fill="none" strokeWidth="2.5" strokeDasharray={cone.dash} className={cone.stroke} />)}
        {CONES.map((cone, index) => <text key={cone.name} x={waveX(curvePeaks[index])} y="22" fontSize="14" fontWeight="700" textAnchor="middle" className="fill-base-content">{cone.name}</text>)}
        <line x1={waveX(400)} x2={waveX(700)} y1="130" y2="130" className="stroke-base-content" strokeOpacity="0.5" />
        {[400, 450, 500, GREEN_NM, YELLOW_NM, RED_NM, 700].map((nm) => <text key={nm} x={waveX(nm)} y="146" fontSize="11" textAnchor="middle" className="fill-base-content">{nm}</text>)}
        <text x={waveX(550)} y="163" fontSize="12" textAnchor="middle" className="fill-base-content">Wavelength in nm</text>
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Curves: how strongly L, M, and S cones react. Vertical lines: the green, yellow, and red lamps.</p>
      {hasGuessed && <>
        <Slider label="Red lamp, 630 nm" value={red} display={`${red}%`} max={120} step={1} onChange={setRed} />
        <Slider label="Green lamp, 550 nm" value={green} display={`${green}%`} max={100} step={1} onChange={setGreen} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Two kinds of light" value={hasGuessed ? (isMatch ? 'A perfect match' : 'Not equal yet') : 'One lamp or two?'}>{explain()}</Result>
      <Swatches items={[{ label: 'Yellow lamp', color: toCss(lampsToRgb(yellowLamp, EXPOSURE)) }, { label: 'Red + green lamps', color: hasGuessed ? toCss(lampsToRgb(mix, EXPOSURE)) : null }]} />
      {!hasGuessed && <Choices label="Predict: can red and green light together look the same as the pure yellow light?" options={matchGuesses} onChange={setGuess} />}
      {hasGuessed && <>
        <Answer isRight={guess === 'exact'} answer="yes, exactly the same">Find the two lamp settings that do it. Watch the bars: both sides must give the same L and M signals.</Answer>
        <svg viewBox="0 0 340 118" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="cone-signal-title cone-signal-description">
          <title id="cone-signal-title">Cone signals from the red and green lamps, compared with the yellow lamp</title>
          <desc id="cone-signal-description">{CONES.map((cone, index) => `${cone.name}: ${Math.round(cones[index])}, goal ${Math.round(yellowCones[index])}`).join('. ')}</desc>
          {CONES.map((cone, index) => {
            const y = 12 + index * 34;
            const goal = 30 + signalWidth(yellowCones[index]);
            return <g key={cone.name}>
              <text x="14" y={y + 16} fontSize="14" fontWeight="700" textAnchor="middle" className="fill-base-content">{cone.name}</text>
              <rect x="30" y={y} width={signalWidth(cones[index])} height="22" className={cone.fill} />
              <line x1={goal} x2={goal} y1={y - 5} y2={y + 27} strokeWidth="3" className="stroke-base-content" />
            </g>;
          })}
        </svg>
        <Facts caption="Cone signals" columns={['Cone', 'Yellow lamp', 'Red + green']} rows={CONES.map((cone, index) => ({ label: cone.name, values: [`${Math.round(yellowCones[index])}`, `${Math.round(cones[index])}`] }))} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">Bars: your mix. Black or white lines: the yellow lamp. A signal of 100 is the most that a lamp at 100% can cause in that cone type. This is a model of an average eye, and your screen can only imitate pure wavelengths.</p>
    </div>
  </div>;
}

type View = 'mix' | 'dial' | 'cones';

const tabs: { id: View; label: string }[] = [
  { id: 'mix', label: 'Mix three lights' },
  { id: 'dial', label: 'Turn the hue' },
  { id: 'cones', label: 'Fool the cones' },
];

export default function ColorSpaceLab() {
  const [view, setView] = useState<View>('mix');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'mix' && <MixPanel />}
    {view === 'dial' && <DialPanel />}
    {view === 'cones' && <ConePanel />}
  </div>;
}
