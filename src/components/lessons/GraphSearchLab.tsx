import { useEffect, useMemo, useState } from 'react';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';

type MethodId = 'breadth' | 'depth' | 'cheapest';

interface Method {
  id: MethodId;
  label: string;
  detail: string;
  rule: string;
  reason: string;
}

interface Entry {
  node: string;
  parent: string | null;
  roads: number;
  minutes: number;
}

interface Frame {
  taken: Entry | null;
  visited: Entry[];
  waiting: Entry[];
  added: string[];
  moved: string[];
  improved: string[];
}

const START = 'A';

const places: Record<string, { x: number; y: number }> = {
  A: { x: 9, y: 32 },
  B: { x: 30, y: 10 },
  C: { x: 34, y: 32 },
  D: { x: 30, y: 54 },
  E: { x: 60, y: 10 },
  F: { x: 62, y: 32 },
  G: { x: 60, y: 54 },
  H: { x: 91, y: 32 },
};

const roads: [string, string, number][] = [
  ['A', 'B', 6], ['A', 'C', 7], ['A', 'D', 2], ['B', 'E', 3], ['C', 'F', 6],
  ['D', 'G', 2], ['E', 'F', 5], ['F', 'G', 1], ['F', 'H', 3], ['G', 'H', 9],
];

const goals = Object.keys(places).filter((node) => node !== START);

const methods: Method[] = [
  { id: 'breadth', label: 'Breadth-first', detail: 'Oldest first', rule: 'Take the place that has waited longest: the left end of the list.', reason: 'It has waited longest.' },
  { id: 'depth', label: 'Depth-first', detail: 'Newest first', rule: 'Take the place added most recently: the right end of the list.', reason: 'It was added most recently.' },
  { id: 'cheapest', label: 'Dijkstra', detail: 'Cheapest first', rule: 'Take the place with the smallest total minutes from A.', reason: 'It has the smallest total.' },
];

const neighborsOf = (node: string) => roads
  .filter(([from, to]) => from === node || to === node)
  .map(([from, to, minutes]) => ({ node: from === node ? to : from, minutes }))
  .sort((a, b) => a.node.localeCompare(b.node));

const chooseNext = (method: MethodId, waiting: Entry[]): Entry => {
  if (method === 'breadth') return waiting[0];
  if (method === 'depth') return waiting[waiting.length - 1];
  return waiting.reduce((best, entry) => entry.minutes < best.minutes ? entry : best);
};

const buildFrames = (method: MethodId, goal: string): Frame[] => {
  let waiting: Entry[] = [{ node: START, parent: null, roads: 0, minutes: 0 }];
  let visited: Entry[] = [];
  const frames: Frame[] = [{ taken: null, visited, waiting, added: [], moved: [], improved: [] }];

  while (waiting.length > 0) {
    const taken = chooseNext(method, waiting);
    const added: string[] = [];
    const moved: string[] = [];
    const improved: string[] = [];
    waiting = waiting.filter((entry) => entry !== taken);
    visited = [...visited, taken];

    if (taken.node !== goal) {
      const open = neighborsOf(taken.node).filter((neighbor) => !visited.some((entry) => entry.node === neighbor.node));
      // Depth-first takes from the right, so reverse the order to explore A-to-Z.
      if (method === 'depth') open.reverse();
      open.forEach((neighbor) => {
        const candidate: Entry = { node: neighbor.node, parent: taken.node, roads: taken.roads + 1, minutes: taken.minutes + neighbor.minutes };
        const existing = waiting.find((entry) => entry.node === neighbor.node);
        if (!existing) {
          waiting = [...waiting, candidate];
          added.push(neighbor.node);
        } else if (method === 'depth') {
          waiting = [...waiting.filter((entry) => entry !== existing), candidate];
          moved.push(neighbor.node);
        } else if (method === 'cheapest' && candidate.minutes < existing.minutes) {
          waiting = waiting.map((entry) => entry === existing ? candidate : entry);
          improved.push(neighbor.node);
        }
      });
    }

    frames.push({ taken, visited, waiting, added, moved, improved });
    if (taken.node === goal) break;
  }
  return frames;
};

const tracePath = (visited: Entry[], goal: string): string[] => {
  const path: string[] = [];
  let entry = visited.find((item) => item.node === goal);
  while (entry) {
    path.unshift(entry.node);
    const parent: string | null = entry.parent;
    entry = visited.find((item) => item.node === parent);
  }
  return path;
};

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
const isPair = (a: string, b: string, from: string, to: string) => (a === from && b === to) || (a === to && b === from);

