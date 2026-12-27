import { useRef, useState, type PointerEvent } from 'react';

// Rows of the matrix: (a, b) and (c, d).
type Matrix = [number, number, number, number];
type Point = [number, number];

interface EigenLine {
  value: number;
  // Direction of the line in degrees, from 0 up to 180.
  angle: number;
}

interface EigenResult {
  kind: 'none' | 'lines' | 'every';
  lines: EigenLine[];
}

const CENTER = 120;
const REACH = 100;
const GRID_LINES = Array.from({ length: 17 }, (_, index) => index - 8);
// The slider moves in whole degrees, so half a degree always reaches the exact direction.
const SNAP_DEGREES = 0.5 + 1e-6;

const presets: { label: string; matrix: Matrix }[] = [
  { label: 'Stretch', matrix: [1, 1, 0.5, 1.5] },
  { label: 'Reflection', matrix: [0, 1, 1, 0] },
  { label: 'Shear', matrix: [1, 1, 0, 1] },
  { label: 'Quarter turn', matrix: [0, -1, 1, 0] },
];

const entryLabels = ['Row 1, column 1', 'Row 1, column 2', 'Row 2, column 1', 'Row 2, column 2'];

const toRadians = (degrees: number) => degrees * Math.PI / 180;
const toDegrees = (radians: number) => radians * 180 / Math.PI;
const unitVector = (degrees: number): Point => [Math.cos(toRadians(degrees)), Math.sin(toRadians(degrees))];
const apply = ([a, b, c, d]: Matrix, [x, y]: Point): Point => [a * x + b * y, c * x + d * y];
const determinantOf = ([a, b, c, d]: Matrix) => a * d - b * c;

const formatNumber = (value: number) => {
  const rounded = Number(value.toFixed(2));
  return rounded === 0 ? '0' : String(rounded).replace('-', '−');
};

const findEigenLines = ([a, b, c, d]: Matrix): EigenResult => {
  if (b === 0 && c === 0 && a === d) return { kind: 'every', lines: [] };
  const discriminant = (a - d) ** 2 + 4 * b * c;
  if (discriminant < 0) return { kind: 'none', lines: [] };
  const root = Math.sqrt(discriminant);
  const values = root === 0 ? [(a + d) / 2] : [(a + d + root) / 2, (a + d - root) / 2];
  const lines = values.map((value) => {
    // Each row of (A − λI)v = 0 gives a direction. One row can be all zeros, so use the longer one.
    const first: Point = [b, value - a];
    const second: Point = [value - d, c];
    const [x, y] = Math.hypot(...first) >= Math.hypot(...second) ? first : second;
    return { value, angle: (toDegrees(Math.atan2(y, x)) + 360) % 180 };
  });
  return { kind: 'lines', lines };
};

const lineGap = (first: number, second: number) => {
  const gap = Math.abs(first - second) % 180;
  return Math.min(gap, 180 - gap);
};

const findHit = (lines: EigenLine[], angle: number) => lines.findIndex((line) => lineGap(angle, line.angle) <= SNAP_DEGREES);

// The largest stretch over all directions. It keeps every image arrow inside the picture.
const largestStretch = (matrix: Matrix) => {
  const squares = matrix.reduce((sum, entry) => sum + entry * entry, 0);
  const determinant = determinantOf(matrix);
  return Math.sqrt((squares + Math.sqrt(Math.max(0, squares ** 2 - 4 * determinant ** 2))) / 2);
};

