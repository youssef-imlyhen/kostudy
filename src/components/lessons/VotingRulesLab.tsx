import { useState } from 'react';
import {
  condorcetWinner,
  headToHeadLead,
  headToHeadWins,
  OPTIONS,
  placeCount,
  points,
  rankByFirstChoices,
  rankByPoints,
  rankHeadToHead,
  runRunoff,
  totalVoters,
  votesFor,
  type Ballot,
  type Option,
  type Ranking,
  type VoterGroup,
} from '../../utils/voting';

const names: Record<Option, string> = { beach: 'Beach', city: 'City', mountains: 'Mountains' };
const fills: Record<Option, string> = { beach: 'fill-primary', city: 'fill-secondary', mountains: 'fill-accent' };
const textFills: Record<Option, string> = { beach: 'fill-primary-content', city: 'fill-secondary-content', mountains: 'fill-accent-content' };

const ballotLabel = (ballot: Ballot) => ballot.map((option) => names[option]).join(', ');
const tierLabel = (tier: Option[]) => tier.map((option) => names[option]).join(' and ');
const topLabel = (ranking: Ranking) => (ranking[0].length > 1 ? `Tie: ${tierLabel(ranking[0])}` : names[ranking[0][0]]);
const withVoters = (ballots: Ballot[], sizes: number[]): VoterGroup[] => ballots.map((ballot, index) => ({ ballot, voters: sizes[index] }));
const replaceAt = <T,>(items: T[], index: number, value: T): T[] => items.map((item, position) => (position === index ? value : item));

