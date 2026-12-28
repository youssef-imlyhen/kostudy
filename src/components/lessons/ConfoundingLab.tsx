import { useState } from 'react';

type Guess = 'helps' | 'nothing' | 'hurts';
type View = 'together' | 'split';

// 100 students start behind and 100 start ahead, so every count is a whole number.
const GROUP_SIZE = 100;
const BASE_PASS = { behind: 40, ahead: 80 };
const START = { behindJoin: 80, aheadJoin: 20, effect: 10 };
const COIN_SHARE = 50;

const COLUMN_WIDTH = 124;
const BASELINE_Y = 176;
const PLOT_HEIGHT = 146;

const guesses: { id: Guess; label: string }[] = [
  { id: 'helps', label: 'It helps' },
  { id: 'nothing', label: 'It does nothing' },
  { id: 'hurts', label: 'It hurts' },
];

const views: { id: View; label: string }[] = [
  { id: 'together', label: 'Everyone together' },
  { id: 'split', label: 'Split by start' },
];

const toTenth = (value: number) => Math.round(value * 10) / 10;
const points = (value: number) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value)} points`;
const barHeight = (percent: number) => (percent / 100) * PLOT_HEIGHT;

const summarize = (behind: number, ahead: number, lift: number) => {
  const total = behind + ahead;
  const behindRate = BASE_PASS.behind + lift;
  const aheadRate = BASE_PASS.ahead + lift;
  const passed = (behind * behindRate + ahead * aheadRate) / 100;
  return { behind, ahead, total, behindRate, aheadRate, passed, rate: toTenth((passed / total) * 100) };
};

const compare = (together: number, effect: number, isSameMix: boolean) => {
  if (isSameMix) return 'Both columns have the same mix of students, so the two answers agree.';
  if (together === 0) return 'The totals show no gap, but tutoring does change results. The mix of students hides it.';
  if (effect === 0) return `Tutoring does nothing here. The mix of students alone makes it look ${together > 0 ? 'helpful' : 'harmful'}.`;
  if (Math.sign(together) !== Math.sign(effect)) return 'The totals point the wrong way. The two columns hold different kinds of students.';
  return `The totals point the right way, but they make the effect look ${Math.abs(together) > Math.abs(effect) ? 'bigger' : 'smaller'} than it is.`;
};

const guessFeedback: Record<Guess, string> = {
  helps: 'Right for the opening numbers, even though the totals suggest the opposite. Tutoring adds 10 points in each group.',
  nothing: 'Not quite. In the opening numbers, tutoring adds 10 points in each group.',
  hurts: 'The totals do suggest that. But in the opening numbers, tutoring adds 10 points in each group.',
};

export default function ConfoundingLab() {
  const [guess, setGuess] = useState<Guess | null>(null);
  const [view, setView] = useState<View>('together');
  const [isCoin, setIsCoin] = useState(false);
  const [chosenBehind, setChosenBehind] = useState(START.behindJoin);
  const [chosenAhead, setChosenAhead] = useState(START.aheadJoin);
  const [effect, setEffect] = useState(START.effect);

  const behindJoin = isCoin ? COIN_SHARE : chosenBehind;
  const aheadJoin = isCoin ? COIN_SHARE : chosenAhead;
  const tutored = summarize(behindJoin, aheadJoin, effect);
  const untutored = summarize(GROUP_SIZE - behindJoin, GROUP_SIZE - aheadJoin, 0);
  const together = toTenth(tutored.rate - untutored.rate);
  const joinGap = behindJoin - aheadJoin;
  const isSplit = view === 'split';
  const isRevealed = guess !== null;

  const columns = [
    { id: 'tutored', label: 'Tutored', x: 48, ...tutored },
    { id: 'untutored', label: 'Not tutored', x: 198, ...untutored },
  ];

  const submitGuess = (value: Guess) => {
    setGuess(value);
    setView('split');
  };

  const reset = () => {
    setGuess(null);
    setView('together');
    setIsCoin(false);
    setChosenBehind(START.behindJoin);
    setChosenAhead(START.aheadJoin);
    setEffect(START.effect);
  };

  const chartDescription = columns.map((column) => `${column.label}: ${column.passed} of ${column.total} students pass, or ${column.rate}%.${isSplit ? ` Of the ${column.behind} who started behind, ${column.behindRate}% pass. Of the ${column.ahead} who started ahead, ${column.aheadRate}% pass.` : ''}`).join(' ');

  const sliders = [
    { id: 'behind', label: 'Join, of 100 who start behind', value: behindJoin, min: 10, max: 90, text: `${behindJoin} of 100`, disabled: isCoin, onChange: setChosenBehind },
    { id: 'ahead', label: 'Join, of 100 who start ahead', value: aheadJoin, min: 10, max: 90, text: `${aheadJoin} of 100`, disabled: isCoin, onChange: setChosenAhead },
    { id: 'effect', label: 'Real effect of tutoring', value: effect, min: -20, max: 20, text: points(effect), disabled: false, onChange: setEffect },
  ];

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        {isRevealed && <div className="grid grid-cols-2 gap-2" role="group" aria-label="How to show the students">
          {views.map((option) => <button key={option.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${view === option.id ? 'btn-primary' : 'btn-outline'}`} aria-pressed={view === option.id} onClick={() => setView(option.id)}>{option.label}</button>)}
        </div>}
        <svg viewBox="0 0 342 226" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="confounding-title confounding-description">
          <title id="confounding-title">Share of students who pass, with and without tutoring</title>
          <desc id="confounding-description">{chartDescription}</desc>
          {[0, 50, 100].map((tick) => <g key={tick}>
            <line x1="42" x2="330" y1={BASELINE_Y - barHeight(tick)} y2={BASELINE_Y - barHeight(tick)} strokeWidth="1" className={tick === 0 ? 'stroke-base-content/50' : 'stroke-base-content/15'} />
            <text x="36" y={BASELINE_Y - barHeight(tick) + 3.5} textAnchor="end" fontSize="10" className="fill-base-content/60">{tick}%</text>
          </g>)}
          {columns.map((column) => {
            const behindWidth = (column.behind / column.total) * COLUMN_WIDTH;
            const blocks = isSplit
              ? [
                { id: 'behind', x: column.x, width: behindWidth, rate: column.behindRate, tone: 'fill-secondary/70' },
                { id: 'ahead', x: column.x + behindWidth, width: COLUMN_WIDTH - behindWidth, rate: column.aheadRate, tone: 'fill-primary/70' },
              ]
              : [{ id: 'all', x: column.x, width: COLUMN_WIDTH, rate: column.rate, tone: 'fill-base-content/40' }];
            const averageY = BASELINE_Y - barHeight(column.rate);
            return <g key={column.id}>
              {blocks.map((block) => <rect key={block.id} x={block.x} y={BASELINE_Y - barHeight(block.rate)} width={block.width} height={barHeight(block.rate)} strokeWidth="1.5" className={`${block.tone} stroke-base-100`} />)}
              {isSplit && <line x1={column.x - 4} x2={column.x + COLUMN_WIDTH + 4} y1={averageY} y2={averageY} strokeWidth="2" strokeDasharray="5 4" className="stroke-base-content" />}
              {blocks.map((block) => <text key={block.id} x={block.x + block.width / 2} y={BASELINE_Y - barHeight(block.rate) - 6} textAnchor="middle" fontSize="12" fontWeight="700" strokeWidth="4" style={{ paintOrder: 'stroke' }} className="fill-base-content stroke-base-100">{block.rate}%</text>)}
              <text x={column.x + COLUMN_WIDTH / 2} y="195" textAnchor="middle" fontSize="12" fontWeight="700" className="fill-base-content">{column.label}</text>
              <text x={column.x + COLUMN_WIDTH / 2} y="212" textAnchor="middle" fontSize="11" className="fill-base-content/70">{column.passed} of {column.total} pass</text>
            </g>;
          })}
        </svg>
        <p className="text-xs leading-5 text-base-content/60">{isSplit
          ? 'In each column, the left block is students who started behind and the right block is students who started ahead. A wider block means more students. Dashed line = pass rate for the whole column.'
          : 'Each bar shows the pass rate for everyone in that column.'}</p>
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div role="status" aria-live="polite">
          <dl className="grid gap-2">
            <div className="rounded-2xl border-l-4 border-base-content/40 bg-base-100 px-4 py-3">
              <dt className="text-xs font-bold uppercase tracking-wider text-base-content/60">Gap in the totals</dt>
              <dd className="mt-1 text-2xl font-black">{points(together)}</dd>
            </div>
            <div className="rounded-2xl border-l-4 border-primary bg-base-100 px-4 py-3">
              <dt className="text-xs font-bold uppercase tracking-wider text-base-content/60">Gap inside each group</dt>
              <dd className="mt-1 text-2xl font-black">{isRevealed ? points(effect) : 'Guess first'}</dd>
            </div>
          </dl>
          {isRevealed && <p className="mt-3 min-h-16 text-sm leading-5">{compare(together, effect, joinGap === 0)}</p>}
        </div>

        {guess === null
          ? <div>
            <div className="text-sm font-bold">What does tutoring really do to a student’s chance of passing?</div>
            <div className="mt-2 grid gap-2" role="group" aria-label="Your guess">
              {guesses.map((option) => <button key={option.id} type="button" className="btn btn-outline h-auto min-h-11 px-3 py-2 text-sm normal-case" onClick={() => submitGuess(option.id)}>{option.label}</button>)}
            </div>
          </div>
          : <div className="space-y-3">
            <p className="text-sm leading-5"><span className="font-bold">Your guess: {guesses.find((option) => option.id === guess)?.label.toLowerCase()}.</span> {guessFeedback[guess]}</p>
            <button type="button" className="btn btn-ghost min-h-11 w-full text-xs normal-case" onClick={reset}>Start again</button>
          </div>}
      </div>
    </div>

    {isRevealed && <>
      <div className="lab-grid lab-grid-wide">
        <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
          <svg viewBox="0 0 342 158" className="w-full" role="img" aria-labelledby="confounding-arrows-title confounding-arrows-description">
            <title id="confounding-arrows-title">What affects what</title>
            <desc id="confounding-arrows-description">{`Starting point affects passing. Starting point ${joinGap === 0 ? 'does not affect' : 'affects'} who gets tutoring. Tutoring ${effect === 0 ? 'does not affect' : 'affects'} passing.`}</desc>
            <defs>
              <marker id="confounding-arrowhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto">
                <path d="M0 0 L10 5 L0 10 Z" className="fill-base-content" />
              </marker>
            </defs>
            <line x1="142" y1="38" x2="82" y2="112" strokeWidth={joinGap === 0 ? 1.5 : 1.5 + Math.abs(joinGap) / 25} strokeDasharray={joinGap === 0 ? '3 5' : undefined} markerEnd={joinGap === 0 ? undefined : 'url(#confounding-arrowhead)'} className={joinGap === 0 ? 'stroke-base-content/40' : 'stroke-base-content'} />
            <line x1="200" y1="38" x2="260" y2="112" strokeWidth="3" markerEnd="url(#confounding-arrowhead)" className="stroke-base-content" />
            <line x1="122" y1="130" x2="218" y2="130" strokeWidth={effect === 0 ? 1.5 : 1.5 + Math.abs(effect) / 8} strokeDasharray={effect === 0 ? '3 5' : undefined} markerEnd={effect === 0 ? undefined : 'url(#confounding-arrowhead)'} className={effect === 0 ? 'stroke-base-content/40' : 'stroke-base-content'} />
            {[
              { label: 'Starting point', x: 116, y: 6, width: 110 },
              { label: 'Tutoring', x: 20, y: 114, width: 100 },
              { label: 'Passing', x: 222, y: 114, width: 100 },
            ].map((node) => <g key={node.label}>
              <rect x={node.x} y={node.y} width={node.width} height="32" rx="10" strokeWidth="1.5" className="fill-base-100 stroke-base-content/50" />
              <text x={node.x + node.width / 2} y={node.y + 20.5} textAnchor="middle" fontSize="12" fontWeight="700" className="fill-base-content">{node.label}</text>
            </g>)}
            {joinGap === 0 && <text x="98" y="74" textAnchor="end" fontSize="11" className="fill-base-content/70">no link</text>}
            {effect === 0 && <text x="170" y="122" textAnchor="middle" fontSize="11" className="fill-base-content/70">no link</text>}
          </svg>
          <p className="mt-2 text-xs leading-5 text-base-content/60">An arrow means “affects.” A thin dotted line means there is no link at these settings.</p>
        </div>

        <div className="space-y-4">
          <div>
            <div className="text-sm font-bold">Who decides which students get tutoring?</div>
            <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Who decides which students get tutoring">
              {[{ label: 'Students choose', value: false }, { label: 'A coin flip', value: true }].map((option) => <button key={option.label} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${isCoin === option.value ? 'btn-accent' : 'btn-outline'}`} aria-pressed={isCoin === option.value} onClick={() => setIsCoin(option.value)}>{option.label}</button>)}
            </div>
          </div>
          {sliders.map((slider) => <label key={slider.id} className="block space-y-2"><span className="flex justify-between gap-3 text-sm"><span>{slider.label}</span><span className="shrink-0 font-bold">{slider.text}</span></span><input className="range range-accent range-sm disabled:opacity-50" type="range" min={slider.min} max={slider.max} step="10" value={slider.value} disabled={slider.disabled} aria-valuetext={slider.text} onChange={(event) => slider.onChange(Number(event.target.value))} /></label>)}
        </div>
      </div>
      <p className="text-xs leading-5 text-base-content/60">A teaching model with invented numbers. Starting point is the only confounder here, and tutoring changes both groups by the same amount. The coin splits each group exactly in half. Real coin flips are uneven by luck, especially in small groups, and real data can hide confounders that nobody measured.</p>
    </>}
  </div>;
}
