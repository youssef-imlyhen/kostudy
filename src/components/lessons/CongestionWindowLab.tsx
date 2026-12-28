import { useEffect, useMemo, useState } from 'react';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';

type LossSignal = 'duplicates' | 'timeout';
type Change = 'fast' | 'add' | 'shrink';

interface Round {
  // Window of sender A and sender B. A window of 0 means the sender is not active.
  windows: number[];
  total: number;
  dropped: number;
  // Round-trip time compared with an empty queue, which counts as 1.
  roundTrip: number;
  inSlowStart: boolean[];
}

interface Run {
  capacity: number;
  queue: number;
  signal: LossSignal;
  senders: number;
  linkUse: number;
  roundTrip: number;
  dropped: number;
}

const LAST_ROUND = 40;
const JOIN_ROUND = 12;
const FRAME_MS = 220;
const MAX_RUNS = 5;
const SLOTS_PER_ROW = 12;
const LEFT_X = 34;
const RIGHT_X = 310;
const TOP_Y = 12;
const BASE_Y = 150;
const roundTicks = [0, 10, 20, 30, 40];

const signals: { id: LossSignal; label: string }[] = [
  { id: 'duplicates', label: 'Duplicate ACKs: cut to half' },
  { id: 'timeout', label: 'Timeout: restart at 1' },
];

const guesses: { id: Change; label: string }[] = [
  { id: 'fast', label: 'Slow start growth' },
  { id: 'add', label: 'Adds 1' },
  { id: 'shrink', label: 'Shrinks' },
];

const simulate = (capacity: number, queue: number, signal: LossSignal, senders: number): Round[] => {
  const limit = capacity + queue;
  const thresholds = [Infinity, Infinity];
  const rounds: Round[] = [];
  let windows = [1, 0];
  for (let index = 0; index <= LAST_ROUND; index += 1) {
    if (senders === 2 && index === JOIN_ROUND) windows = [windows[0], 1];
    const total = windows[0] + windows[1];
    const dropped = Math.max(0, total - limit);
    rounds.push({
      windows,
      total,
      dropped,
      roundTrip: Math.max(1, (total - dropped) / capacity),
      inSlowStart: windows.map((size, sender) => size < thresholds[sender]),
    });
    windows = windows.map((size, sender) => {
      if (size === 0) return 0;
      if (dropped > 0) {
        thresholds[sender] = Math.max(2, Math.floor(size / 2));
        return signal === 'timeout' ? 1 : Math.max(1, Math.floor(size / 2));
      }
      return size < thresholds[sender] ? Math.min(size * 2, thresholds[sender]) : size + 1;
    });
  }
  return rounds;
};

const summarize = (rounds: Round[], capacity: number) => {
  const time = rounds.reduce((sum, round) => sum + round.roundTrip, 0);
  const delivered = rounds.reduce((sum, round) => sum + round.total - round.dropped, 0);
  return {
    linkUse: delivered / (capacity * time),
    roundTrip: time / rounds.length,
    dropped: rounds.reduce((sum, round) => sum + round.dropped, 0),
  };
};

const formatPercent = (value: number) => `${Math.round(value * 100)}%`;
const formatTimes = (value: number) => `${value.toFixed(2)}×`;
const chartX = (round: number) => LEFT_X + (round / LAST_ROUND) * (RIGHT_X - LEFT_X);

