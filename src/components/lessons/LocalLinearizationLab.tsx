import { useState } from 'react';

interface Curve {
  label: string;
  evaluate: (x: number) => number;
  // Returns undefined where the curve has no derivative.
  derivative: (x: number) => number | undefined;
  rule: string;
  minPoint: number;
  maxPoint: number;
  startPoint: number;
}

const curves: Curve[] = [
  { label: 'x²', evaluate: (x) => x * x, derivative: (x) => 2 * x, rule: 'f′(a) = 2a', minPoint: -1, maxPoint: 1, startPoint: 0.5 },
  { label: '√x', evaluate: (x) => Math.sqrt(x), derivative: (x) => 1 / (2 * Math.sqrt(x)), rule: 'f′(a) = 1 ÷ (2√a)', minPoint: 1, maxPoint: 4, startPoint: 4 },
  { label: 'sin x', evaluate: (x) => Math.sin(x), derivative: (x) => Math.cos(x), rule: 'f′(a) = cos a', minPoint: -3, maxPoint: 3, startPoint: 1 },
  { label: '|x|', evaluate: (x) => Math.abs(x), derivative: (x) => (x === 0 ? undefined : Math.sign(x)), rule: 'f′(a) = 1 right of 0, −1 left of 0', minPoint: -1, maxPoint: 1, startPoint: 0 },
];

// The picture always shows the nudge at the same size, so a smaller nudge means a closer zoom.
const NUDGES = [1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01];
const WIDTH = 320;
const HEIGHT = 240;
const CENTER_X = WIDTH / 2;
const CENTER_Y = HEIGHT / 2;
const NUDGE_PIXELS = 36;
const SAMPLE_PIXELS = Array.from({ length: WIDTH / 2 + 1 }, (_, index) => index * 2);
const GRID_STEPS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
const EXACT = 1e-9;
// The slope slider moves in steps of 0.05, so this is as close as it can always get.
const SLIDER_REACH = 0.025 + EXACT;

const withMinus = (text: string) => text.replace('-', '−');
const formatValue = (value: number, decimals = 6) => {
  const rounded = Number(value.toFixed(decimals));
  return rounded === 0 ? '0' : withMinus(String(rounded));
};
// Misses can be tiny, so keep three significant digits instead of a fixed number of decimals.
const formatMiss = (value: number) => {
  if (value < 1e-12) return '0';
  return value < 1e-6 ? '< 0.000001' : String(Number(value.toPrecision(3)));
};

const compareAt = (curve: Curve, point: number, slope: number, offset: number) => {
  const actual = curve.evaluate(point + offset);
  const predicted = curve.evaluate(point) + slope * offset;
  return { actual, predicted, miss: Math.abs(actual - predicted) };
};

const largestMiss = (curve: Curve, point: number, slope: number, nudge: number) => Math.max(
  compareAt(curve, point, slope, -nudge).miss,
  compareAt(curve, point, slope, nudge).miss,
);