function Choices<T extends string | number>({ label, options, value, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return <div>
    <div className="mb-2 text-sm">{label}</div>
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => <button key={option.id} type="button" className={`btn h-auto min-h-11 flex-1 px-3 py-2 text-xs normal-case ${option.id === value ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={option.id === value} onClick={() => onChange(option.id)}>{option.label}</button>)}
    </div>
  </div>;
}

function GroupSliders({ ballots, sizes, max, onChange }: { ballots: Ballot[]; sizes: number[]; max: number; onChange: (next: number[]) => void }) {
  return <div className="space-y-4">
    {ballots.map((ballot, index) => {
      const voters = `${sizes[index]} ${sizes[index] === 1 ? 'voter' : 'voters'}`;
      return <label key={ballotLabel(ballot)} className="block space-y-2">
        <span className="flex justify-between gap-3 text-sm"><span>{ballotLabel(ballot)}</span><span className="shrink-0 font-bold tabular-nums">{voters}</span></span>
        <input className="range range-primary range-sm" type="range" min="1" max={max} step="1" value={sizes[index]} aria-valuetext={voters} onChange={(event) => onChange(replaceAt(sizes, index, Number(event.target.value)))} />
      </label>;
    })}
  </div>;
}

function Result({ label, value, children }: { label: string; value: string; children: string }) {
  return <div className="text-center" role="status" aria-live="polite">
    <div className="text-xs font-bold uppercase tracking-wider text-primary">{label}</div>
    <div className="mt-1 text-2xl font-black sm:text-3xl">{value}</div>
    <p className="mt-2 min-h-16 text-sm leading-5">{children}</p>
  </div>;
}

type Rule = 'first' | 'runoff' | 'points' | 'pairs';

const rules: { id: Rule; label: string }[] = [
  { id: 'first', label: 'First choices' },
  { id: 'runoff', label: 'Runoff' },
  { id: 'points', label: 'Points' },
  { id: 'pairs', label: 'Head-to-head' },
];

const rankWith = (rule: Rule, groups: VoterGroup[]): Ranking | null => {
  if (rule === 'first') return rankByFirstChoices(groups);
  if (rule === 'runoff') return runRunoff(groups).ranking;
  if (rule === 'points') return rankByPoints(groups);
  return rankHeadToHead(groups);
};

const winnerWith = (rule: Rule, groups: VoterGroup[]): string => {
  if (rule === 'pairs') {
    const winner = condorcetWinner(groups);
    return winner ? names[winner] : 'No clear winner';
  }
  const ranking = rankWith(rule, groups);
  return ranking ? topLabel(ranking) : 'No clear winner';
};

const tripBallots: Ballot[] = [
  ['beach', 'city', 'mountains'],
  ['mountains', 'city', 'beach'],
  ['city', 'mountains', 'beach'],
];
const tripSizes = [8, 7, 4];

const BAR_LEFT = 78;
const BAR_WIDTH = 214;

function RulesPanel() {
  const [sizes, setSizes] = useState(tripSizes);
  const [rule, setRule] = useState<Rule>('first');

  const groups = withVoters(tripBallots, sizes);
  const { eliminated } = runRunoff(groups);
  const finalists = OPTIONS.filter((option) => option !== eliminated);
  const winner = winnerWith(rule, groups);

  const bars = OPTIONS.map((option) => {
    const first = placeCount(groups, option, 0);
    if (rule === 'first') return { option, base: first, extra: 0, label: `${first}` };
    if (rule === 'points') return { option, base: points(groups, option), extra: 0, label: `${points(groups, option)}` };
    if (rule === 'pairs') return { option, base: headToHeadWins(groups, option), extra: 0, label: `${headToHeadWins(groups, option)}` };
    if (option === eliminated) return { option, base: first, extra: 0, label: `${first}, out` };
    const final = votesFor(groups, option, finalists.find((rival) => rival !== option)!);
    return { option, base: first, extra: final - first, label: `${final}` };
  });
  const scale = rule === 'pairs' ? 2 : Math.max(...bars.map((bar) => bar.base + bar.extra));
  const units: Record<Rule, string> = {
    first: 'Number of first choices',
    runoff: 'Votes in the final round',
    points: 'Points: 2 for first place, 1 for second place',
    pairs: 'Number of one-against-one votes won',
  };

  const explain = () => {
    if (rule === 'first') return 'Only the top of each ballot counts. The rest of the ranking is ignored.';
    if (rule === 'runoff') return `${names[eliminated]} has the fewest first choices and goes out. Its votes move to the next option on those ballots.`;
    if (rule === 'points') return 'Second places count too, so an option that many voters like fairly well can win.';
    return condorcetWinner(groups)
      ? `${winner} beats each of the other options when only two are compared.`
      : 'At least one pair is a tie, so no option beats both of the others.';
  };
  const winners = rules.map((item) => ({ ...item, winner: winnerWith(item.id, groups) }));
  const agree = winners.every((item) => item.winner === winners[0].winner);

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 158" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="voting-rules-title voting-rules-description">
        <title id="voting-rules-title">{units[rule]}</title>
        <desc id="voting-rules-description">{bars.map((bar) => `${names[bar.option]}: ${bar.label}`).join('. ')}.</desc>
        <text x="12" y="20" fontSize="11" className="fill-base-content/70">{units[rule]}</text>
        {bars.map((bar, index) => {
          const y = 34 + index * 40;
          const baseWidth = bar.base / scale * BAR_WIDTH;
          const extraWidth = bar.extra / scale * BAR_WIDTH;
          const isOut = rule === 'runoff' && bar.option === eliminated;
          return <g key={bar.option}>
            <text x={BAR_LEFT - 8} y={y + 18} textAnchor="end" fontSize="12" className="fill-base-content">{names[bar.option]}</text>
            <rect x={BAR_LEFT} y={y} width={baseWidth} height="26" rx="3" className={fills[bar.option]} opacity={isOut ? 0.3 : 1} />
            {bar.extra > 0 && <rect x={BAR_LEFT + baseWidth} y={y + 1} width={extraWidth} height="24" strokeWidth="1.5" strokeDasharray="4 3" className={`${fills[bar.option]} stroke-base-content`} fillOpacity="0.4" />}
            <text x={isOut ? BAR_LEFT + baseWidth + 8 : BAR_LEFT + baseWidth + extraWidth + 8} y={y + 18} fontSize="12" fontWeight="700" className="fill-base-content">{bar.label}</text>
          </g>;
        })}
      </svg>
      {rule === 'runoff' && <p className="text-xs leading-5 text-base-content/70">The dashed part shows votes that moved from {names[eliminated]}.</p>}
      <GroupSliders ballots={tripBallots} sizes={sizes} max={12} onChange={setSizes} />
      <button type="button" className="btn btn-ghost btn-sm min-h-11" onClick={() => setSizes(tripSizes)}>Reset the voters</button>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Choices label="Voting rule" options={rules} value={rule} onChange={setRule} />
      <Result label="Winner" value={winner}>{explain()}</Result>
      <table className="w-full rounded-2xl bg-base-100 text-sm">
        <caption className="mb-2 text-left text-sm font-bold">Same ballots, every rule</caption>
        <thead className="sr-only"><tr><th scope="col">Rule</th><th scope="col">Winner</th></tr></thead>
        <tbody>
          {winners.map((item) => <tr key={item.id}>
            <th scope="row" className="px-4 py-2 text-left font-normal">{item.label}</th>
            <td className="px-4 py-2 text-right font-bold">{item.winner}</td>
          </tr>)}
        </tbody>
      </table>
      <p className="text-sm">{agree ? 'All four rules agree for these voters.' : 'The rules do not all agree, although the ballots are the same.'}</p>
      <p className="text-xs leading-5 text-base-content/60">If two options have the same number of first choices, the one with more second choices is placed higher.</p>
    </div>
  </div>;
}

const cycleBallots: Ballot[] = [
  ['beach', 'city', 'mountains'],
  ['city', 'mountains', 'beach'],
  ['mountains', 'beach', 'city'],
];
const cycleSizes = [5, 4, 3];

type Pair = 'beach-city' | 'city-mountains' | 'mountains-beach';

const pairs: { id: Pair; a: Option; b: Option; third: Option; label: string }[] = [
  { id: 'beach-city', a: 'beach', b: 'city', third: 'mountains', label: 'Beach or City' },
  { id: 'city-mountains', a: 'city', b: 'mountains', third: 'beach', label: 'City or Mountains' },
  { id: 'mountains-beach', a: 'mountains', b: 'beach', third: 'city', label: 'Mountains or Beach' },
];

const spots: Record<Option, { x: number; y: number }> = {
  beach: { x: 170, y: 38 },
  city: { x: 278, y: 182 },
  mountains: { x: 62, y: 182 },
};
const scoreSpots: Record<Pair, { x: number; y: number }> = {
  'beach-city': { x: 256, y: 104 },
  'city-mountains': { x: 170, y: 206 },
  'mountains-beach': { x: 84, y: 104 },
};

const majorityOf = (groups: VoterGroup[], a: Option, b: Option): Option | null => {
  const lead = headToHeadLead(groups, a, b);
  return lead === 0 ? null : lead > 0 ? a : b;
};

function Contest({ groups, pair }: { groups: VoterGroup[]; pair: typeof pairs[number] }) {
  const winner = majorityOf(groups, pair.a, pair.b);
  const from = spots[winner ?? pair.a];
  const to = spots[winner === pair.b ? pair.a : pair.b];
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const [ux, uy] = [(to.x - from.x) / length, (to.y - from.y) / length];
  // Keeps the line clear of the rounded labels, which are wider than they are tall.
  const gap = Math.abs(uy) < 0.1 ? 50 : 28;
  const start = { x: from.x + ux * gap, y: from.y + uy * gap };
  const end = { x: to.x - ux * gap, y: to.y - uy * gap };
  const head = [[end.x, end.y], [end.x - ux * 11 - uy * 6, end.y - uy * 11 + ux * 6], [end.x - ux * 11 + uy * 6, end.y - uy * 11 - ux * 6]];
  const score = [votesFor(groups, pair.a, pair.b), votesFor(groups, pair.b, pair.a)].sort((x, y) => y - x);

  return <g>
    <line x1={start.x} y1={start.y} x2={winner ? end.x - ux * 9 : end.x} y2={winner ? end.y - uy * 9 : end.y} strokeWidth="2.5" strokeDasharray={winner ? undefined : '5 4'} className="stroke-base-content/70" />
    {winner && <polygon points={head.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} className="fill-base-content/70" />}
    <text x={scoreSpots[pair.id].x} y={scoreSpots[pair.id].y} textAnchor="middle" fontSize="13" fontWeight="700" className="fill-base-content">{score[0]}–{score[1]}</text>
  </g>;
}

function CyclePanel() {
  const [sizes, setSizes] = useState(cycleSizes);
  const [firstVote, setFirstVote] = useState<Pair>('beach-city');

  const groups = withVoters(cycleBallots, sizes);
  const total = totalVoters(groups);
  const winner = condorcetWinner(groups);
  const hasTie = pairs.some((pair) => majorityOf(groups, pair.a, pair.b) === null);
  const results = pairs.map((pair) => {
    const pairWinner = majorityOf(groups, pair.a, pair.b);
    return pairWinner ? `${names[pairWinner]} beats ${names[pairWinner === pair.a ? pair.b : pair.a]}` : `${names[pair.a]} and ${names[pair.b]} tie`;
  });

  const explain = () => {
    if (hasTie) return `One group is exactly half of the ${total} voters, so one pair is a tie. Add or remove one voter to decide it.`;
    if (winner) return `One group is now more than half of the ${total} voters, so its first choice wins both of its pairs.`;
    return 'Every option loses to another one. Whatever the group chooses, a majority prefers something else.';
  };

  const agenda = () => {
    const pair = pairs.find((item) => item.id === firstVote)!;
    const first = majorityOf(groups, pair.a, pair.b);
    if (!first) return 'The first vote is a tie, so this plan does not work here.';
    const last = majorityOf(groups, first, pair.third);
    if (!last) return `${names[first]} wins the first vote. The second vote, against ${names[pair.third]}, is a tie.`;
    return `${names[first]} wins the first vote. Then it meets ${names[pair.third]}, and ${names[last]} wins the trip.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 218" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="voting-cycle-title voting-cycle-description">
        <title id="voting-cycle-title">One-against-one votes between three options</title>
        <desc id="voting-cycle-description">{results.join('. ')}.</desc>
        {pairs.map((pair) => <Contest key={pair.id} groups={groups} pair={pair} />)}
        {OPTIONS.map((option) => <g key={option}>
          <rect x={spots[option].x - 44} y={spots[option].y - 16} width="88" height="32" rx="16" className={fills[option]} />
          <text x={spots[option].x} y={spots[option].y + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" className={textFills[option]}>{names[option]}</text>
        </g>)}
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Each arrow points from the winner to the loser of that pair. A dashed line is a tie.</p>
      <GroupSliders ballots={cycleBallots} sizes={sizes} max={12} onChange={setSizes} />
      <button type="button" className="btn btn-ghost btn-sm min-h-11" onClick={() => setSizes(cycleSizes)}>Reset the voters</button>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Wins every pair" value={winner ? names[winner] : hasTie ? 'Undecided' : 'Nobody: a circle'}>{explain()}</Result>
      <ul className="space-y-1 rounded-2xl bg-base-100 p-4 text-sm">
        {results.map((result) => <li key={result}>{result}</li>)}
      </ul>
      <Choices label="You run the meeting. Which vote comes first?" options={pairs} value={firstVote} onChange={setFirstVote} />
      <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5" aria-live="polite">{agenda()}</p>
      <p className="text-xs leading-5 text-base-content/60">The winner of the first vote meets the third option in a second vote. Everyone votes honestly.</p>
    </div>
  </div>;
}

type TestRule = Rule | 'one';
type Place = 0 | 1 | 2;

const testRules: { id: TestRule; label: string }[] = [...rules, { id: 'one', label: 'One voter decides' }];
const places: { id: Place; label: string }[] = [
  { id: 0, label: 'First' },
  { id: 1, label: 'Middle' },
  { id: 2, label: 'Last' },
];
const testGroups: { voters: number; order: [Option, Option] }[] = [
  { voters: 4, order: ['beach', 'city'] },
  { voters: 3, order: ['city', 'beach'] },
  { voters: 2, order: ['city', 'beach'] },
];
const startPlaces: Place[] = [2, 2, 2];

const insertMountains = ([upper, lower]: [Option, Option], place: Place): Ballot => {
  if (place === 0) return ['mountains', upper, lower];
  return place === 1 ? [upper, 'mountains', lower] : [upper, lower, 'mountains'];
};
const groupsAt = (positions: Place[]): VoterGroup[] =>
  testGroups.map(({ voters, order }, index) => ({ voters, ballot: insertMountains(order, positions[index]) }));

// The single voter who decides belongs to the first group.
const rankForTest = (rule: TestRule, groups: VoterGroup[]): Ranking | null =>
  (rule === 'one' ? groups[0].ballot.map((option) => [option]) : rankWith(rule, groups));

const beachCityOrder = (ranking: Ranking): string => {
  const beach = ranking.findIndex((tier) => tier.includes('beach'));
  const city = ranking.findIndex((tier) => tier.includes('city'));
  if (beach === city) return 'Beach and City are tied';
  return beach < city ? 'Beach is above City' : 'City is above Beach';
};

type Condition = 'always' | 'unanimous' | 'independent' | 'shared';

const conditions: { id: Condition; label: string }[] = [
  { id: 'always', label: 'Always gives a ranking' },
  { id: 'unanimous', label: 'Follows a unanimous preference' },
  { id: 'independent', label: 'Ignores the third option' },
  { id: 'shared', label: 'No single voter decides' },
];
const brokenCondition: Record<TestRule, Condition> = {
  first: 'independent',
  runoff: 'independent',
  points: 'independent',
  pairs: 'always',
  one: 'shared',
};

const COLUMNS = [8, 90, 172, 258];

function BallotColumn({ x, title, tiers }: { x: number; title: string; tiers: Ranking | null }) {
  return <g>
    <text x={x + 37} y="20" textAnchor="middle" fontSize="11" fontWeight="700" className="fill-base-content">{title}</text>
    {tiers
      ? tiers.flatMap((tier, tierIndex) => {
        const offset = tiers.slice(0, tierIndex).reduce((sum, previous) => sum + previous.length, 0);
        return tier.map((option, index) => <g key={option}>
          <rect x={x} y={32 + (offset + index) * 36} width="74" height="28" rx="6" className={fills[option]} />
          <text x={x + 37} y={50 + (offset + index) * 36} textAnchor="middle" fontSize="11.5" fontWeight="700" className={textFills[option]}>{names[option]}</text>
          {index > 0 && <text x={x + 37} y={32 + (offset + index) * 36 - 1} textAnchor="middle" fontSize="9" fontWeight="700" className="fill-base-content">tie</text>}
        </g>);
      })
      : <>
        <rect x={x} y="32" width="74" height="100" rx="6" fill="none" strokeWidth="1.5" strokeDasharray="5 4" className="stroke-base-content/60" />
        <text x={x + 37} y="78" textAnchor="middle" fontSize="11.5" fontWeight="700" className="fill-base-content">No</text>
        <text x={x + 37} y="94" textAnchor="middle" fontSize="11.5" fontWeight="700" className="fill-base-content">ranking</text>
      </>}
  </g>;
}

function ThirdOptionPanel() {
  const [positions, setPositions] = useState<Place[]>(startPlaces);
  const [rule, setRule] = useState<TestRule>('points');

  const groups = groupsAt(positions);
  const ranking = rankForTest(rule, groups);
  const startRanking = rankForTest(rule, groupsAt(startPlaces))!;
  const startOrder = beachCityOrder(startRanking);
  const order = ranking ? beachCityOrder(ranking) : 'No ranking';
  const isStart = positions.every((place, index) => place === startPlaces[index]);

  const explain = () => {
    if (!ranking) return 'The majorities go in a circle, so this rule cannot put the options in order.';
    if (isStart) return 'This is the start, with Mountains last for everyone. Now move Mountains.';
    if (order !== startOrder) return `At the start, ${startOrder.replace(' is ', ' was ').replace(' are ', ' were ')}. Nobody changed their mind about these two. Only Mountains moved.`;
    if (rule === 'pairs') return 'The order is the same as at the start. For this rule, look for ballots that give no ranking.';
    if (rule === 'one') return 'This order never changes, because the rule copies one voter from the first group and ignores the other eight.';
    return 'The order is the same as at the start. Try other places for Mountains.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 144" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="voting-third-title voting-third-description">
        <title id="voting-third-title">Three groups of ballots and the group ranking</title>
        <desc id="voting-third-description">{groups.map((group) => `${group.voters} voters rank ${ballotLabel(group.ballot)}`).join('. ')}. Group result: {ranking ? ranking.map(tierLabel).join(', then ') : 'no ranking'}.</desc>
        {groups.map((group, index) => <BallotColumn key={index} x={COLUMNS[index]} title={`${group.voters} voters`} tiers={group.ballot.map((option) => [option])} />)}
        <line x1="252" x2="252" y1="10" y2="134" strokeWidth="1" className="stroke-base-content/40" />
        <BallotColumn x={COLUMNS[3]} title="Result" tiers={ranking} />
      </svg>
      {testGroups.map((group, index) => <Choices
        key={index}
        label={`${group.voters} voters who prefer ${names[group.order[0]]} to ${names[group.order[1]]}: place Mountains`}
        options={places}
        value={positions[index]}
        onChange={(place) => setPositions(replaceAt(positions, index, place))}
      />)}
      <button type="button" className="btn btn-ghost btn-sm min-h-11" onClick={() => setPositions(startPlaces)}>Put Mountains last again</button>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Choices label="Rule to test" options={testRules} value={rule} onChange={setRule} />
      <Result label="Beach and City in the result" value={order}>{explain()}</Result>
      <table className="w-full rounded-2xl bg-base-100 text-sm">
        <caption className="mb-2 text-left text-sm font-bold">Arrow’s conditions for this rule</caption>
        <thead className="sr-only"><tr><th scope="col">Condition</th><th scope="col">Met?</th></tr></thead>
        <tbody>
          {conditions.map((condition) => {
            const isBroken = brokenCondition[rule] === condition.id;
            return <tr key={condition.id}>
              <th scope="row" className="px-4 py-2 text-left font-normal">{condition.label}</th>
              <td className={`px-4 py-2 text-right font-bold ${isBroken ? 'text-error' : ''}`}>{isBroken ? 'No' : 'Yes'}</td>
            </tr>;
          })}
        </tbody>
      </table>
      <p className="text-xs leading-5 text-base-content/60">“No” means that the rule fails for some set of ballots, not for every set. The theorem says that every ranked rule for three or more options has at least one “No”.</p>
    </div>
  </div>;
}

type View = 'rules' | 'cycle' | 'third';

const tabs: { id: View; label: string }[] = [
  { id: 'rules', label: 'Four rules' },
  { id: 'cycle', label: 'Majority circle' },
  { id: 'third', label: 'Move one option' },
];

export default function VotingRulesLab() {
  const [view, setView] = useState<View>('rules');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'rules' && <RulesPanel />}
    {view === 'cycle' && <CyclePanel />}
    {view === 'third' && <ThirdOptionPanel />}
    <p className="text-xs leading-5 text-base-content/60">Every voter ranks all three options, with no ties, and votes honestly.</p>
  </div>;
}
