import { useState } from 'react';

type Choice = 0 | 1;
type Payoff = [number, number];
type ScenarioId = 'kitchen' | 'meetup' | 'call' | 'hide';

interface Scenario {
  id: ScenarioId;
  label: string;
  story: string;
  you: string;
  them: string;
  choices: [string, string];
  // payoffs[your choice][their choice] = [your payoff, their payoff]
  payoffs: [[Payoff, Payoff], [Payoff, Payoff]];
}

const CHOICES: Choice[] = [0, 1];
const MAX_COST = 4;
const MAX_TRAIL = 6;
const BAR_MIN = -4;
const BAR_SPAN = 10;

const scenarios: Scenario[] = [
  { id: 'kitchen', label: 'Shared kitchen', story: 'You and a flatmate each decide whether to clean up after cooking.', you: 'You', them: 'Flatmate', choices: ['Clean', 'Skip'], payoffs: [[[4, 4], [0, 6]], [[6, 0], [2, 2]]] },
  { id: 'meetup', label: 'Lost phone signal', story: 'You and a friend must each pick a meeting place without talking.', you: 'You', them: 'Friend', choices: ['Café', 'Park'], payoffs: [[[4, 4], [0, 0]], [[0, 0], [2, 2]]] },
  { id: 'call', label: 'Who calls?', story: 'The heating is broken. One call to the landlord fixes it for both of you.', you: 'You', them: 'Neighbor', choices: ['Call', 'Wait'], payoffs: [[[3, 3], [3, 5]], [[5, 3], [0, 0]]] },
  { id: 'hide', label: 'Hide and seek', story: 'You search one place. The hider wants to be in the other one.', you: 'You (seeker)', them: 'Hider', choices: ['Garden', 'Attic'], payoffs: [[[4, 0], [0, 4]], [[0, 4], [4, 0]]] },
];

const other = (choice: Choice): Choice => (choice === 0 ? 1 : 0);
const formatPayoff = (value: number) => String(value).replace('-', '−');

const analyze = (scenario: Scenario, cost: number) => {
  const payoff = (yours: Choice, theirs: Choice): Payoff => {
    const [you, them] = scenario.payoffs[yours][theirs];
    return [you - (yours === 1 ? cost : 0), them - (theirs === 1 ? cost : 0)];
  };
  // A tie still counts as a best reply because switching would not help.
  const youBest = (yours: Choice, theirs: Choice) => payoff(yours, theirs)[0] >= payoff(other(yours), theirs)[0];
  const themBest = (yours: Choice, theirs: Choice) => payoff(yours, theirs)[1] >= payoff(yours, other(theirs))[1];
  const isStable = (yours: Choice, theirs: Choice) => youBest(yours, theirs) && themBest(yours, theirs);
  const cells = CHOICES.flatMap((yours) => CHOICES.map((theirs) => ({ yours, theirs })));
  const betterForBoth = (yours: Choice, theirs: Choice) => cells.find((cell) => {
    const candidate = payoff(cell.yours, cell.theirs);
    const current = payoff(yours, theirs);
    return candidate[0] > current[0] && candidate[1] > current[1];
  });
  const youDominant = CHOICES.find((mine) => CHOICES.every((theirs) => payoff(mine, theirs)[0] > payoff(other(mine), theirs)[0]));
  const themDominant = CHOICES.find((theirs) => CHOICES.every((mine) => payoff(mine, theirs)[1] > payoff(mine, other(theirs))[1]));
  return { payoff, youBest, themBest, isStable, betterForBoth, youDominant, themDominant, stableCells: cells.filter((cell) => isStable(cell.yours, cell.theirs)) };
};

