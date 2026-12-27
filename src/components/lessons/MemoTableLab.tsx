import { useEffect, useMemo, useState } from 'react';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';

type MethodId = 'plain' | 'memo' | 'table';
type NodeState = 'first' | 'repeat' | 'lookup';

interface Problem {
  id: string;
  coins: number[];
  target: number;
}

interface CallNode {
  id: number;
  amount: number;
  parent: CallNode | null;
  depth: number;
  x: number;
  children: CallNode[];
}

interface Frame {
  kind: 'start' | 'solve' | 'lookup' | 'save' | 'fill';
  amount: number;
  nodeId: number | null;
  nodeStates: Record<number, NodeState>;
  // undefined = not saved yet; Infinity = cannot be made with these coins.
  saved: (number | undefined)[];
  asked: number[];
  worked: number;
}

const problems: Problem[] = [
  { id: 'overlap', coins: [1, 3, 4], target: 6 },
  { id: 'gaps', coins: [2, 4], target: 8 },
];

const methods: { id: MethodId; label: string; detail: string }[] = [
  { id: 'plain', label: 'Plain recursion', detail: 'Saves nothing' },
  { id: 'memo', label: 'Memoization', detail: 'Top down' },
  { id: 'table', label: 'Tabulation', detail: 'Bottom up' },
];

const fillGuesses = [1, 2, 3, Infinity];

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
const listCoins = (coins: number[]) => `${coins.slice(0, -1).join(', ')} and ${coins[coins.length - 1]}`;
const describeValue = (value: number) => value === Infinity ? 'cannot be made' : plural(value, 'coin');
const fittingCoins = (problem: Problem, amount: number) => problem.coins.filter((coin) => coin <= amount);

const solveFrom = (problem: Problem, amount: number, saved: (number | undefined)[]) =>
  amount === 0 ? 0 : Math.min(Infinity, ...fittingCoins(problem, amount).map((coin) => (saved[amount - coin] ?? Infinity) + 1));

const buildTree = (problem: Problem) => {
  const nodes: CallNode[] = [];
  let leaves = 0;
  const visit = (amount: number, parent: CallNode | null): CallNode => {
    const node: CallNode = { id: nodes.length, amount, parent, depth: parent ? parent.depth + 1 : 0, x: 0, children: [] };
    nodes.push(node);
    node.children = fittingCoins(problem, amount).map((coin) => visit(amount - coin, node));
    if (node.children.length === 0) {
      node.x = leaves + 0.5;
      leaves += 1;
    } else {
      node.x = (node.children[0].x + node.children[node.children.length - 1].x) / 2;
    }
    return node;
  };
  const root = visit(problem.target, null);
  return { root, nodes, leaves, levels: Math.max(...nodes.map((node) => node.depth)) + 1 };
};

const buildFrames = (method: MethodId, problem: Problem, root: CallNode): Frame[] => {
  let current: Frame = {
    kind: 'start', amount: problem.target, nodeId: null, nodeStates: {},
    saved: Array.from({ length: problem.target + 1 }, () => undefined),
    asked: Array.from({ length: problem.target + 1 }, () => 0),
    worked: 0,
  };
  const frames: Frame[] = [];
  const push = (change: Partial<Frame>) => {
    current = { ...current, ...change };
    frames.push(current);
  };
  const withSaved = (amount: number) => current.saved.map((value, index) => index === amount ? solveFrom(problem, amount, current.saved) : value);

  if (method === 'table') {
    push({ amount: 0, saved: withSaved(0), worked: 1 });
    for (let amount = 1; amount <= problem.target; amount += 1) {
      push({ kind: 'fill', amount, saved: withSaved(amount), worked: current.worked + 1 });
    }
    return frames;
  }

  const ask = (node: CallNode) => {
    const { amount } = node;
    const asked = current.asked.map((count, index) => index === amount ? count + 1 : count);
    const setState = (state: NodeState) => ({ ...current.nodeStates, [node.id]: state });
    if (method === 'memo' && current.saved[amount] !== undefined) {
      push({ kind: 'lookup', amount, nodeId: node.id, asked, nodeStates: setState('lookup') });
      return;
    }
    push({
      kind: 'solve', amount, nodeId: node.id, asked,
      nodeStates: setState(current.asked[amount] > 0 ? 'repeat' : 'first'),
      worked: current.worked + 1,
      saved: method === 'memo' && amount === 0 ? withSaved(0) : current.saved,
    });
    node.children.forEach(ask);
    if (method === 'memo' && amount > 0) push({ kind: 'save', amount, nodeId: node.id, saved: withSaved(amount) });
  };

  push({});
  ask(root);
  return frames;
};