export default function LocalLinearizationLab() {
  const [curveIndex, setCurveIndex] = useState(0);
  const [point, setPoint] = useState(curves[0].startPoint);
  const [guess, setGuess] = useState(0);
  const [followsDerivative, setFollowsDerivative] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(0);

  const curve = curves[curveIndex];
  const derivative = curve.derivative(point);
  const isCorner = derivative === undefined;
  const slope = followsDerivative && derivative !== undefined ? derivative : guess;
  const isMatched = derivative !== undefined && Math.abs(slope - derivative) < EXACT;
  const nudge = NUDGES[zoomIndex];
  const zoom = Math.round(1 / nudge);
  const height = curve.evaluate(point);
  const left = compareAt(curve, point, slope, -nudge);
  const right = compareAt(curve, point, slope, nudge);
  const miss = Math.max(left.miss, right.miss);
  const ratio = miss / nudge;

  const toScreenY = (value: number) => CENTER_Y - ((value - height) / nudge) * NUDGE_PIXELS;
  const curvePoints = SAMPLE_PIXELS
    .map((pixel) => ({ pixel, value: curve.evaluate(point + ((pixel - CENTER_X) / NUDGE_PIXELS) * nudge) }))
    .filter(({ value }) => Number.isFinite(value))
    .map(({ pixel, value }) => `${pixel},${toScreenY(value).toFixed(2)}`)
    .join(' ');
  const sides = [
    { label: 'Left', x: CENTER_X - NUDGE_PIXELS, ...left },
    { label: 'Right', x: CENTER_X + NUDGE_PIXELS, ...right },
  ];

  const chooseCurve = (index: number) => {
    setCurveIndex(index);
    setPoint(curves[index].startPoint);
    setGuess(0);
    setFollowsDerivative(false);
    setZoomIndex(0);
  };

  const changeSlope = (value: number) => {
    setGuess(value);
    setFollowsDerivative(false);
  };

  const describeFit = () => {
    if (isCorner) {
      return zoomIndex < 3
        ? 'Try any slope you like, then zoom in. Can one line match both sides?'
        : 'The corner looks the same at every zoom. A line can match one side or the other, never both, so there is no derivative here.';
    }
    if (isMatched && miss < 1e-12) return 'This slope is the derivative. The curve is perfectly straight here, so the line does not miss at all.';
    if (isMatched) {
      return zoomIndex < 3
        ? 'This slope is the derivative. Zoom in and watch the curve settle onto the line.'
        : 'This slope is the derivative. The miss is tiny even compared with the nudge, so the curve and the line look the same.';
    }
    if (derivative !== undefined && Math.abs(slope - derivative) <= SLIDER_REACH) return 'Very close. The slider cannot reach the exact slope here, so press “Use the derivative” to see the last bit of miss ÷ Δx fade.';
    return zoomIndex < 3
      ? 'From far away it is hard to judge a slope. Zoom in, then adjust the line.'
      : 'The curve now looks nearly straight, but it is tilted differently from your line. Adjust the slope to close the gap.';
  };

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-4 gap-2" role="group" aria-label="Curve">
      {curves.map((item, index) => <button key={item.label} type="button" className={`btn min-h-11 px-2 text-sm normal-case ${index === curveIndex ? 'btn-primary' : 'btn-outline'}`} aria-pressed={index === curveIndex} onClick={() => chooseCurve(index)}>{item.label}</button>)}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="mx-auto w-full max-w-lg rounded-xl bg-base-100" role="img" aria-labelledby="linearization-title linearization-description">
          <title id="linearization-title">{`The curve ${curve.label} and a straight line through one of its points, zoomed in ${zoom} times`}</title>
          <desc id="linearization-description">{`The point is at x = ${formatValue(point)}. The line has slope ${formatValue(slope, 3)}. At a distance of ${nudge}, the line misses the curve by ${formatMiss(left.miss)} on the left and ${formatMiss(right.miss)} on the right.`}</desc>
          {GRID_STEPS.map((step) => <g key={step} strokeWidth="0.8" className="stroke-base-content/10">
            <line x1={CENTER_X + step * NUDGE_PIXELS} y1="0" x2={CENTER_X + step * NUDGE_PIXELS} y2={HEIGHT} />
            <line x1="0" y1={CENTER_Y + step * NUDGE_PIXELS} x2={WIDTH} y2={CENTER_Y + step * NUDGE_PIXELS} />
          </g>)}
          <polyline points={curvePoints} fill="none" strokeWidth="3.5" strokeLinejoin="round" className="stroke-primary" />
          <line x1="0" y1={CENTER_Y + slope * CENTER_X} x2={WIDTH} y2={CENTER_Y - slope * CENTER_X} strokeWidth="2" strokeDasharray="7 4" className="stroke-secondary" />
          {sides.map((side) => <g key={side.label}>
            <line x1={side.x} y1={toScreenY(side.actual)} x2={side.x} y2={toScreenY(side.predicted)} strokeWidth="4" className="stroke-error" />
            <circle cx={side.x} cy={toScreenY(side.actual)} r="4" className="fill-primary" />
            <circle cx={side.x} cy={toScreenY(side.predicted)} r="3" className="fill-secondary" />
          </g>)}
          <circle cx={CENTER_X} cy={CENTER_Y} r="5" strokeWidth="2" className="fill-base-100 stroke-base-content" />
          <g fontSize="11" fontWeight="700" textAnchor="middle" className="fill-base-content/70">
            <text x={CENTER_X - NUDGE_PIXELS} y={HEIGHT - 8}>a − Δx</text>
            <text x={CENTER_X} y={HEIGHT - 8}>a</text>
            <text x={CENTER_X + NUDGE_PIXELS} y={HEIGHT - 8}>a + Δx</text>
          </g>
        </svg>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <span className="font-bold text-primary">Solid: the curve</span>
          <span className="font-bold text-secondary">Dashed: your line</span>
          <span className="font-bold text-error">Bars: the miss</span>
        </div>
        <label className="block space-y-2">
          <span className="flex justify-between text-sm"><span>Zoom</span><span className="font-bold">{zoom}× (Δx = {nudge})</span></span>
          <input className="range range-accent range-sm" type="range" min="0" max={NUDGES.length - 1} step="1" value={zoomIndex} aria-valuetext={`${zoom} times, nudge ${nudge}`} onChange={(event) => setZoomIndex(Number(event.target.value))} />
        </label>
        <label className="block space-y-2">
          <span className="flex justify-between text-sm"><span>Slope of your line</span><span className="font-bold">{formatValue(slope, 3)}</span></span>
          <input className="range range-secondary range-sm" type="range" min="-2.5" max="2.5" step="0.05" value={slope} aria-valuetext={formatValue(slope, 3)} onChange={(event) => changeSlope(Number(event.target.value))} />
        </label>
        <label className="block space-y-2">
          <span className="flex justify-between text-sm"><span>Point a</span><span className="font-bold">{formatValue(point)}</span></span>
          <input className="range range-primary range-sm" type="range" min={curve.minPoint} max={curve.maxPoint} step="0.1" value={point} aria-valuetext={formatValue(point)} onChange={(event) => setPoint(Number(event.target.value))} />
        </label>
        <p className="text-xs leading-5 text-base-content/60">Each grid square is Δx wide and Δx tall, so zooming never changes how steep anything looks.</p>
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-3 sm:p-5">
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">Miss ÷ Δx</div>
          <div className="mt-2 text-4xl font-black tabular-nums">{formatMiss(ratio)}</div>
          <p className="mt-3 min-h-16 text-sm leading-5">{describeFit()}</p>
        </div>
        <div className="space-y-2 rounded-2xl bg-base-100 px-2 py-3 sm:p-4">
          <div className="text-sm font-bold">One nudge each way</div>
          <table className="w-full text-right text-[11px] tabular-nums sm:text-xs">
            <thead><tr className="text-base-content/60"><th scope="col" className="py-1 text-left font-semibold">Side</th><th scope="col" className="font-semibold">Curve</th><th scope="col" className="font-semibold">Line</th><th scope="col" className="font-semibold">Miss</th></tr></thead>
            <tbody>{sides.map((side) => <tr key={side.label} className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">{side.label}</th><td>{formatValue(side.actual, 5)}</td><td>{formatValue(side.predicted, 5)}</td><td className="font-bold">{formatMiss(side.miss)}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="space-y-2 rounded-2xl bg-base-100 px-2 py-3 sm:p-4">
          <div className="text-sm font-bold">As you zoom in</div>
          <table className="w-full text-right text-[11px] tabular-nums sm:text-xs">
            <thead><tr className="text-base-content/60"><th scope="col" className="py-1 text-left font-semibold">Δx</th><th scope="col" className="font-semibold">Larger miss</th><th scope="col" className="font-semibold">Miss ÷ Δx</th></tr></thead>
            <tbody>{NUDGES.slice(0, zoomIndex + 1).map((size) => {
              const sizeMiss = largestMiss(curve, point, slope, size);
              return <tr key={size} className="border-t border-base-300"><th scope="row" className="py-1.5 text-left font-semibold">{size}</th><td>{formatMiss(sizeMiss)}</td><td className="font-bold">{formatMiss(sizeMiss / size)}</td></tr>;
            })}</tbody>
          </table>
        </div>
        <button type="button" className="btn btn-outline min-h-11 w-full normal-case" disabled={isCorner || followsDerivative} onClick={() => setFollowsDerivative(true)}>{isCorner ? 'No derivative at this point' : 'Use the derivative'}</button>
        {followsDerivative && !isCorner && <p className="text-center text-sm">{curve.rule}, so the slope here is <strong>{formatValue(slope, 3)}</strong>.</p>}
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">“Miss” is the vertical distance between the line and the curve. The lab uses the larger of the two sides. Heights are rounded to five decimals, so a tiny miss can show even when they look equal. It only zooms to 100×, so it shows a pattern, not a proof. The next step gives the reason.</p>
  </div>;
}
