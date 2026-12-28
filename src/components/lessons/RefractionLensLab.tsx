import { useState } from 'react';
import {
  criticalAngle,
  imageDistance,
  lensFocalLength,
  lensHalfThickness,
  magnification,
  refractedAngle,
  toRadians,
  traceLensRay,
} from '../../utils/optics';

type MaterialId = 'air' | 'water' | 'glass' | 'diamond';

const materials: Record<MaterialId, { label: string; index: number }> = {
  air: { label: 'Air', index: 1 },
  water: { label: 'Water', index: 1.33 },
  glass: { label: 'Glass', index: 1.5 },
  diamond: { label: 'Diamond', index: 2.42 },
};

const toOptions = (ids: MaterialId[]) => ids.map((id) => ({ id, label: materials[id].label }));

function Choices<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return <div>
    <div className="mb-2 text-sm">{label}</div>
    <div className={`grid grid-cols-2 gap-2 ${options.length === 4 ? 'sm:grid-cols-4' : ''}`} role="group" aria-label={label}>
      {options.map((option) => <button key={option.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${option.id === value ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={option.id === value} onClick={() => onChange(option.id)}>{option.label}</button>)}
    </div>
  </div>;
}

function Slider({ label, value, display, min, max, onChange }: { label: string; value: number; display: string; min: number; max: number; onChange: (next: number) => void }) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="shrink-0 font-bold tabular-nums">{display}</span></span>
    <input className="range range-primary range-sm" type="range" min={min} max={max} step={1} value={value} aria-valuetext={display} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-base-100 p-3"><dt className="text-xs">{label}</dt><dd className="mt-1 text-lg font-bold tabular-nums">{value}</dd></div>;
}

const RAY_X = 170;
const RAY_Y = 110;
const RAY_LENGTH = 100;
const FRONT_SPACING = 26;

// Short bars across a ray. They sit closer together where light is slower.
function Wavefronts({ x, y, index, className }: { x: number; y: number; index: number; className: string }) {
  const spacing = FRONT_SPACING / index;
  const count = Math.floor(RAY_LENGTH / spacing);
  return <>{Array.from({ length: count }, (_, step) => {
    const distance = (step + 0.5) * spacing;
    const centerX = RAY_X + x * distance;
    const centerY = RAY_Y + y * distance;
    return <line key={step} x1={centerX - y * 8} y1={centerY + x * 8} x2={centerX + y * 8} y2={centerY - x * 8} strokeWidth="1.5" className={className} />;
  })}</>;
}