export default function EigenvectorLab() {
  const [matrix, setMatrix] = useState<Matrix>(presets[0].matrix);
  const [angle, setAngle] = useState(100);
  const [found, setFound] = useState<number[]>([]);
  const [isRevealed, setIsRevealed] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const eigen = findEigenLines(matrix);
  const hitIndex = findHit(eigen.lines, angle);
  const hit = hitIndex >= 0 ? eigen.lines[hitIndex] : undefined;
  // Use the exact eigen-direction when the slider is as close as it can get.
  const exactAngle = hit ? hit.angle + (lineGap(angle, hit.angle) < Math.abs(angle - hit.angle) - 1 ? 180 : 0) : angle;
  const input = unitVector(exactAngle);
  const output = apply(matrix, input);
  const stretch = Math.hypot(...output);
  const isCollapsed = stretch < 1e-9;
  const eigenvalue = eigen.kind === 'every' ? matrix[0] : hit?.value;
  const turn = isCollapsed ? 0 : toDegrees(Math.acos(Math.max(-1, Math.min(1, (input[0] * output[0] + input[1] * output[1]) / stretch))));
  const determinant = determinantOf(matrix);
  const shownLines = eigen.lines.filter((_, index) => isRevealed || found.includes(index));

  const scale = REACH / Math.max(2, largestStretch(matrix));
  const toScreen = ([x, y]: Point): Point => [CENTER + x * scale, CENTER - y * scale];
  const screenLine = (from: Point, to: Point) => {
    const [x1, y1] = toScreen(from);
    const [x2, y2] = toScreen(to);
    return { x1, y1, x2, y2 };
  };
  const labelPosition = (vector: Point, side: 1 | -1) => {
    const [x, y] = toScreen(vector);
    const length = Math.hypot(...vector) || 1;
    return { x: x - side * (vector[1] / length) * 14, y: y - side * (vector[0] / length) * 14 + 4 };
  };
  const circle = Array.from({ length: 73 }, (_, index) => unitVector(index * 5));
  const toPoints = (points: Point[]) => points.map((point) => toScreen(point).map((value) => value.toFixed(2)).join(',')).join(' ');
  // Labels go on the outer sides of the two arrows so they do not collide.
  const inputSide = input[0] * output[1] - input[1] * output[0] > 0 ? -1 : 1;
  const [handleX, handleY] = toScreen(input);

  const moveTo = (nextAngle: number) => {
    setAngle(nextAngle);
    const index = findHit(eigen.lines, nextAngle);
    if (index >= 0) setFound((current) => (current.includes(index) ? current : [...current, index]));
  };

  const changeMatrix = (next: Matrix) => {
    setMatrix(next);
    setIsRevealed(false);
    const index = findHit(findEigenLines(next).lines, angle);
    setFound(index >= 0 ? [index] : []);
  };

  const dragArrow = (event: PointerEvent<SVGCircleElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId) || !svgRef.current) return;
    const box = svgRef.current.getBoundingClientRect();
    const x = event.clientX - (box.left + box.width / 2);
    const y = box.top + box.height / 2 - event.clientY;
    moveTo((Math.round(toDegrees(Math.atan2(y, x))) + 360) % 360);
  };

  const describeArrow = () => {
    if (eigenvalue === undefined) return 'The image points along a different line, so v is not an eigenvector.';
    if (isCollapsed) return 'v lands on the origin. It is an eigenvector with eigenvalue 0.';
    const effect = eigenvalue < 0 ? 'It stays on its line but points the opposite way.' : 'It stays on its line and keeps its direction.';
    return `Same line. ${effect} The eigenvalue is ${formatNumber(eigenvalue)}.`;
  };

  const describeSearch = () => {
    if (!isRevealed && eigen.kind === 'every') return 'This direction works. Turn the arrow. Can you find one that does not?';
    if (!isRevealed) return found.length === 0 ? 'Nothing found yet. Turn the arrow until both arrows share one line.' : 'Is there another one? Keep turning, or show them all.';
    if (eigen.kind === 'every') return `Every direction works, with eigenvalue ${formatNumber(matrix[0])}. This matrix scales all arrows equally.`;
    if (eigen.kind === 'none') return 'There are none. This matrix turns every arrow off its line, so it has no real eigenvalues.';
    return eigen.lines.length === 1 ? 'There is only one line, and only one eigenvalue.' : 'There are two lines, each with its own eigenvalue.';
  };

  const describeArea = () => {
    if (determinant === 0) return 'Everything is flattened, so no area is left.';
    return `Area is multiplied by ${formatNumber(Math.abs(determinant))}${determinant < 0 ? ' and the shape is mirrored' : ''}.`;
  };

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Transformation">
      {presets.map((preset) => {
        const isActive = preset.matrix.every((entry, index) => entry === matrix[index]);
        return <button key={preset.label} type="button" className={`btn min-h-11 px-2 text-xs normal-case ${isActive ? 'btn-primary' : 'btn-outline'}`} aria-pressed={isActive} onClick={() => changeMatrix(preset.matrix)}>{preset.label}</button>;
      })}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <svg ref={svgRef} viewBox="0 0 240 240" className="mx-auto aspect-square w-full max-w-md rounded-xl bg-base-100" role="img" aria-labelledby="eigenvector-title eigenvector-description">
          <title id="eigenvector-title">An arrow v and its image Av</title>
          <desc id="eigenvector-description">{`v points at ${Math.round(exactAngle)} degrees with length 1. Av is at (${formatNumber(output[0])}, ${formatNumber(output[1])}) with length ${formatNumber(stretch)}. ${describeArrow()}`}</desc>
          <defs>
            <marker id="eigenvector-head-in" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" className="fill-primary" /></marker>
            <marker id="eigenvector-head-out" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" className="fill-secondary" /></marker>
          </defs>
          {GRID_LINES.map((position) => <g key={position} strokeWidth="0.8" className="stroke-secondary/25">
            <line {...screenLine(apply(matrix, [position, -8]), apply(matrix, [position, 8]))} />
            <line {...screenLine(apply(matrix, [-8, position]), apply(matrix, [8, position]))} />
          </g>)}
          <path d={`M0 ${CENTER}H240M${CENTER} 0V240`} strokeWidth="0.8" className="stroke-base-content/40" />
          <polygon points={toPoints(circle)} fill="none" strokeWidth="1.2" className="stroke-primary/60" />
          <polygon points={toPoints(circle.map((point) => apply(matrix, point)))} strokeWidth="1.2" className="fill-secondary/10 stroke-secondary/60" />
          {shownLines.map((line) => {
            const [x, y] = unitVector(line.angle);
            return <line key={line.value} x1={CENTER - x * 170} y1={CENTER + y * 170} x2={CENTER + x * 170} y2={CENTER - y * 170} strokeWidth="1.8" strokeDasharray="6 4" className="stroke-accent" />;
          })}
          {isCollapsed
            ? <circle cx={CENTER} cy={CENTER} r="5" className="fill-secondary" />
            : <line {...screenLine([0, 0], output)} strokeWidth="5" markerEnd="url(#eigenvector-head-out)" className="stroke-secondary" />}
          <line {...screenLine([0, 0], input)} strokeWidth="3" markerEnd="url(#eigenvector-head-in)" className="stroke-primary" />
          <text {...labelPosition(input, inputSide)} textAnchor="middle" fontSize="12" fontWeight="700" className="fill-primary">v</text>
          {!isCollapsed && <text {...labelPosition(output, inputSide === 1 ? -1 : 1)} textAnchor="middle" fontSize="12" fontWeight="700" className="fill-secondary">Av</text>}
          <circle cx={handleX} cy={handleY} r="16" fill="transparent" className="cursor-grab touch-none active:cursor-grabbing" onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)} onPointerMove={dragArrow} />
        </svg>
        <label className="block space-y-2">
          <span className="flex justify-between text-sm"><span>Direction of v</span><span className="font-bold">{angle}°</span></span>
          <input className="range range-primary range-sm" type="range" min="0" max="359" step="1" value={angle} aria-valuetext={`${angle} degrees`} onChange={(event) => moveTo(Number(event.target.value))} />
        </label>
        <p className="text-xs leading-5 text-base-content/60">Drag the tip of v or use the slider. The thin circle holds every possible v. The shaded shape is where the matrix sends that circle.</p>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">{eigenvalue === undefined ? 'Turned off its line' : 'Eigenvector'}</div>
          <div className="mt-2 text-4xl font-black">{eigenvalue === undefined ? `${formatNumber(turn)}°` : `λ = ${formatNumber(eigenvalue)}`}</div>
          <div className="mt-2 text-sm">Length: 1 → <strong>{formatNumber(stretch)}</strong></div>
          <p className="mt-3 min-h-16 text-sm leading-5">{describeArrow()}</p>
        </div>
        <div className="space-y-3 rounded-2xl bg-base-100 p-4">
          <div className="text-sm font-bold">Lines that stay put</div>
          {shownLines.length > 0 && <ul className="space-y-2 text-sm">{shownLines.map((line) => <li key={line.value} className="flex justify-between gap-3 rounded-xl bg-base-200/70 px-3 py-2"><span>Line at {Math.round(line.angle)}°</span><strong>λ = {formatNumber(line.value)}</strong></li>)}</ul>}
          <p className="text-xs leading-5 text-base-content/70">{describeSearch()}</p>
          <button type="button" className="btn btn-outline min-h-11 w-full normal-case" disabled={isRevealed} onClick={() => setIsRevealed(true)}>Show them all</button>
        </div>
      </div>
    </div>

    <div className="lab-grid lab-grid-wide">
      <fieldset className="min-w-0 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <legend className="sr-only">Matrix entries</legend>
        <div className="text-sm font-bold">Matrix A</div>
        <p className="mt-1 text-xs leading-5 text-base-content/60">Column 1 is where (1, 0) lands. Column 2 is where (0, 1) lands.</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {matrix.map((entry, index) => <label key={entryLabels[index]} className="min-w-0 space-y-2 rounded-2xl bg-base-100 p-3 text-center">
            <span className="block text-xl font-black tabular-nums">{formatNumber(entry)}</span>
            <input className="range range-secondary range-xs" type="range" min="-2" max="2" step="0.5" value={entry} aria-label={entryLabels[index]} aria-valuetext={formatNumber(entry)} onChange={(event) => changeMatrix(matrix.map((value, position) => (position === index ? Number(event.target.value) : value)) as Matrix)} />
          </label>)}
        </div>
      </fieldset>

      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="text-sm font-bold">Clues from the matrix</div>
        <dl className="mt-3 space-y-2 text-sm">
          {[
            ['Trace (sum of the diagonal)', formatNumber(matrix[0] + matrix[3])],
            ['Determinant', formatNumber(determinant)],
          ].map(([label, value]) => <div key={label} className="flex items-center justify-between gap-3 rounded-xl bg-base-100 px-3 py-2"><dt className="text-xs">{label}</dt><dd className="shrink-0 font-black">{value}</dd></div>)}
        </dl>
        <p className="mt-3 text-sm leading-6">{describeArea()}</p>
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">The lab uses arrows of length 1 because only the direction matters: if v is an eigenvector, so is every nonzero multiple of v. Angles are rounded to whole degrees. A matrix like this keeps the origin fixed, so it cannot slide a shape sideways.</p>
  </div>;
}