const nodeStyles: Record<NodeState | 'current' | 'unseen', { shape: string; text: string }> = {
  current: { shape: 'fill-warning stroke-base-content', text: 'fill-warning-content' },
  first: { shape: 'fill-primary stroke-primary', text: 'fill-primary-content' },
  repeat: { shape: 'fill-base-100 stroke-error', text: 'fill-base-content' },
  lookup: { shape: 'fill-base-100 stroke-success', text: 'fill-base-content' },
  unseen: { shape: 'fill-base-100 stroke-base-content/20', text: 'fill-base-content/40' },
};

export default function MemoTableLab() {
  const [problemId, setProblemId] = useState(problems[0].id);
  const [methodId, setMethodId] = useState<MethodId>('plain');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [wrongGuess, setWrongGuess] = useState<string | null>(null);
  const [finished, setFinished] = useState<string[]>([]);
  const prefersReducedMotion = usePrefersReducedMotion();

  const problem = problems.find((item) => item.id === problemId) ?? problems[0];
  const { tree, runs } = useMemo(() => {
    const built = buildTree(problem);
    return { tree: built, runs: methods.map((method) => ({ method, frames: buildFrames(method.id, problem, built.root) })) };
  }, [problem]);
  const { frames } = runs.find((run) => run.method.id === methodId) ?? runs[0];
  const total = frames.length - 1;
  const frame = frames[Math.min(step, total)];
  const next = step < total ? frames[step + 1] : null;
  const isDone = next === null;
  const runKey = `${problemId}-${methodId}`;
  const tableFrames = runs[2].frames;
  const answers = tableFrames[tableFrames.length - 1].saved;
  const best = answers[problem.target] ?? Infinity;

  useEffect(() => {
    if (isDone) setFinished((current) => current.includes(runKey) ? current : [...current, runKey]);
  }, [isDone, runKey]);

  useEffect(() => {
    if (!playing) return;
    if (prefersReducedMotion || step >= total) {
      setStep(total);
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStep(step + 1), methodId === 'table' ? 1100 : 650);
    return () => window.clearTimeout(timer);
  }, [playing, prefersReducedMotion, step, total, methodId]);

  const moveTo = (target: number) => {
    setPlaying(false);
    setWrongGuess(null);
    setStep(Math.min(total, Math.max(0, target)));
  };

  const play = () => {
    setWrongGuess(null);
    if (prefersReducedMotion) {
      moveTo(total);
      return;
    }
    if (isDone) setStep(0);
    setPlaying((current) => !current);
  };

  const guess = (isRight: boolean, hint: string) => {
    if (isRight) {
      moveTo(step + 1);
      return;
    }
    setPlaying(false);
    setWrongGuess(hint);
  };

  const describeOptions = (amount: number) => {
    const options = fittingCoins(problem, amount).map((coin) => {
      const rest = answers[amount - coin] ?? Infinity;
      return `coin ${coin} leaves ${amount - coin}, ${rest === Infinity ? 'which cannot be made' : `total ${rest + 1}`}`;
    });
    const value = answers[amount] ?? Infinity;
    if (options.length === 0) return `No coin fits ${amount}, so it cannot be made.`;
    return `For ${amount}: ${options.join('; ')}. ${value === Infinity ? 'It cannot be made.' : `Keep the smallest: ${value}.`}`;
  };

  const describeFrame = () => {
    const { kind, amount } = frame;
    if (kind === 'start') {
      if (methodId === 'table') return 'Paying 0 takes 0 coins, so the first cell is ready.';
      return `Start with the full question: the fewest coins for ${problem.target}.`;
    }
    if (kind === 'lookup') return `${amount} is already saved: ${describeValue(answers[amount] ?? Infinity)}. Nothing below it is asked again.`;
    if (kind === 'save') return `${describeOptions(amount)} Save it.`;
    if (kind === 'fill') return describeOptions(amount);
    if (amount === 0) return methodId === 'memo' ? 'Paying 0 takes 0 coins. Save it.' : 'Paying 0 takes 0 coins. This branch ends.';
    if (methodId === 'memo') return `${amount} is not saved yet. Ask about the smaller amounts it needs.`;
    return frame.asked[amount] > 1 ? `${amount} again. Nothing was saved, so work it out from the start.` : `Work out ${amount} by asking about smaller amounts.`;
  };

  const status = wrongGuess
    ?? `${describeFrame()}${isDone ? ` Finished: ${problem.target} takes ${plural(best, 'coin')}, after working out ${plural(frame.worked, 'answer')}.` : ''}`;

  const question = () => {
    if (!next) return 'Finished';
    if (methodId === 'table') return `Fewest coins for ${next.amount}?`;
    if (next.kind === 'save') return `Everything ${next.amount} needs is ready`;
    return `Next question: ${next.amount}`;
  };

  const instruction = () => {
    if (!next) return 'Try another method, then compare the counts below.';
    if (methodId === 'table') return `Try each coin that fits, look back at the saved cell, and add 1.`;
    if (methodId === 'plain') return 'Step through and watch for amounts that come back.';
    if (next.kind === 'save') return 'Step to compare the coins and save the answer.';
    return 'Does it need work, or is the answer already in the table?';
  };

  const treeHeight = tree.levels * 11 + 1;
  const nodeX = (node: CallNode) => (node.x / tree.leaves) * 100;
  const nodeY = (node: CallNode) => node.depth * 11 + 6;
  const cellWidth = 100 / (problem.target + 1);
  const cellX = (amount: number) => (amount + 0.5) * cellWidth;
  const lookedBack = frame.kind === 'fill' || frame.kind === 'save' ? fittingCoins(problem, frame.amount).map((coin) => frame.amount - coin) : [];
  const cellText = (amount: number) => {
    if (methodId === 'plain') return String(frame.asked[amount]);
    const value = frame.saved[amount];
    if (value === undefined) return '';
    return value === Infinity ? '✕' : String(value);
  };
  const cellSummary = frame.saved.map((_, amount) => {
    if (methodId === 'plain') return `${amount} asked ${plural(frame.asked[amount], 'time')}`;
    const value = frame.saved[amount];
    return `${amount}: ${value === undefined ? 'empty' : describeValue(value)}`;
  }).join('; ');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label="Method">
      {methods.map((item) => <button key={item.id} type="button" className={`btn h-auto min-h-11 flex-col gap-0.5 px-1 py-2 text-xs normal-case ${item.id === methodId ? 'btn-primary' : 'btn-outline'}`} aria-pressed={item.id === methodId} onClick={() => { setMethodId(item.id); moveTo(0); }}><span className="text-xs">{item.label}</span><span className="text-xs font-normal">{item.detail}</span></button>)}
    </div>

    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Coin problem">
      {problems.map((item) => <button key={item.id} type="button" className={`btn h-auto min-h-11 flex-col gap-0.5 px-1 py-2 text-xs normal-case ${item.id === problemId ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={item.id === problemId} onClick={() => { setProblemId(item.id); moveTo(0); }}><span className="text-xs">Pay {item.target}</span><span className="text-xs font-normal">Coins {listCoins(item.coins)}</span></button>)}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-2.5 sm:p-5">
        {methodId === 'table' ? null : <div>
          <div className="mb-3"><div className="text-sm font-bold">Questions asked</div><div className="text-xs text-base-content/60">Each number is an amount to pay. Lines lead to the smaller amounts it needs.</div></div>
          <svg viewBox={`0 0 100 ${treeHeight}`} className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="memo-tree-title memo-tree-description">
            <title id="memo-tree-title">{`Tree of questions for paying ${problem.target}`}</title>
            <desc id="memo-tree-description">{`${Object.keys(frame.nodeStates).length} of ${tree.nodes.length} possible questions asked so far. ${plural(frame.worked, 'answer')} worked out.`}</desc>
            {tree.nodes.map((node) => node.parent ? <line key={`line-${node.id}`} x1={nodeX(node.parent)} y1={nodeY(node.parent)} x2={nodeX(node)} y2={nodeY(node)} strokeWidth={frame.nodeStates[node.id] ? 0.8 : 0.4} className={frame.nodeStates[node.id] ? 'stroke-base-content/60' : 'stroke-base-content/15'} /> : null)}
            {tree.nodes.map((node) => {
              const state = frame.nodeStates[node.id] ?? 'unseen';
              const style = nodeStyles[frame.nodeId === node.id ? 'current' : state];
              const x = nodeX(node);
              const y = nodeY(node);
              return <g key={node.id} data-node-state={state}>
                {state === 'lookup'
                  ? <rect x={x - 4.2} y={y - 4.2} width="8.4" height="8.4" rx="1" strokeWidth="0.9" className={style.shape} />
                  : <circle cx={x} cy={y} r="4.5" strokeWidth="0.9" strokeDasharray={state === 'repeat' ? '1.6 1' : undefined} className={style.shape} />}
                <text x={x} y={y + 2} textAnchor="middle" fontSize="5.6" fontWeight="700" className={style.text}>{node.amount}</text>
              </g>;
            })}
          </svg>
          <p className="mt-2 text-xs leading-5 text-base-content/70">{methodId === 'plain' ? 'Solid circle = first time. Dashed circle = worked out again. Faint = not asked yet.' : `Circle = worked out. Square = looked up. Faint = ${isDone ? 'never asked' : 'not asked'}.`}</p>
        </div>}

        <div>
          <div className="mb-3"><div className="text-sm font-bold">{methodId === 'plain' ? 'Times each amount was asked' : 'Saved answers'}</div><div className="text-xs text-base-content/60">{methodId === 'plain' ? 'Amounts are below the cells' : 'Fewest coins, with the amount below each cell. ✕ = cannot be made'}</div></div>
          <svg viewBox="0 0 100 34" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="memo-cells-title memo-cells-description">
            <title id="memo-cells-title">{methodId === 'plain' ? 'Times each amount was asked' : 'Table of saved answers'}</title>
            <desc id="memo-cells-description">{cellSummary}</desc>
            {lookedBack.map((amount) => <path key={`arc-${amount}`} d={`M ${cellX(amount)} 14 Q ${(cellX(amount) + cellX(frame.amount)) / 2} ${12 - (frame.amount - amount) * 2.5} ${cellX(frame.amount)} 14`} fill="none" strokeWidth="0.8" className="stroke-primary" />)}
            {frame.saved.map((_, amount) => {
              const isCurrent = frame.kind !== 'start' && frame.amount === amount;
              const isSource = lookedBack.includes(amount);
              return <g key={amount}>
                <rect x={cellX(amount) - cellWidth / 2 + 0.7} y="14" width={cellWidth - 1.4} height="12" rx="1.5" strokeWidth={isCurrent || isSource ? 1 : 0.4} className={isCurrent ? 'fill-warning stroke-base-content' : isSource ? 'fill-primary/20 stroke-primary' : 'fill-base-200 stroke-base-content/30'} />
                <text x={cellX(amount)} y="21.8" textAnchor="middle" fontSize="6" fontWeight="700" className={isCurrent ? 'fill-warning-content' : 'fill-base-content'}>{cellText(amount)}</text>
                <text x={cellX(amount)} y="31.4" textAnchor="middle" fontSize="5.2" className="fill-base-content/70">{amount}</text>
              </g>;
            })}
          </svg>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-primary">{question()}</div>
          <p className="mt-1 text-sm leading-5">{instruction()}</p>
          {methodId === 'memo' && next && next.kind !== 'save' ? <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label={`Prediction for ${next.amount}`}>
            <button type="button" className="btn btn-outline h-auto min-h-11 normal-case" onClick={() => guess(next.kind === 'solve', `The cell for ${next.amount} already holds an answer. Use it.`)}>Work it out</button>
            <button type="button" className="btn btn-outline h-auto min-h-11 normal-case" onClick={() => guess(next.kind === 'lookup', `The cell for ${next.amount} is still empty, so there is nothing to look up.`)}>Look it up</button>
          </div> : null}
          {methodId === 'table' && next ? <div className="mt-4 grid grid-cols-4 gap-2" role="group" aria-label={`Prediction for ${next.amount}`}>
            {fillGuesses.map((value) => <button key={value} type="button" className="btn btn-outline h-auto min-h-11 px-1 normal-case" onClick={() => guess(answers[next.amount] === value, `Not ${value === Infinity ? 'impossible' : value}. Look back from ${next.amount} by each coin that fits: ${fittingCoins(problem, next.amount).join(', ') || 'none do'}.`)}>{value === Infinity ? 'Can’t' : value}</button>)}
          </div> : null}
          <p className="mt-4 min-h-24 text-sm font-semibold leading-5" role="status" aria-live={playing ? 'off' : 'polite'}>{status}</p>
          <div className="text-sm">Answers worked out: <strong className="text-lg">{frame.worked}</strong></div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn btn-primary min-h-11" disabled={isDone} onClick={() => moveTo(step + 1)}>Step</button>
          <button type="button" className="btn btn-outline min-h-11" disabled={prefersReducedMotion && isDone} onClick={play}>{prefersReducedMotion ? 'Show result' : playing ? 'Pause' : isDone ? 'Replay' : 'Play'}</button>
          <button type="button" className="btn btn-ghost btn-sm min-h-11" disabled={step === 0} onClick={() => moveTo(step - 1)}>Back</button>
          <button type="button" className="btn btn-ghost btn-sm min-h-11" disabled={step === 0} onClick={() => moveTo(0)}>Reset</button>
        </div>
      </div>
    </div>

    <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <div className="mb-3"><div className="text-sm font-bold">Compare the work for paying {problem.target}</div><div className="text-xs text-base-content/60">Finish a method to fill in its row</div></div>
      <table className="w-full text-xs">
        <thead><tr className="text-right text-base-content/60"><th scope="col" className="pb-2 text-left font-semibold">Method</th><th scope="col" className="pb-2 font-semibold">Fewest coins</th><th scope="col" className="pb-2 pr-2 font-semibold">Answers worked out</th></tr></thead>
        <tbody>{runs.map((run) => {
          const shown = finished.includes(`${problemId}-${run.method.id}`);
          return <tr key={run.method.id} className={`text-right ${run.method.id === methodId ? 'bg-primary/10 font-bold' : ''}`}><th scope="row" className="rounded-l-lg px-2 py-2 text-left">{run.method.label}</th><td className="py-2">{shown ? best : '–'}</td><td className="rounded-r-lg py-2 pr-2">{shown ? run.frames[run.frames.length - 1].worked : 'Not run'}</td></tr>;
        })}</tbody>
      </table>
    </div>
    <p className="text-xs leading-5 text-base-content/60">The count includes amount 0 and leaves out look-ups, which are quick but not free. Coins can be used more than once and are tried from smallest to largest. The table here fills every amount up to the target. A more careful table could skip some.</p>
  </div>;
}