export default function CongestionWindowLab() {
  const [capacity, setCapacity] = useState(16);
  const [queue, setQueue] = useState(8);
  const [signal, setSignal] = useState<LossSignal>('duplicates');
  const [senders, setSenders] = useState(1);
  const [roundIndex, setRoundIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [runs, setRuns] = useState<Run[]>([]);
  const prefersReducedMotion = usePrefersReducedMotion();

  const rounds = useMemo(() => simulate(capacity, queue, signal, senders), [capacity, queue, signal, senders]);
  const limit = capacity + queue;
  const round = rounds[roundIndex];
  const isFinished = roundIndex === LAST_ROUND;
  const onLink = Math.min(round.total, capacity);
  const queued = Math.min(queue, Math.max(0, round.total - capacity));
  const soFar = summarize(rounds.slice(0, roundIndex + 1), capacity);

  const chartTop = Math.max(limit, ...rounds.map((item) => item.total)) + 2;
  const chartY = (size: number) => BASE_Y - (size / chartTop) * (BASE_Y - TOP_Y);
  const linePoints = (read: (item: Round) => number, from = 0) => rounds
    .slice(from, roundIndex + 1)
    .map((item, index) => `${chartX(from + index).toFixed(1)},${chartY(read(item)).toFixed(1)}`)
    .join(' ');

  const advance = (target: number) => {
    const next = Math.min(LAST_ROUND, target);
    setRoundIndex(next);
    if (next < LAST_ROUND) return;
    setIsPlaying(false);
    setRuns([{ capacity, queue, signal, senders, ...summarize(rounds, capacity) }, ...runs].slice(0, MAX_RUNS));
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => advance(roundIndex + 1), FRAME_MS);
    return () => window.clearTimeout(timer);
  });

  const rewind = () => {
    setRoundIndex(0);
    setIsPlaying(false);
    setFeedback(null);
    setScore({ right: 0, total: 0 });
  };

  const changeSetting = (update: () => void) => {
    update();
    rewind();
  };

  const play = () => {
    setFeedback(null);
    if (prefersReducedMotion) advance(LAST_ROUND);
    else setIsPlaying(!isPlaying);
  };

  const guess = (choice: Change) => {
    const size = round.windows[0];
    const next = rounds[roundIndex + 1].windows[0];
    // Going from 1 to 2 is both doubling and adding 1, so both answers count there.
    const isRight = choice === 'shrink' ? next < size : choice === 'add' ? next === size + 1 : next > size && round.inSlowStart[0];
    const reason = round.dropped > 0
      ? `Packets were dropped, so the window goes from ${size} to ${next}.`
      : round.inSlowStart[0]
        ? `Nothing was dropped and slow start is still on, so the window goes from ${size} to ${next}.`
        : `Nothing was dropped and slow start is over, so the window goes from ${size} to ${next}.`;
    setFeedback(`${isRight ? 'Right.' : 'Not this time.'} ${reason}`);
    setScore({ right: score.right + (isRight ? 1 : 0), total: score.total + 1 });
    advance(roundIndex + 1);
  };

  const describeRound = () => {
    if (round.dropped > 0) return `The link and the queue hold ${limit} packets, but ${round.total} were sent. ${round.dropped} dropped.`;
    if (queued > 0) return `The link is full and ${queued} ${queued === 1 ? 'packet waits' : 'packets wait'} in the queue. Nothing is dropped.`;
    if (onLink === capacity) return 'The link is exactly full and the queue is empty.';
    return `The link has room for ${capacity - onLink} more ${capacity - onLink === 1 ? 'packet' : 'packets'}.`;
  };

  const settings = [
    { label: 'Link capacity (packets per round trip)', value: capacity, min: 8, max: 24, tone: 'range-primary', change: setCapacity },
    { label: 'Router queue (packets)', value: queue, min: 0, max: 16, tone: 'range-secondary', change: setQueue },
  ];

  const linkRows = Math.ceil(capacity / SLOTS_PER_ROW);
  const queueRows = Math.max(1, Math.ceil(queue / SLOTS_PER_ROW));
  const queueTop = 30 + linkRows * 22;
  const dropTop = queueTop + 22 + queueRows * 22;
  // Packets of A come first, so the colors show each sender's share and not the real order.
  const renderSlot = (packet: number, slot: number, top: number) => {
    const x = 16 + (slot % SLOTS_PER_ROW) * 25;
    const y = top + Math.floor(slot / SLOTS_PER_ROW) * 22;
    const isFilled = packet < round.total;
    const isFromA = packet < round.windows[0];
    return <g key={packet}>
      <rect x={x} y={y} width="20" height="16" rx="3" strokeWidth="1.5" className={isFilled ? (isFromA ? 'fill-primary stroke-primary' : 'fill-secondary stroke-secondary') : 'fill-transparent stroke-base-content'} strokeOpacity={isFilled ? 1 : 0.35} />
      {isFilled && senders === 2 ? <text x={x + 10} y={y + 12.5} fontSize="12" fontWeight="bold" textAnchor="middle" className={isFromA ? 'fill-primary-content' : 'fill-secondary-content'}>{isFromA ? 'A' : 'B'}</text> : null}
    </g>;
  };

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="How the sender learns about a loss">
      {signals.map((item) => <button key={item.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-sm normal-case ${item.id === signal ? 'btn-primary' : 'btn-outline'}`} aria-pressed={item.id === signal} onClick={() => changeSetting(() => setSignal(item.id))}>{item.label}</button>)}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-3 sm:p-5">
        <svg viewBox={`0 0 320 ${dropTop + 10}`} className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="packets-title packets-description">
          <title id="packets-title">Packets on the link and in the router queue</title>
          <desc id="packets-description">{`${onLink} of ${capacity} link places and ${queued} of ${queue} queue places are used. ${round.dropped} packets are dropped.`}</desc>
          <text x="16" y="18" fontSize="12" className="fill-base-content">{`On the link: ${onLink} of ${capacity}`}</text>
          {Array.from({ length: capacity }, (_, slot) => renderSlot(slot, slot, 26))}
          <text x="16" y={queueTop + 10} fontSize="12" className="fill-base-content">{queue === 0 ? 'No queue at the router' : `Waiting in the queue: ${queued} of ${queue}`}</text>
          {Array.from({ length: queue }, (_, slot) => renderSlot(capacity + slot, slot, queueTop + 18))}
          <text x="16" y={dropTop} fontSize="12" fontWeight="bold" className={round.dropped > 0 ? 'fill-error' : 'fill-base-content'}>{round.dropped > 0 ? `✕ Dropped: ${round.dropped}` : 'Dropped: 0'}</text>
        </svg>

        <svg viewBox="0 0 320 190" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="window-title window-description">
          <title id="window-title">Congestion window in each round trip</title>
          <desc id="window-description">{`Round ${roundIndex}. Sender A has a window of ${round.windows[0]}.${senders === 2 ? ` Sender B has a window of ${round.windows[1]}.` : ''} The link holds ${capacity} packets, and the link and queue together hold ${limit}.`}</desc>
          <line x1={LEFT_X} x2={RIGHT_X} y1={chartY(capacity)} y2={chartY(capacity)} strokeWidth="1.5" strokeDasharray="5 4" className="stroke-success" />
          <line x1={LEFT_X} x2={RIGHT_X} y1={chartY(limit)} y2={chartY(limit)} strokeWidth="1.5" className="stroke-error" />
          <line x1={LEFT_X} x2={RIGHT_X} y1={BASE_Y} y2={BASE_Y} className="stroke-base-content" strokeOpacity="0.4" />
          {senders === 2 ? <polyline points={linePoints((item) => item.total)} fill="none" strokeWidth="1.5" strokeDasharray="2 3" className="stroke-base-content" /> : null}
          <polyline points={linePoints((item) => item.windows[0])} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-primary" />
          {senders === 2 && roundIndex >= JOIN_ROUND ? <polyline points={linePoints((item) => item.windows[1], JOIN_ROUND)} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-secondary" /> : null}
          <circle cx={chartX(roundIndex)} cy={chartY(round.windows[0])} r="5" className="fill-primary" />
          {round.windows[1] > 0 ? <rect x={chartX(roundIndex) - 4.5} y={chartY(round.windows[1]) - 4.5} width="9" height="9" className="fill-secondary" /> : null}
          {[0, capacity, ...(queue > 0 ? [limit] : [])].map((size) => <text key={size} x={LEFT_X - 6} y={chartY(size) + 4} fontSize="12" textAnchor="end" className="fill-base-content">{size}</text>)}
          {roundTicks.map((tick) => <text key={tick} x={chartX(tick)} y="166" fontSize="12" textAnchor="middle" className="fill-base-content">{tick}</text>)}
          <text x="172" y="183" fontSize="12" textAnchor="middle" className="fill-base-content">Round trip</text>
        </svg>
        <p className="text-xs leading-5 text-base-content/70">Height shows the window. Dashed line: the link is full. Solid line: the queue is full too, so anything above it is dropped.{senders === 2 ? ` Circle: sender A. Square: sender B, which joins at round ${JOIN_ROUND}. Dotted line: both together.` : ''}</p>

        {settings.map((item) => <label key={item.label} className="block space-y-2">
          <span className="flex justify-between gap-3 text-sm"><span>{item.label}</span><span className="font-bold tabular-nums">{item.value}</span></span>
          <input className={`range range-sm ${item.tone}`} type="range" min={item.min} max={item.max} step={4} value={item.value} aria-valuetext={`${item.value} packets`} onChange={(event) => changeSetting(() => item.change(Number(event.target.value)))} />
        </label>)}
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Number of senders">
          {[1, 2].map((count) => <button key={count} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-sm normal-case ${count === senders ? 'btn-primary' : 'btn-outline'}`} aria-pressed={count === senders} onClick={() => changeSetting(() => setSenders(count))}>{count === 1 ? 'One sender' : 'Two senders'}</button>)}
        </div>
      </div>

      <div className="space-y-4 rounded-3xl border border-primary/20 bg-primary/5 p-3 sm:p-5">
        <div className="space-y-2">
          <div className="text-sm font-bold">Predict: what will {senders === 2 ? 'sender A’s' : 'the'} window do next?</div>
          <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label="What will the window do next?">
            {guesses.map((item) => <button key={item.id} type="button" className="btn btn-secondary h-auto min-h-11 px-2 py-2 text-sm normal-case" disabled={isFinished || isPlaying} onClick={() => guess(item.id)}>{item.label}</button>)}
          </div>
          <p className="text-xs leading-5 text-base-content/70">Each prediction moves one round trip forward. Correct so far: {score.right} of {score.total}.</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn btn-primary h-auto min-h-11 px-2 py-2 text-sm normal-case" disabled={isFinished} onClick={play}>{prefersReducedMotion ? 'Show result' : isPlaying ? 'Pause' : 'Run'}</button>
          <button type="button" className="btn btn-ghost h-auto min-h-11 bg-base-200/70 px-2 py-2 text-sm normal-case" disabled={roundIndex === 0} onClick={rewind}>Rewind</button>
        </div>
        <div role="status" aria-live="polite" className="min-h-24 text-sm leading-5">
          {isPlaying ? 'Running…' : <>
            {feedback ? <strong className="block">{feedback}</strong> : null}
            <span className="block">{`Round ${roundIndex}: ${describeRound()}`}</span>
          </>}
        </div>
        <div className="rounded-2xl bg-base-100 p-3 sm:p-4">
          <table className="w-full text-right text-xs tabular-nums sm:text-sm">
            <caption className="pb-2 text-left text-sm font-bold">This round trip</caption>
            <tbody>
              <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">{senders === 2 ? 'Window of A' : 'Window'}</th><td className="font-bold">{round.windows[0]}</td></tr>
              {senders === 2 ? <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">Window of B</th><td className="font-bold">{round.windows[1] === 0 ? 'Not started' : round.windows[1]}</td></tr> : null}
              <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">Round-trip time</th><td>{formatTimes(round.roundTrip)}</td></tr>
              <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">Link use so far</th><td>{formatPercent(soFar.linkUse)}</td></tr>
              <tr className="border-t border-base-300"><th scope="row" className="py-2 text-left font-semibold">Dropped so far</th><td>{soFar.dropped}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <table className="w-full text-right text-xs tabular-nums sm:text-sm">
        <caption className="pb-3 text-left text-sm font-bold">Your latest full runs</caption>
        <thead><tr className="text-base-content/60"><th scope="col" className="pb-2 text-left font-semibold">Setup</th><th scope="col" className="pb-2 font-semibold">Link use</th><th scope="col" className="pb-2 font-semibold">Avg. trip</th><th scope="col" className="pb-2 font-semibold">Dropped</th></tr></thead>
        <tbody>
          {runs.length === 0 ? <tr className="border-t border-base-300"><td colSpan={4} className="py-2 text-left">Finish a run to compare settings here.</td></tr> : null}
          {runs.map((run, index) => <tr key={runs.length - index} className="border-t border-base-300"><td className="py-2 pr-2 text-left">Link {run.capacity}, queue {run.queue}, {run.signal === 'timeout' ? 'restart' : 'half'}{run.senders === 2 ? ', 2 senders' : ''}</td><td className="font-bold">{formatPercent(run.linkUse)}</td><td>{formatTimes(run.roundTrip)}</td><td>{run.dropped}</td></tr>)}
        </tbody>
      </table>
    </div>
    <p className="text-xs leading-5 text-base-content/60">This model moves in whole round trips and counts packets, not bytes. Every loss gives the signal you chose, and when the queue overflows, both senders notice. Resent packets are not shown. A round-trip time of 1× means the queue is empty. Many current systems use newer rules, such as CUBIC or BBR.</p>
  </div>;
}