export default function PayoffMatrixLab() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('kitchen');
  const [yours, setYours] = useState<Choice>(0);
  const [theirs, setTheirs] = useState<Choice>(0);
  const [cost, setCost] = useState(0);
  const [showReplies, setShowReplies] = useState(false);
  const [trail, setTrail] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0];
  const game = analyze(scenario, cost);
  const [yourPayoff, theirPayoff] = game.payoff(yours, theirs);
  const cellName = (mine: Choice, others: Choice) => `${scenario.choices[mine]} / ${scenario.choices[others]}`;

  const startAt = (mine: Choice, others: Choice) => {
    setYours(mine);
    setTheirs(others);
    setTrail([]);
    setMessage('');
  };

  const chooseScenario = (id: ScenarioId) => {
    setScenarioId(id);
    setCost(0);
    setShowReplies(false);
    startAt(0, 0);
  };

  const testSwitch = (player: 'you' | 'them') => {
    const nextYours = player === 'you' ? other(yours) : yours;
    const nextTheirs = player === 'them' ? other(theirs) : theirs;
    const index = player === 'you' ? 0 : 1;
    const name = player === 'you' ? 'You' : scenario.them;
    const before = game.payoff(yours, theirs)[index];
    const after = game.payoff(nextYours, nextTheirs)[index];
    const nextChoice = scenario.choices[player === 'you' ? nextYours : nextTheirs];
    const change = `${formatPayoff(before)} → ${formatPayoff(after)}`;

    if (after > before) {
      setTrail([...(trail.length ? trail : [cellName(yours, theirs)]), cellName(nextYours, nextTheirs)].slice(-MAX_TRAIL));
      setYours(nextYours);
      setTheirs(nextTheirs);
      setMessage(`${name} switched to ${nextChoice}: ${change}. Does the other player still want to stay?`);
      return;
    }
    setMessage(after === before
      ? `${name} stayed. Switching to ${nextChoice} would change nothing (${change}).`
      : `${name} stayed. Switching to ${nextChoice} would lose (${change}).`);
  };

  const describeGame = () => {
    const { stableCells } = game;
    if (stableCells.length === 0) return 'No cell is stable. In every cell, one player gains by switching, so the best plan is to be unpredictable.';
    const names = stableCells.map((cell) => cellName(cell.yours, cell.theirs)).join(' and ');
    const trapped = stableCells.find((cell) => game.betterForBoth(cell.yours, cell.theirs));
    const better = trapped && game.betterForBoth(trapped.yours, trapped.theirs);
    const trap = trapped && better ? ` Both players would prefer ${cellName(better.yours, better.theirs)} to ${cellName(trapped.yours, trapped.theirs)}, but neither can get there alone.` : '';
    return `${stableCells.length === 1 ? 'Stable cell' : 'Stable cells'}: ${names}.${trap}`;
  };

  const describeDominance = () => {
    if (game.youDominant === undefined && game.themDominant === undefined) return 'Neither player has one choice that is always strictly better.';
    const parts: string[] = [];
    if (game.youDominant !== undefined) parts.push(`${scenario.choices[game.youDominant]} is always better for you`);
    if (game.themDominant !== undefined) parts.push(`${scenario.choices[game.themDominant]} is always better for the ${scenario.them.toLowerCase()}`);
    return `${parts.join('. ')}.`;
  };

  const comparisons = [
    { key: 'you', title: `If the ${scenario.them.toLowerCase()} keeps ${scenario.choices[theirs]}, you get`, current: yours, values: CHOICES.map((choice) => game.payoff(choice, theirs)[0]), fill: 'bg-primary' },
    { key: 'them', title: `If you keep ${scenario.choices[yours]}, the ${scenario.them.toLowerCase()} gets`, current: theirs, values: CHOICES.map((choice) => game.payoff(yours, choice)[1]), fill: 'bg-secondary' },
  ];

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Situation">
      {scenarios.map((item) => <button key={item.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${item.id === scenarioId ? 'btn-primary' : 'btn-outline'}`} aria-pressed={item.id === scenarioId} onClick={() => chooseScenario(item.id)}>{item.label}</button>)}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <p className="mb-3 text-sm font-bold leading-6">{scenario.story}</p>
        <table className="w-full table-fixed border-separate border-spacing-1.5 text-xs">
          <caption className="sr-only">{`Payoffs for ${scenario.label}. Rows are your choice. Columns are the ${scenario.them.toLowerCase()}'s choice.`}</caption>
          <thead>
            <tr><td className="w-16" /><th scope="colgroup" colSpan={2} className="pb-1 text-center font-bold text-secondary">{scenario.them} chooses</th></tr>
            <tr><th scope="col" className="text-left font-bold text-primary">You choose</th>{CHOICES.map((choice) => <th key={choice} scope="col" className="pb-1 text-center font-semibold">{scenario.choices[choice]}</th>)}</tr>
          </thead>
          <tbody>
            {CHOICES.map((mine) => <tr key={mine}>
              <th scope="row" className="text-left font-semibold">{scenario.choices[mine]}</th>
              {CHOICES.map((others) => {
                const [you, them] = game.payoff(mine, others);
                const isCurrent = mine === yours && others === theirs;
                const youMark = showReplies && game.youBest(mine, others);
                const themMark = showReplies && game.themBest(mine, others);
                const stable = youMark && themMark;
                const label = `${cellName(mine, others)}. You get ${formatPayoff(you)}${youMark ? ', a best reply' : ''}. ${scenario.them} gets ${formatPayoff(them)}${themMark ? ', a best reply' : ''}.${stable ? ' Stable.' : ''}`;
                return <td key={others} className="p-0">
                  <button type="button" className={`flex min-h-24 w-full flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${isCurrent ? 'border-base-content bg-base-100' : 'border-transparent bg-base-100/60'}`} aria-label={label} aria-pressed={isCurrent} onClick={() => startAt(mine, others)}>
                    <span className="flex items-baseline gap-3 text-2xl font-black">
                      <span className={`text-primary ${youMark ? 'underline decoration-4 underline-offset-4' : ''}`}>{formatPayoff(you)}</span>
                      <span className={`text-secondary ${themMark ? 'underline decoration-4 underline-offset-4' : ''}`}>{formatPayoff(them)}</span>
                    </span>
                    <span className="min-h-4 text-[11px] font-bold">{stable ? 'Stable' : isCurrent ? 'You are here' : ''}</span>
                  </button>
                </td>;
              })}
            </tr>)}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-base-content/60">First number = your payoff · Second = {scenario.them.toLowerCase()}’s payoff{showReplies ? ' · Underlined = best reply' : ''}</p>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">{cellName(yours, theirs)}</div>
          <div className="mt-2 text-4xl font-black"><span className="text-primary">{formatPayoff(yourPayoff)}</span><span className="px-2 text-base-content/40">·</span><span className="text-secondary">{formatPayoff(theirPayoff)}</span></div>
          <p className="mt-3 min-h-16 text-sm leading-5">{message || 'Predict first: would either player gain by switching alone? Then test each one.'}</p>
        </div>
        <div className="grid gap-2">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn btn-primary min-h-11 px-2 text-xs normal-case" onClick={() => testSwitch('you')}>Test your switch</button>
            <button type="button" className="btn btn-secondary min-h-11 px-2 text-xs normal-case" onClick={() => testSwitch('them')}>Test their switch</button>
          </div>
          <button type="button" className="btn btn-outline min-h-11" aria-pressed={showReplies} onClick={() => setShowReplies(!showReplies)}>{showReplies ? 'Hide best replies' : 'Show best replies'}</button>
        </div>
      </div>
    </div>

    <label className="block space-y-2"><span className="flex justify-between gap-3 text-sm"><span>Cost added to choosing {scenario.choices[1]} (both players)</span><span className="font-bold">{cost}</span></span><input className="range range-accent range-sm" type="range" min="0" max={MAX_COST} step="1" value={cost} aria-valuetext={`Cost ${cost}`} onChange={(event) => { setCost(Number(event.target.value)); setTrail([]); setMessage(''); }} /></label>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        {comparisons.map((comparison) => <div key={comparison.key}>
          <div className="mb-2 text-sm font-bold">{comparison.title}</div>
          <ul className="space-y-2">
            {CHOICES.map((choice) => {
              const value = comparison.values[choice];
              return <li key={choice} className="flex items-center gap-3 text-xs">
                <span className={`w-24 shrink-0 ${choice === comparison.current ? 'font-bold' : ''}`}>{scenario.choices[choice]}{choice === comparison.current ? ' (now)' : ''}</span>
                <span className="relative h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-base-100" aria-hidden="true">
                  <span className={`absolute inset-y-0 ${value < 0 ? 'bg-error' : comparison.fill}`} style={{ left: `${((Math.min(0, value) - BAR_MIN) / BAR_SPAN) * 100}%`, width: `${(Math.abs(value) / BAR_SPAN) * 100}%` }} />
                  <span className="absolute inset-y-0 w-0.5 bg-base-content/60" style={{ left: `${(-BAR_MIN / BAR_SPAN) * 100}%` }} />
                </span>
                <span className="w-8 shrink-0 text-right font-bold">{formatPayoff(value)}</span>
              </li>;
            })}
          </ul>
        </div>)}
        <p className="text-xs text-base-content/60">Vertical line = 0</p>
      </div>

      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div><div className="text-sm font-bold">Path of switches</div>
          {trail.length === 0
            ? <p className="mt-1 text-xs leading-5 text-base-content/60">No switches yet. Keep testing both players until neither one moves.</p>
            : <ol className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">{trail.map((cell, index) => <li key={index} className="rounded-xl bg-base-100 px-3 py-2">{index > 0 ? '→ ' : ''}{cell}</li>)}</ol>}
        </div>
        <div><div className="text-sm font-bold">What the best replies show</div>
          {showReplies
            ? <div className="mt-1 space-y-2 text-sm leading-6"><p>{describeGame()}</p><p>{describeDominance()}</p></div>
            : <p className="mt-1 text-xs leading-5 text-base-content/60">Find the stable cells yourself, then show the best replies to check.</p>}
        </div>
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">Payoffs are made-up scores for how much each person values an outcome, including any care for the other person. The model assumes one round, simultaneous choices, and players who know the payoffs. Real people talk, make mistakes, and meet again.</p>
  </div>;
}