function BoundaryPanel() {
  const [from, setFrom] = useState<MaterialId>('air');
  const [to, setTo] = useState<MaterialId>('water');
  const [angle, setAngle] = useState(45);

  const fromIndex = materials[from].index;
  const toIndex = materials[to].index;
  const refracted = refractedAngle(angle, fromIndex, toIndex);
  const critical = criticalAngle(fromIndex, toIndex);
  const isSame = from === to;
  const inX = Math.sin(toRadians(angle));
  const inY = Math.cos(toRadians(angle));
  const outX = refracted === null ? 0 : Math.sin(toRadians(refracted));
  const outY = refracted === null ? 0 : Math.cos(toRadians(refracted));
  const product = fromIndex * inX;

  const explain = () => {
    if (isSame) return 'Both sides are the same material, so the speed does not change and the ray goes straight.';
    if (refracted === null) return 'No angle can satisfy Snell’s law here, so no light gets through. All of it is reflected.';
    if (angle === 0) return 'The ray meets the surface head-on. Its speed changes, but its direction does not.';
    return toIndex > fromIndex
      ? 'Light is slower in the second material, so the ray bends toward the normal.'
      : 'Light is faster in the second material, so the ray bends away from the normal.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 220" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="optics-ray-title optics-ray-description">
        <title id="optics-ray-title">{`A light ray going from ${from} to ${to}`}</title>
        <desc id="optics-ray-description">{`The ray arrives at ${angle} degrees from the normal. ${refracted === null ? 'It is completely reflected.' : `It continues at ${refracted.toFixed(1)} degrees from the normal.`}`}</desc>
        <rect x="0" y={RAY_Y} width="340" height={220 - RAY_Y} className="fill-secondary/10" />
        <line x1="0" x2="340" y1={RAY_Y} y2={RAY_Y} strokeWidth="1.5" className="stroke-base-content/60" />
        <line x1={RAY_X} x2={RAY_X} y1="8" y2="212" strokeWidth="1" strokeDasharray="3 4" className="stroke-base-content/60" />
        <text x="332" y="18" textAnchor="end" fontSize="11" className="fill-base-content/70">{materials[from].label}, n = {fromIndex}</text>
        <text x="332" y="210" textAnchor="end" fontSize="11" className="fill-base-content/70">{materials[to].label}, n = {toIndex}</text>
        <text x="8" y="210" fontSize="11" className="fill-base-content/70">dashed line: normal</text>
        {!isSame && angle > 0 && <line x1={RAY_X} y1={RAY_Y} x2={RAY_X + inX * RAY_LENGTH} y2={RAY_Y - inY * RAY_LENGTH} strokeWidth={refracted === null ? 3 : 1.5} strokeDasharray={refracted === null ? undefined : '5 4'} className="stroke-accent" />}
        <line x1={RAY_X - inX * RAY_LENGTH} y1={RAY_Y - inY * RAY_LENGTH} x2={RAY_X} y2={RAY_Y} strokeWidth="3" className="stroke-primary" />
        <Wavefronts x={-inX} y={-inY} index={fromIndex} className="stroke-primary/60" />
        {refracted !== null && <>
          <line x1={RAY_X} y1={RAY_Y} x2={RAY_X + outX * RAY_LENGTH} y2={RAY_Y + outY * RAY_LENGTH} strokeWidth="3" className="stroke-secondary" />
          <Wavefronts x={outX} y={outY} index={toIndex} className="stroke-secondary/60" />
        </>}
        <circle cx={RAY_X} cy={RAY_Y} r="4" className="fill-base-content" />
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-primary" aria-hidden="true" />arriving</span>
        <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-secondary" aria-hidden="true" />refracted</span>
        <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-accent" aria-hidden="true" />reflected</span>
      </div>
      <Slider label="Angle from the normal" value={angle} display={`${angle}°`} min={0} max={85} onChange={setAngle} />
      <Choices label="Light starts in" options={toOptions(['air', 'water', 'glass', 'diamond'])} value={from} onChange={setFrom} />
      <Choices label="Light goes into" options={toOptions(['air', 'water', 'glass', 'diamond'])} value={to} onChange={setTo} />
      <button type="button" className="btn btn-outline min-h-11 w-full normal-case" onClick={() => { setFrom(to); setTo(from); }}>Swap the materials</button>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Refracted angle</div>
        <div className="mt-1 text-4xl font-black tabular-nums">{refracted === null ? 'none' : `${refracted.toFixed(1)}°`}</div>
        <p className="mt-2 min-h-16 text-sm leading-5">{explain()}</p>
      </div>
      <div className="space-y-2 rounded-2xl bg-base-100 p-4 text-center text-sm tabular-nums">
        <div className="font-bold">n × sin(angle) on each side</div>
        <div>{materials[from].label}: {fromIndex} × sin {angle}° = <strong>{product.toFixed(3)}</strong></div>
        <div>{refracted === null
          ? <>{materials[to].label}: at most {toIndex} × 1 = <strong>{toIndex.toFixed(3)}</strong></>
          : <>{materials[to].label}: {toIndex} × sin {refracted.toFixed(1)}° = <strong>{product.toFixed(3)}</strong></>}</div>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-center text-sm">
        <Stat label="Critical angle" value={critical === null ? 'none' : `${critical.toFixed(1)}°`} />
        <Stat label={`Light speed in ${to}`} value={`${Math.round(100 / toIndex)}%`} />
      </dl>
      <p className="text-xs leading-5 text-base-content/60">Speed is a share of the speed in empty space. The short bars are wavefronts: closer bars mean slower light. The drawing does not show how bright each ray is.</p>
    </div>
  </div>;
}

const LENS_WIDTH = 340;
const LENS_HEIGHT = 150;
const LENS_X = 48;
const LENS_Y = LENS_HEIGHT / 2;
const LENS_SCALE = 6;
const LENS_HALF_HEIGHT = 5;
const LENS_VIEW = (LENS_WIDTH - LENS_X) / LENS_SCALE;
const rayHeights = [-4.5, -3, -1.5, 0, 1.5, 3, 4.5];

function LensShapePanel() {
  const [lens, setLens] = useState<MaterialId>('glass');
  const [outside, setOutside] = useState<MaterialId>('air');
  const [radius, setRadius] = useState(20);

  const lensIndex = materials[lens].index;
  const outsideIndex = materials[outside].index;
  const focalLength = lensFocalLength(radius, lensIndex, outsideIndex);
  const isFlat = !Number.isFinite(focalLength);
  const focuses = !isFlat && focalLength > 0;
  const isInView = focuses && focalLength < LENS_VIEW;
  const xOf = (x: number) => LENS_X + x * LENS_SCALE;
  const yOf = (y: number) => LENS_Y - y * LENS_SCALE;
  const arc = radius * LENS_SCALE;
  const top = yOf(LENS_HALF_HEIGHT);
  const bottom = yOf(-LENS_HALF_HEIGHT);

  const explain = () => {
    if (isFlat) return 'The lens and its surroundings are the same material. Nothing bends, so the shape does not matter.';
    if (!focuses) return 'Light is faster inside this lens than outside. The same shape now spreads the rays apart.';
    if (!isInView) return 'The rays bend only a little. They meet beyond the right edge of the drawing.';
    return 'Each ray bends at both surfaces. Rays farther from the middle meet a steeper surface and bend more, so they come together.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox={`0 0 ${LENS_WIDTH} ${LENS_HEIGHT}`} className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="optics-lens-title optics-lens-description">
        <title id="optics-lens-title">{`Parallel rays passing through a lens made of ${lens}, surrounded by ${outside}`}</title>
        <desc id="optics-lens-description">{isFlat ? 'The rays go straight through.' : focuses ? `The rays come together about ${focalLength.toFixed(1)} centimeters behind the lens.` : 'The rays spread apart after the lens.'}</desc>
        <path d={`M ${LENS_X} ${top} A ${arc} ${arc} 0 0 1 ${LENS_X} ${bottom} A ${arc} ${arc} 0 0 1 ${LENS_X} ${top} Z`} strokeWidth="1.5" className="fill-secondary/25 stroke-secondary" />
        <line x1="0" x2={LENS_WIDTH} y1={LENS_Y} y2={LENS_Y} strokeWidth="0.8" strokeDasharray="3 4" className="stroke-base-content/60" />
        {rayHeights.map((height) => {
          const ray = traceLensRay(height, radius, LENS_HALF_HEIGHT, lensIndex, outsideIndex);
          if (!ray) return null;
          const endY = ray.exit[1] + ray.slope * (LENS_VIEW - ray.exit[0]);
          const points = [[-LENS_X / LENS_SCALE, height], ray.entry, ray.exit, [LENS_VIEW, endY]];
          return <polyline key={height} points={points.map(([x, y]) => `${xOf(x).toFixed(1)},${yOf(y).toFixed(1)}`).join(' ')} fill="none" strokeWidth="1.6" className="stroke-primary" />;
        })}
        {isInView && <>
          <circle cx={xOf(focalLength)} cy={LENS_Y} r="4.5" strokeWidth="1.5" className="fill-accent stroke-base-100" />
          <text x={Math.min(xOf(focalLength), LENS_WIDTH - 24)} y={LENS_HEIGHT - 10} textAnchor="middle" fontSize="11" className="fill-base-content/70">focus</text>
        </>}
      </svg>
      <Slider label="Radius of each curved surface" value={radius} display={`${radius} cm`} min={12} max={40} onChange={setRadius} />
      <p className="text-xs leading-5 text-base-content/60">A smaller radius means a more strongly curved surface. At this setting the lens is {(2 * lensHalfThickness(radius, LENS_HALF_HEIGHT)).toFixed(1)} cm thick in the middle.</p>
      <Choices label="The lens is made of" options={toOptions(['glass', 'air'])} value={lens} onChange={setLens} />
      <Choices label="Around the lens is" options={toOptions(['air', 'water'])} value={outside} onChange={setOutside} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Focal length</div>
        <div className="mt-1 text-4xl font-black tabular-nums">{isFlat ? 'none' : `${focalLength.toFixed(1).replace('-', '−')} cm`}</div>
        <p className="mt-2 min-h-16 text-sm leading-5">{explain()}</p>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-center text-sm">
        <Stat label="n of the lens" value={String(lensIndex)} />
        <Stat label="n around it" value={String(outsideIndex)} />
      </dl>
      <p className="text-xs leading-5 text-base-content/60">Every ray here is calculated with Snell’s law at both surfaces. The focal length is the thin-lens value, for rays close to the middle. Look closely: rays near the edge cross a little sooner. A negative focal length means that the lens spreads light. An “air” lens is a pocket of air with a thin clear shell.</p>
    </div>
  </div>;
}

const IMAGE_WIDTH = 340;
const IMAGE_HEIGHT = 220;
const IMAGE_X = IMAGE_WIDTH / 2;
const IMAGE_Y = IMAGE_HEIGHT / 2;
const IMAGE_X_SCALE = 2.6;
const IMAGE_Y_SCALE = 5;
const OBJECT_HEIGHT = 4;
const IMAGE_LENS_HALF_HEIGHT = 8;
const IMAGE_VIEW = IMAGE_X / IMAGE_X_SCALE;
const lensPoints = [-7, -3.5, 0, 3.5, 7];

function Arrow({ x, height, className }: { x: number; height: number; className: string }) {
  const tip = IMAGE_Y - height * IMAGE_Y_SCALE;
  const back = tip + Math.sign(height) * 6;
  return <g className={className} strokeWidth="3" fill="none">
    <line x1={x} x2={x} y1={IMAGE_Y} y2={tip} />
    <polyline points={`${x - 5},${back} ${x},${tip} ${x + 5},${back}`} />
  </g>;
}

function ImagePanel() {
  const [focalLength, setFocalLength] = useState(10);
  const [objectAt, setObjectAt] = useState(30);
  const [isCovered, setIsCovered] = useState(false);

  const image = imageDistance(focalLength, objectAt);
  const scale = magnification(focalLength, objectAt);
  const hasImage = Number.isFinite(image);
  const isReal = hasImage && image > 0;
  const imageHeight = OBJECT_HEIGHT * scale;
  const isInView = hasImage && Math.abs(image) < IMAGE_VIEW - 2 && Math.abs(imageHeight) * IMAGE_Y_SCALE < IMAGE_Y - 4;
  const xOf = (x: number) => IMAGE_X + x * IMAGE_X_SCALE;
  const yOf = (y: number) => IMAGE_Y - y * IMAGE_Y_SCALE;
  const openPoints = lensPoints.filter((point) => !isCovered || point <= 0);

  const explain = () => {
    if (!hasImage) return 'The object is exactly at the focus. The rays leave the lens parallel, so they never meet.';
    const place = isInView ? '' : ' It is outside the drawing.';
    if (!isReal) return `The rays spread apart after the lens. They only seem to come from an image on the object’s side, so a screen cannot catch it.${place}`;
    return `The rays meet behind the lens. A screen placed there shows a sharp, upside-down image.${place}`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox={`0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}`} className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="optics-image-title optics-image-description">
        <title id="optics-image-title">{`An object ${objectAt} cm in front of a lens with a focal length of ${focalLength} cm`}</title>
        <desc id="optics-image-description">{!hasImage ? 'No image forms.' : `A ${isReal ? 'real, upside-down' : 'virtual, upright'} image forms ${Math.abs(image).toFixed(1)} centimeters from the lens, ${isReal ? 'behind it' : 'on the same side as the object'}.`}</desc>
        <line x1="0" x2={IMAGE_WIDTH} y1={IMAGE_Y} y2={IMAGE_Y} strokeWidth="0.8" className="stroke-base-content/60" />
        <ellipse cx={IMAGE_X} cy={IMAGE_Y} rx="6" ry={IMAGE_LENS_HALF_HEIGHT * IMAGE_Y_SCALE} strokeWidth="1.5" className="fill-secondary/25 stroke-secondary" />
        {openPoints.map((point) => {
          const outSlope = (point - OBJECT_HEIGHT) / objectAt - point / focalLength;
          return <g key={point}>
            <polyline points={`${xOf(-objectAt)},${yOf(OBJECT_HEIGHT)} ${IMAGE_X},${yOf(point)} ${IMAGE_WIDTH},${yOf(point + outSlope * IMAGE_VIEW)}`} fill="none" strokeWidth="1.3" className="stroke-primary" />
            {hasImage && !isReal && <line x1={IMAGE_X} y1={yOf(point)} x2={xOf(image)} y2={yOf(imageHeight)} strokeWidth="1" strokeDasharray="4 4" className="stroke-primary/60" />}
          </g>;
        })}
        {isCovered && <rect x={IMAGE_X - 9} y={yOf(IMAGE_LENS_HALF_HEIGHT) - 2} width="9" height={IMAGE_LENS_HALF_HEIGHT * IMAGE_Y_SCALE} className="fill-base-content" />}
        {[-focalLength, focalLength].map((x) => <g key={x}>
          <circle cx={xOf(x)} cy={IMAGE_Y} r="3" className="fill-base-content" />
          <text x={xOf(x)} y={IMAGE_Y + 15} textAnchor="middle" fontSize="11" className="fill-base-content/70">F</text>
        </g>)}
        <Arrow x={xOf(-objectAt)} height={OBJECT_HEIGHT} className="stroke-base-content" />
        {isInView && <Arrow x={xOf(image)} height={imageHeight} className="stroke-accent" />}
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-base-content" aria-hidden="true" />object</span>
        <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-accent" aria-hidden="true" />image</span>
        <span>F: focus</span>
      </div>
      <Slider label="Object distance" value={objectAt} display={`${objectAt} cm`} min={5} max={60} onChange={setObjectAt} />
      <Slider label="Focal length of the lens" value={focalLength} display={`${focalLength} cm`} min={8} max={20} onChange={setFocalLength} />
      <button type="button" className={`btn min-h-11 w-full normal-case ${isCovered ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={isCovered} onClick={() => setIsCovered(!isCovered)}>Cover the top half of the lens</button>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <div className="text-center" role="status" aria-live="polite">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">Image</div>
        <div className="mt-1 text-3xl font-black">{!hasImage ? 'none' : isReal ? 'real' : 'virtual'}</div>
        <p className="mt-2 min-h-20 text-sm leading-5">{explain()}{isCovered && hasImage ? ' Half of the light is blocked, so the image is dimmer, but it is still complete.' : ''}</p>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-center text-sm">
        <Stat label="Distance from the lens" value={hasImage ? `${Math.abs(image).toFixed(1)} cm` : '—'} />
        <Stat label="Size compared with object" value={hasImage ? `${Math.abs(scale).toFixed(2)}×` : '—'} />
        <Stat label="Side of the lens" value={!hasImage ? '—' : isReal ? 'far side' : 'object side'} />
        <Stat label="Direction" value={!hasImage ? '—' : isReal ? 'upside down' : 'upright'} />
      </dl>
      <p className="text-xs leading-5 text-base-content/60">The rays shown all leave the tip of the object. This panel uses an ideal thin lens, so they bend once, at its center line. Heights are stretched to make the drawing easier to read.</p>
    </div>
  </div>;
}

type View = 'boundary' | 'lens' | 'image';

const tabs: { id: View; label: string }[] = [
  { id: 'boundary', label: 'Bend a ray' },
  { id: 'lens', label: 'Shape a lens' },
  { id: 'image', label: 'Form an image' },
];

export default function RefractionLensLab() {
  const [view, setView] = useState<View>('boundary');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'boundary' && <BoundaryPanel />}
    {view === 'lens' && <LensShapePanel />}
    {view === 'image' && <ImagePanel />}
    <p className="text-xs leading-5 text-base-content/60">This model uses light of one color and typical values of n. Real values change a little with color and temperature.</p>
  </div>;
}
