import { useState } from 'react';

type WeightId = 'inA' | 'inB' | 'outA' | 'outB';
type Weights = Record<WeightId, number>;

const INPUT = 2;
const NUDGE = 0.01;
const MAX_ROUNDS = 8;
const MAX_LOSS = 1000;
const CURVE_SPAN = 1.5;
const START_WEIGHTS: Weights = { inA: 1, inB: 0.5, outA: 1, outB: -1 };

const weightDetails: { id: WeightId; label: string; x1: number; y1: number; x2: number; y2: number; labelX: number; labelY: number; gradientY: number; revealStage: number }[] = [
  { id: 'inA', label: 'Input → A', x1: 40, y1: 100, x2: 160, y2: 45, labelX: 88, labelY: 62, gradientY: 46, revealStage: 4 },
  { id: 'inB', label: 'Input → B', x1: 40, y1: 100, x2: 160, y2: 155, labelX: 88, labelY: 146, gradientY: 162, revealStage: 4 },
  { id: 'outA', label: 'A → Output', x1: 160, y1: 45, x2: 280, y2: 100, labelX: 232, labelY: 62, gradientY: 46, revealStage: 3 },
  { id: 'outB', label: 'B → Output', x1: 160, y1: 155, x2: 280, y2: 100, labelX: 232, labelY: 146, gradientY: 162, revealStage: 3 },
];

const stages = [
  { title: 'Ready', action: 'Run hidden neurons' },
  { title: 'Forward: hidden neurons', action: 'Run output' },
  { title: 'Forward: prediction and loss', action: 'Trace output weights' },
  { title: 'Backward: output weights', action: 'Trace input weights' },
  { title: 'Backward: input weights', action: 'Update weights' },
];

const runForward = (weights: Weights, target: number) => {
  const hiddenA = Math.max(0, INPUT * weights.inA);
  const hiddenB = Math.max(0, INPUT * weights.inB);
  const prediction = hiddenA * weights.outA + hiddenB * weights.outB;
  const error = prediction - target;
  return { hiddenA, hiddenB, prediction, error, loss: (error * error) / 2 };
};

const runBackward = (weights: Weights, pass: ReturnType<typeof runForward>): Weights => ({
  outA: pass.error * pass.hiddenA,
  outB: pass.error * pass.hiddenB,
  inA: pass.hiddenA > 0 ? pass.error * weights.outA * INPUT : 0,
  inB: pass.hiddenB > 0 ? pass.error * weights.outB * INPUT : 0,
});

const formatNumber = (value: number, digits = 2) => {
  if (Math.abs(value) >= 10000) return value.toExponential(1).replace('-', '−');
  const text = value.toFixed(digits);
  return Number(text) === 0 ? (0).toFixed(digits) : text.replace('-', '−');
};