export default function GraphSearchLab() {
  const [methodId, setMethodId] = useState<MethodId>('breadth');
  const [goal, setGoal] = useState('H');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [wrongGuess, setWrongGuess] = useState<string | null>(null);
  const [finished, setFinished] = useState<string[]>([]);
  const prefersReducedMotion = usePrefersReducedMotion();

  const method = methods.find((item) => item.id === methodId) ?? methods[0];
  const runs = useMemo(() => methods.map((item) => {
    const frames = buildFrames(item.id, goal);
    const last = frames[frames.length - 1];
    return { method: item, frames, result: last.visited[last.visited.length - 1], taken: last.visited.length, path: tracePath(last.visited, goal) };
  }), [goal]);
  const run = runs.find((item) => item.method.id === methodId) ?? runs[0];
  const total = run.frames.length - 1;
  const frame = run.frames[Math.min(step, total)];
  const isDone = step >= total;
  const path = isDone ? run.path : [];
  const runKey = `${methodId}-${goal}`;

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
    const timer = window.setTimeout(() => setStep(step + 1), 900);
    return () => window.clearTimeout(timer);
  }, [playing, prefersReducedMotion, step, total]);

  const moveTo = (next: number) => {
    setPlaying(false);
    setWrongGuess(null);
    setStep(Math.min(total, Math.max(0, next)));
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

  const guess = (node: string) => {
    if (chooseNext(methodId, frame.waiting).node === node) {
      moveTo(step + 1);
      return;
    }
    setPlaying(false);
    setWrongGuess(node);
  };

  const describeStep = () => {
    if (wrongGuess) return `Not ${wrongGuess} yet. ${method.rule}`;
    if (!frame.taken) return `Only ${START} is waiting. Take it to begin.`;
    if (isDone) return `Reached ${goal} by ${path.join(' → ')}: ${plural(run.result.roads, 'road')}, ${run.result.minutes} minutes.`;
    const changes = [
      frame.added.length ? `Added ${frame.added.join(', ')}.` : '',
      frame.moved.length ? `Moved ${frame.moved.join(', ')} to the newest end.` : '',
      frame.improved.length ? `Found a cheaper way to ${frame.improved.join(', ')}.` : '',
    ].filter(Boolean).join(' ');
    return `Took ${frame.taken.node}. ${step === 1 ? '' : `${method.reason} `}${changes || 'It leads nowhere new.'}`;
  };

  const nodeState = (node: string): 'path' | 'current' | 'visited' | 'waiting' | 'unseen' => {
    if (path.includes(node)) return 'path';
    if (frame.taken?.node === node) return 'current';
    if (frame.visited.some((entry) => entry.node === node)) return 'visited';
    return frame.waiting.some((entry) => entry.node === node) ? 'waiting' : 'unseen';
  };

  const nodeStyles = {
    path: { circle: 'fill-success stroke-base-content', text: 'fill-success-content' },
    current: { circle: 'fill-warning stroke-base-content', text: 'fill-warning-content' },
    visited: { circle: 'fill-primary stroke-primary', text: 'fill-primary-content' },
    waiting: { circle: 'fill-base-100 stroke-primary', text: 'fill-base-content' },
    unseen: { circle: 'fill-base-300 stroke-base-300', text: 'fill-base-content' },
  };

  const waitingDetail = (entry: Entry) => {
    if (methodId === 'cheapest') return `${entry.minutes} min`;
    if (methodId === 'breadth') return plural(entry.roads, 'road');
    return entry.parent ? `from ${entry.parent}` : 'start';
  };

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Search method">
      {methods.map((item) => <button key={item.id} type="button" className={`btn h-auto min-h-11 flex-col gap-0.5 px-1 py-2 text-xs normal-case ${item.id === methodId ? 'btn-primary' : 'btn-outline'}`} aria-pressed={item.id === methodId} onClick={() => { setMethodId(item.id); moveTo(0); }}><span className="text-xs">{item.label}</span><span className="text-xs font-normal">{item.detail}</span></button>)}
    </div>

    <label className="flex flex-wrap items-center justify-between gap-3 text-sm"><span>Travel from <strong>{START}</strong> to</span><select className="select select-bordered min-h-11 w-32" value={goal} onChange={(event) => { setGoal(event.target.value); moveTo(0); }}>{goals.map((node) => <option key={node} value={node}>Place {node}</option>)}</select></label>

    <div className="lab-grid lab-grid-wide">
      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="mb-3"><div className="text-sm font-bold">Road map</div><div className="text-xs text-base-content/60">Numbers on roads are minutes</div></div>
        <svg viewBox="0 0 100 64" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="graph-search-title graph-search-description">
          <title id="graph-search-title">Eight places joined by ten roads</title>
          <desc id="graph-search-description">{`Roads: ${roads.map(([from, to, minutes]) => `${from} to ${to}, ${minutes} minutes`).join('; ')}. Places taken in order: ${frame.visited.map((entry) => entry.node).join(', ') || 'none'}.`}</desc>
          {roads.map(([from, to]) => {
            const onPath = path.some((node, index) => index > 0 && isPair(path[index - 1], node, from, to));
            const used = frame.visited.some((entry) => entry.parent !== null && isPair(entry.parent, entry.node, from, to));
            return <line key={`${from}-${to}`} x1={places[from].x} y1={places[from].y} x2={places[to].x} y2={places[to].y} strokeWidth={onPath ? 2.6 : used ? 1.4 : 0.7} className={onPath ? 'stroke-success' : used ? 'stroke-primary' : 'stroke-base-content/30'} />;
          })}
          {roads.map(([from, to, minutes]) => {
            const x = (places[from].x + places[to].x) / 2;
            const y = (places[from].y + places[to].y) / 2;
            return <g key={`${from}-${to}-minutes`}><rect x={x - 2.8} y={y - 2.8} width="5.6" height="5.6" rx="1.6" className="fill-base-100" /><text x={x} y={y + 1.5} textAnchor="middle" fontSize="4.2" className="fill-base-content">{minutes}</text></g>;
          })}
          {Object.entries(places).map(([node, { x, y }]) => {
            const state = nodeState(node);
            const order = frame.visited.findIndex((entry) => entry.node === node);
            return <g key={node}>
              {node === goal ? <circle cx={x} cy={y} r="6.6" fill="none" strokeWidth="0.7" className="stroke-base-content" /> : null}
              <circle cx={x} cy={y} r="5" strokeWidth="0.9" strokeDasharray={state === 'waiting' ? '1.8 1.2' : undefined} className={nodeStyles[state].circle} />
              <text x={x} y={y + (order >= 0 ? 0.6 : 1.8)} textAnchor="middle" fontSize="5" fontWeight="700" className={nodeStyles[state].text}>{node}</text>
              {order >= 0 ? <text x={x} y={y + 3.9} textAnchor="middle" fontSize="3.1" className={nodeStyles[state].text}>{order + 1}</text> : null}
            </g>;
          })}
        </svg>
        <p className="mt-3 text-xs leading-5 text-base-content/70">Dashed ring = waiting. Small number = order taken. Double ring = goal. Thick line = final route.</p>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-primary">{isDone ? 'Goal reached' : 'Which place is next?'}</div>
          <p className="mt-1 text-sm leading-5">{isDone ? 'The search stops when it takes the goal.' : method.rule}</p>
          <div className="mt-4 flex justify-between text-xs text-base-content/70"><span>Waiting longest</span><span>Added most recently</span></div>
          <div className="mt-1 flex min-h-16 flex-wrap gap-2 rounded-2xl bg-base-100 p-2" role="group" aria-label="Waiting list, oldest to newest">
            {frame.waiting.map((entry) => <button key={entry.node} type="button" className={`btn btn-outline h-auto min-h-11 min-w-14 flex-col gap-0 px-2 py-1 normal-case ${wrongGuess === entry.node ? 'btn-error' : ''}`} disabled={isDone} aria-label={`Take ${entry.node}, ${waitingDetail(entry)}`} onClick={() => guess(entry.node)}><span className="font-bold">{entry.node}</span><span className="text-[11px] font-normal">{waitingDetail(entry)}</span></button>)}
            {frame.waiting.length === 0 ? <span className="self-center px-2 text-xs text-base-content/70">Nothing is waiting.</span> : null}
          </div>
          <p className="mt-3 min-h-16 text-sm font-semibold leading-5" role="status" aria-live={playing ? 'off' : 'polite'}>{describeStep()}</p>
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
      <div className="mb-3"><div className="text-sm font-bold">Compare the routes to {goal}</div><div className="text-xs text-base-content/60">Finish a search to fill in its row</div></div>
      <table className="w-full text-xs">
        <thead><tr className="text-right text-base-content/60"><th scope="col" className="pb-2 text-left font-semibold">Method</th><th scope="col" className="pb-2 text-left font-semibold">Route</th><th scope="col" className="pb-2 font-semibold">Roads</th><th scope="col" className="pb-2 font-semibold">Min</th><th scope="col" className="pb-2 pr-2 font-semibold">Taken</th></tr></thead>
        <tbody>{runs.map((item) => {
          const shown = finished.includes(`${item.method.id}-${goal}`);
          return <tr key={item.method.id} className={`text-right ${item.method.id === methodId ? 'bg-primary/10 font-bold' : ''}`}><th scope="row" className="rounded-l-lg px-2 py-2 text-left">{item.method.label}</th><td className="py-2 text-left">{shown ? item.path.join('–') : 'Not run'}</td><td className="py-2">{shown ? item.result.roads : '–'}</td><td className="py-2">{shown ? item.result.minutes : '–'}</td><td className="rounded-r-lg py-2 pr-2">{shown ? item.taken : '–'}</td></tr>;
        })}</tbody>
      </table>
    </div>
    <p className="text-xs leading-5 text-base-content/60">Neighbors are explored in alphabetical order. A different order can change the depth-first route, and which route breadth-first search picks when several tie for fewest roads. All roads run both ways. Dijkstra’s method needs costs that are never negative.</p>
  </div>;
}