export default function BackpropNetworkLab() {
  const [weights, setWeights] = useState<Weights>(START_WEIGHTS);
  const [target, setTarget] = useState(3);
  const [rate, setRate] = useState(0.05);
  const [stage, setStage] = useState(0);
  const [pastLosses, setPastLosses] = useState<number[]>([]);
  const [selectedId, setSelectedId] = useState<WeightId>('inA');

  const pass = runForward(weights, target);
  const gradients = runBackward(weights, pass);
  const selected = weightDetails.find((item) => item.id === selectedId) ?? weightDetails[0];
  const selectedWeight = weights[selectedId];
  const selectedGradient = gradients[selectedId];
  const isRevealed = stage >= selected.revealStage;
  const losses = stage >= 2 ? [...pastLosses, pass.loss] : pastLosses;
  const largestLoss = Math.max(...losses, 0.01);
  const isDiverging = pass.loss > MAX_LOSS;
  const isFull = pastLosses.length >= MAX_ROUNDS;
  const cannotUpdate = isDiverging || isFull;
  const isStuck = pass.hiddenA === 0 && pass.hiddenB === 0 && pass.loss > 0;

  const restart = (nextWeights: Weights, nextTarget: number) => {
    setWeights(nextWeights);
    setTarget(nextTarget);
    setPastLosses([]);
    setStage(0);
  };

  const updateWeights = (nextStage: number) => {
    setPastLosses([...pastLosses, pass.loss]);
    setWeights({
      inA: weights.inA - rate * gradients.inA,
      inB: weights.inB - rate * gradients.inB,
      outA: weights.outA - rate * gradients.outA,
      outB: weights.outB - rate * gradients.outB,
    });
    setStage(nextStage);
  };

  const advance = () => {
    if (stage === 4) {
      updateWeights(0);
      return;
    }
    if (stage === 2) setSelectedId('outA');
    if (stage === 3) setSelectedId('inA');
    setStage(stage + 1);
  };

  const describeStage = () => {
    if (stage === 0) return pastLosses.length === 0 ? `Input ${INPUT} is ready. Will the prediction land above or below the target of ${target}?` : 'The weights have moved. Run forward to see whether the loss fell.';
    if (stage === 1) return `A: ${INPUT} × ${formatNumber(weights.inA)} → ${formatNumber(pass.hiddenA)}. B: ${INPUT} × ${formatNumber(weights.inB)} → ${formatNumber(pass.hiddenB)}. Negative results become 0.`;
    if (stage === 2) {
      if (isDiverging) return 'The updates have overshot so far that the loss is exploding. Reset and try a smaller learning rate.';
      if (isStuck) return 'Both hidden neurons are off, so every gradient is 0 and training is stuck. Reset or move an input weight above 0.';
      const gap = formatNumber(Math.abs(pass.error));
      if (Number(gap) === 0) return `The prediction matches the target of ${target} to two decimals.`;
      return `The prediction is ${gap} ${pass.error < 0 ? 'below' : 'above'} the target of ${target}. Loss is half of that gap squared.`;
    }
    if (stage === 3) return 'Multiply the output error by the hidden value that passed through each output weight.';
    return 'Carry the error back through each output weight and active neuron, then multiply by the input.';
  };

  const describeGradient = () => {
    const error = `error ${formatNumber(pass.error)}`;
    const result = formatNumber(selectedGradient);
    if (selectedId === 'outA') return `${error} × A ${formatNumber(pass.hiddenA)} = ${result}`;
    if (selectedId === 'outB') return `${error} × B ${formatNumber(pass.hiddenB)} = ${result}`;
    const outgoing = selectedId === 'inA' ? weights.outA : weights.outB;
    const isActive = (selectedId === 'inA' ? pass.hiddenA : pass.hiddenB) > 0;
    return `${error} × outgoing weight ${formatNumber(outgoing)} × neuron ${isActive ? 'on (1)' : 'off (0)'} × input ${INPUT} = ${result}`;
  };

  const lossAt = (value: number) => runForward({ ...weights, [selectedId]: value }, target).loss;
  const curve = Array.from({ length: 61 }, (_, index) => {
    const offset = (index / 60) * 2 * CURVE_SPAN - CURVE_SPAN;
    return { offset, loss: lossAt(selectedWeight + offset) };
  });
  const curveTop = Math.max(...curve.map((point) => point.loss), 0.01);
  const curveX = (offset: number) => 60 + (offset / CURVE_SPAN) * 52;
  const curveY = (loss: number) => 62 - (loss / curveTop) * 54;
  const measuredChange = lossAt(selectedWeight + NUDGE) - pass.loss;

  const nodes = [
    { label: 'Input', x: 40, y: 100, value: formatNumber(INPUT), visible: true, isOff: false },
    { label: 'A', x: 160, y: 45, value: formatNumber(pass.hiddenA), visible: stage >= 1, isOff: pass.hiddenA === 0 },
    { label: 'B', x: 160, y: 155, value: formatNumber(pass.hiddenB), visible: stage >= 1, isOff: pass.hiddenB === 0 },
    { label: 'Output', x: 280, y: 100, value: formatNumber(pass.prediction), visible: stage >= 2, isOff: false },
  ];

  const edgeClass = (id: WeightId) => {
    const isInputWeight = id === 'inA' || id === 'inB';
    if ((stage === 1 && isInputWeight) || (stage === 2 && !isInputWeight)) return 'stroke-primary';
    if ((stage === 3 && !isInputWeight) || (stage === 4 && isInputWeight)) return 'stroke-error';
    return 'stroke-base-content/40';
  };

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="lab-grid lab-grid-wide">
      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="mb-3"><div className="text-sm font-bold">{stage >= 3 ? '← Backward pass' : 'Forward pass →'}</div><div className="text-xs text-base-content/60">Line label = weight · Thicker = larger · Dashed = negative</div></div>
        <svg viewBox="0 0 320 200" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="backprop-network-title backprop-network-description">
          <title id="backprop-network-title">Network with one input, two hidden neurons, and one output</title>
          <desc id="backprop-network-description">{`${weightDetails.map((item) => `${item.label} weight ${formatNumber(weights[item.id])}${stage >= item.revealStage ? `, gradient ${formatNumber(gradients[item.id])}` : ''}`).join('. ')}. ${nodes.filter((node) => node.visible).map((node) => `${node.label} value ${node.value}`).join('. ')}.`}</desc>
          {weightDetails.map((item) => <g key={item.id}>
            <line x1={item.x1} y1={item.y1} x2={item.x2} y2={item.y2} strokeWidth={1.5 + Math.min(4, Math.abs(weights[item.id]) * 1.5)} strokeDasharray={weights[item.id] < 0 ? '7 5' : undefined} className={edgeClass(item.id)} />
            <text x={item.labelX} y={item.labelY} textAnchor="middle" fontSize="13" fontWeight="700" className="fill-base-content">{formatNumber(weights[item.id])}</text>
            {stage >= item.revealStage && <text x={item.labelX} y={item.gradientY} textAnchor="middle" fontSize="11" fontWeight="700" className="fill-error">grad {formatNumber(gradients[item.id])}</text>}
          </g>)}
          {nodes.map((node) => <g key={node.label}>
            <circle cx={node.x} cy={node.y} r="26" strokeWidth="2" strokeDasharray={node.visible && node.isOff ? '4 3' : undefined} className={`fill-base-200 ${node.visible && !node.isOff ? 'stroke-primary' : 'stroke-base-content/40'}`} />
            <text x={node.x} y={node.y - 5} textAnchor="middle" fontSize="10" className="fill-base-content">{node.label}</text>
            <text x={node.x} y={node.y + 11} textAnchor="middle" fontSize="13" fontWeight="700" className="fill-base-content">{node.visible ? node.value : '?'}</text>
          </g>)}
        </svg>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">Round {pastLosses.length + 1} · {stages[stage].title}</div>
          <div className="mt-2 text-5xl font-black">{stage >= 2 ? formatNumber(pass.loss) : '?'}</div>
          <div className="text-xs text-base-content/60">Loss</div>
          <p className="mt-3 min-h-16 text-sm leading-5">{describeStage()}</p>
        </div>
        <div className="grid gap-2">
          <button type="button" className="btn btn-primary min-h-11" disabled={stage === 4 && cannotUpdate} onClick={advance}>{stages[stage].action}</button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn btn-outline min-h-11" disabled={cannotUpdate} onClick={() => updateWeights(2)}>Full round</button>
            <button type="button" className="btn btn-ghost min-h-11" onClick={() => restart(START_WEIGHTS, target)}>Reset</button>
          </div>
          {isFull && <p className="text-center text-xs text-base-content/60">Round limit reached. Reset to try another learning rate.</p>}
        </div>
      </div>
    </div>

    <div className="lab-grid lab-grid-medium">
      <label className="space-y-2"><span className="flex justify-between text-sm"><span>Learning rate</span><span className="font-bold">{rate.toFixed(2)}</span></span><input className="range range-primary range-sm" type="range" min="0.01" max="0.25" step="0.01" value={rate} aria-valuetext={`Learning rate ${rate.toFixed(2)}`} onChange={(event) => setRate(Number(event.target.value))} /></label>
      <label className="space-y-2"><span className="flex justify-between text-sm"><span>Target (restarts rounds)</span><span className="font-bold">{target}</span></span><input className="range range-secondary range-sm" type="range" min="0" max="6" step="1" value={target} aria-valuetext={`Target ${target}`} onChange={(event) => restart(weights, Number(event.target.value))} /></label>
    </div>

    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Weight to inspect">
      {weightDetails.map((item) => <button key={item.id} type="button" className={`btn min-h-11 px-2 text-xs normal-case ${item.id === selectedId ? 'btn-primary' : 'btn-outline'}`} aria-pressed={item.id === selectedId} onClick={() => setSelectedId(item.id)}>{item.label}</button>)}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div><div className="text-sm font-bold">Gradient of {selected.label}</div><p className="mt-1 min-h-10 text-xs leading-5 text-base-content/70">{isRevealed ? describeGradient() : 'Step through the backward pass to reveal this gradient.'}</p></div>
        <dl className="space-y-2 text-sm">
          {[
            [`Predicted loss change for a +${NUDGE} nudge`, isRevealed ? formatNumber(selectedGradient * NUDGE, 4) : '?'],
            ['Measured by rerunning the network', isRevealed ? formatNumber(measuredChange, 4) : '?'],
            ['Weight after this update', isRevealed ? formatNumber(selectedWeight - rate * selectedGradient) : '?'],
          ].map(([label, value]) => <div key={label} className="flex items-center justify-between gap-3 rounded-xl bg-base-100 px-3 py-2"><dt className="text-xs">{label}</dt><dd className="shrink-0 font-black">{value}</dd></div>)}
        </dl>
        <label className="block space-y-2"><span className="flex justify-between text-sm"><span>Set this weight (restarts rounds)</span><span className="font-bold">{formatNumber(selectedWeight)}</span></span><input className="range range-accent range-sm" type="range" min="-2" max="2" step="0.1" value={selectedWeight} aria-label={`Set ${selected.label} weight`} aria-valuetext={formatNumber(selectedWeight)} onChange={(event) => restart({ ...weights, [selectedId]: Number(event.target.value) }, target)} /></label>
      </div>

      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="mb-3"><div className="text-sm font-bold">Loss as this weight changes</div><div className="text-xs text-base-content/60">Other weights stay fixed · Dashed line = gradient</div></div>
        {isRevealed
          ? <svg viewBox="0 0 120 74" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="backprop-curve-title backprop-curve-description">
            <title id="backprop-curve-title">{`Loss against the ${selected.label} weight`}</title>
            <desc id="backprop-curve-description">{`At weight ${formatNumber(selectedWeight)}, the loss is ${formatNumber(pass.loss)} and the slope is ${formatNumber(selectedGradient)}.`}</desc>
            <path d="M8 6V62H112" fill="none" strokeWidth="0.6" className="stroke-base-content/40" />
            <polyline points={curve.map((point) => `${curveX(point.offset)},${curveY(point.loss)}`).join(' ')} fill="none" strokeWidth="1.8" strokeLinejoin="round" className="stroke-primary" />
            <line x1={curveX(-0.5)} y1={curveY(pass.loss - 0.5 * selectedGradient)} x2={curveX(0.5)} y2={curveY(pass.loss + 0.5 * selectedGradient)} strokeWidth="1.4" strokeDasharray="3 2" className="stroke-error" />
            <circle cx={curveX(0)} cy={curveY(pass.loss)} r="2.6" className="fill-error" />
            <text x="8" y="71" fontSize="5" className="fill-base-content">{formatNumber(selectedWeight - CURVE_SPAN)}</text>
            <text x="60" y="71" fontSize="5" textAnchor="middle" className="fill-base-content">now {formatNumber(selectedWeight)}</text>
            <text x="112" y="71" fontSize="5" textAnchor="end" className="fill-base-content">{formatNumber(selectedWeight + CURVE_SPAN)}</text>
          </svg>
          : <div className="flex min-h-40 items-center justify-center rounded-xl bg-base-100 p-4 text-center text-sm text-base-content/60">Predict the slope: would a small increase in this weight raise or lower the loss?</div>}
      </div>
    </div>

    <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <div className="mb-3"><div className="text-sm font-bold">Loss by round</div><div className="text-xs text-base-content/60">Measured on each forward pass, before that round’s update</div></div>
      {losses.length === 0
        ? <p className="text-sm text-base-content/60">Run forward to record the first loss.</p>
        : <ol className="space-y-2">
          {losses.map((loss, index) => <li key={index} className="flex items-center gap-3 text-xs">
            <span className="w-16 shrink-0 font-semibold">Round {index + 1}</span>
            <span className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-base-100" aria-hidden="true"><span className="block h-full rounded-full bg-primary" style={{ width: `${(loss / largestLoss) * 100}%` }} /></span>
            <span className="w-14 shrink-0 text-right font-bold">{formatNumber(loss)}</span>
          </li>)}
        </ol>}
    </div>
    <p className="text-xs leading-5 text-base-content/60">This network learns from one example and has no bias terms. Real networks have many more weights and usually average gradients over a batch of examples. A low loss here does not show that a model would work on new data.</p>
  </div>;
}
