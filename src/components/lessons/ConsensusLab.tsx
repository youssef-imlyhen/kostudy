import { useState } from 'react';

type Place = 'left' | 'right' | 'down';

const CLUSTER_SIZES = [3, 4, 5, 6, 7];
const START_PLACES: Place[] = ['left', 'left', 'right', 'right', 'right', 'left', 'right'];
const NEXT_PLACE: Record<Place, Place> = { left: 'right', right: 'down', down: 'left' };
const PLACE_LABEL: Record<Place, string> = { left: 'Left', right: 'Right', down: 'Down' };

const sides = [
  { place: 'left', name: 'Left side', customer: 'Ana', x: 8, box: 'fill-primary/10 stroke-primary', node: 'fill-primary/25 stroke-primary', card: 'border-primary' },
  { place: 'right', name: 'Right side', customer: 'Ben', x: 178, box: 'fill-secondary/10 stroke-secondary', node: 'fill-secondary/25 stroke-secondary', card: 'border-secondary' },
] as const;

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
const serverName = (index: number) => `S${index + 1}`;
const nodeAt = (sideX: number, position: number) => ({ x: sideX + 32 + (position % 3) * 45, y: 56 + Math.floor(position / 3) * 40 });

function SplitPanel() {
  const [size, setSize] = useState(5);
  const [votesNeeded, setVotesNeeded] = useState(2);
  const [places, setPlaces] = useState<Place[]>(START_PLACES);

  const servers = places.slice(0, size);
  const membersOf = (place: Place) => servers.flatMap((item, index) => (item === place ? [index] : []));
  const down = membersOf('down');
  const results = sides.map((side) => {
    const members = membersOf(side.place);
    return { ...side, members, canSell: members.length >= votesNeeded };
  });
  const sellers = results.filter((side) => side.canSell);
  // Two groups can both reach the count only if the cluster holds two full sets of votes.
  const isAlwaysSafe = votesNeeded * 2 > size;
  const spare = size - votesNeeded;

  const heading = sellers.length === 2 ? 'Sold twice' : sellers.length === 1 ? 'Sold once' : 'No sale';
  const verdict = sellers.length === 2
    ? 'Ana and Ben both hold seat 12. Neither side can see what the other one did.'
    : sellers.length === 1
      ? `Only the ${sellers[0].name.toLowerCase()} has enough votes, so seat 12 goes to ${sellers[0].customer}.`
      : 'Neither side has enough votes. Customers must wait, but nobody gets a wrong answer.';

  const changeSize = (next: number) => {
    setSize(next);
    setVotesNeeded(Math.min(votesNeeded, next));
  };

  return <div className="space-y-5">
    <div className="space-y-2">
      <div className="text-sm">Servers in the cluster</div>
      <div className="grid grid-cols-5 gap-2" role="group" aria-label="Servers in the cluster">
        {CLUSTER_SIZES.map((item) => <button key={item} type="button" className={`btn min-h-11 px-2 ${item === size ? 'btn-accent' : 'btn-outline'}`} aria-pressed={item === size} onClick={() => changeSize(item)}>{item}</button>)}
      </div>
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <svg viewBox="0 0 340 222" className="mx-auto w-full max-w-md rounded-xl bg-base-100" role="img" aria-labelledby="consensus-title consensus-description">
          <title id="consensus-title">A cluster cut into two sides</title>
          <desc id="consensus-description">{`${plural(results[0].members.length, 'server')} on the left, ${plural(results[1].members.length, 'server')} on the right, and ${down.length} down. A sale needs ${plural(votesNeeded, 'vote')}. ${heading}.`}</desc>
          {results.map((side) => {
            const nodes = side.members.map((server, position) => ({ server, ...nodeAt(side.x, position) }));
            return <g key={side.place}>
              <rect x={side.x} y="8" width="154" height="164" rx="14" strokeWidth={side.canSell ? 2.5 : 1.2} strokeDasharray={side.canSell ? undefined : '5 4'} className={side.canSell ? side.box : 'fill-base-200/40 stroke-base-content/40'} />
              <text x={side.x + 77} y="28" textAnchor="middle" fontSize="12" fontWeight="700" className="fill-base-content">{side.name}: {plural(nodes.length, 'vote')}</text>
              {nodes.flatMap((from, index) => nodes.slice(index + 1).map((to) => <line key={`${from.server}-${to.server}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y} strokeWidth="1" className="stroke-base-content/20" />))}
              {nodes.map((node) => <g key={node.server}>
                <circle cx={node.x} cy={node.y} r="15" className="fill-base-100" />
                <circle cx={node.x} cy={node.y} r="15" strokeWidth="2" className={side.node} />
                <text x={node.x} y={node.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" className="fill-base-content">{serverName(node.server)}</text>
              </g>)}
            </g>;
          })}
          <text x="12" y="201" fontSize="11" className="fill-base-content/70">{down.length === 0 ? 'Down: none' : 'Down:'}</text>
          {down.map((server, position) => <g key={server}>
            <circle cx={68 + position * 38} cy="197" r="15" strokeWidth="1.5" strokeDasharray="3 3" className="fill-base-200 stroke-base-content/50" />
            <text x={68 + position * 38} y="201" textAnchor="middle" fontSize="11" className="fill-base-content/70">{serverName(server)}</text>
          </g>)}
        </svg>
        <div className="space-y-2">
          <div className="text-sm">Tap a server to move it: left, right, down</div>
          <div className="grid grid-cols-4 gap-2" role="group" aria-label="Where each server is">
            {servers.map((place, index) => <button key={index} type="button" className="btn btn-outline h-auto min-h-11 flex-col gap-0 px-0 py-1 text-xs normal-case" aria-label={`Server ${index + 1}: ${PLACE_LABEL[place]}. Move to ${PLACE_LABEL[NEXT_PLACE[place]]}.`} onClick={() => setPlaces(places.map((item, position) => (position === index ? NEXT_PLACE[item] : item)))}><span className="font-black">{serverName(index)}</span><span className="font-normal">{PLACE_LABEL[place]}</span></button>)}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <label className="block space-y-2">
          <span className="flex justify-between gap-3 text-sm"><span>Votes needed to sell a seat</span><span className="font-bold">{votesNeeded} of {size}</span></span>
          <input className="range range-primary range-sm" type="range" min="1" max={size} step="1" value={votesNeeded} aria-valuetext={`${votesNeeded} of ${size} votes`} onChange={(event) => setVotesNeeded(Number(event.target.value))} />
        </label>
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">Seat 12</div>
          <div className="mt-1 text-3xl font-black">{heading}</div>
          <p className="mt-2 min-h-16 text-sm leading-5">{verdict}</p>
        </div>
        <ul className="space-y-2 text-sm">
          {results.map((side) => <li key={side.place} className={`rounded-2xl border-l-4 bg-base-100 px-4 py-3 ${side.canSell ? side.card : 'border-base-300'}`}>
            <span className="block font-bold">{side.name}, asked by {side.customer}</span>
            <span className="block">{plural(side.members.length, 'vote')}, needs {votesNeeded}: {side.canSell ? 'sells the seat' : 'must wait'}</span>
          </li>)}
        </ul>
        <dl className="space-y-2 rounded-2xl bg-base-100 p-4 text-sm">
          <div className="flex justify-between gap-3"><dt>Safe in every possible split?</dt><dd className="font-black">{isAlwaysSafe ? 'Yes' : 'No'}</dd></div>
          <div className="flex justify-between gap-3"><dt>Servers it can lose and still sell</dt><dd className="font-black">{spare}</dd></div>
        </dl>
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">Each running server gives its one vote for seat 12 to the customer on its own side. Real networks can break into more than two groups. The same rule still protects them.</p>
  </div>;
}

const LOG_SERVERS = [0, 1, 2, 3, 4];
const FOLLOWERS = LOG_SERVERS.slice(1);
const MAJORITY = 3;

const holdElection = (stored: boolean[], isDown: boolean[], candidate: number) => {
  const running = LOG_SERVERS.filter((server) => !isDown[server]);
  // A server refuses a candidate that is missing an entry the server already has.
  const supporters = running.filter((server) => stored[candidate] || !stored[server]);
  return { supporters, isElected: supporters.length >= MAJORITY };
};

// Every combination of crashed followers and every running candidate, with the old leader always down.
const countWins = (stored: boolean[]) => {
  let wins = 0;
  let losingWins = 0;
  for (let crash = 0; crash < 2 ** FOLLOWERS.length; crash += 1) {
    const isDown = LOG_SERVERS.map((server) => server === 0 || Math.floor(crash / 2 ** (server - 1)) % 2 === 1);
    for (const candidate of FOLLOWERS) {
      if (!isDown[candidate] && holdElection(stored, isDown, candidate).isElected) {
        wins += 1;
        if (!stored[candidate]) losingWins += 1;
      }
    }
  }
  return { wins, losingWins };
};

const flip = (values: boolean[], index: number) => values.map((value, position) => (position === index ? !value : value));

function LeaderPanel() {
  const [stored, setStored] = useState([true, true, false, false, false]);
  const [isDown, setIsDown] = useState([true, false, false, false, false]);
  const [choice, setChoice] = useState<number | null>(null);

  const copies = stored.filter(Boolean).length;
  const isConfirmed = copies >= MAJORITY;
  const runningCount = isDown.filter((value) => !value).length;
  const candidate = choice !== null && !isDown[choice] ? choice : null;
  const election = candidate === null ? null : holdElection(stored, isDown, candidate);
  const { wins, losingWins } = countWins(stored);

  const describe = () => {
    if (runningCount < MAJORITY) return { heading: 'No leader possible', detail: `Only ${plural(runningCount, 'server')} running, and a leader needs ${MAJORITY} votes. The cluster waits until a server comes back.` };
    if (candidate === null || !election) return { heading: 'No leader yet', detail: 'Choose a running server to ask the others for votes.' };
    const name = serverName(candidate);
    const votes = plural(election.supporters.length, 'vote');
    if (!election.isElected) return { heading: `${name} loses`, detail: `${name} gets ${votes} and needs ${MAJORITY}. Servers that stored Ana’s booking refuse a candidate without it.` };
    if (!stored[candidate]) return { heading: `${name} leads`, detail: `${name} gets ${votes} without Ana’s booking, so the booking is dropped. Ana was never told it was confirmed.` };
    return { heading: `${name} leads`, detail: isConfirmed ? `${name} gets ${votes} and has Ana’s booking. The promise to Ana is kept.` : `${name} gets ${votes} and keeps Ana’s booking, although Ana never got a confirmation. She should check before booking again.` };
  };
  const { heading, detail } = describe();

  const statusOf = (server: number) => {
    if (isDown[server]) return 'down';
    if (!election) return 'running';
    if (server === candidate) return 'asks';
    return election.supporters.includes(server) ? 'yes' : 'no';
  };

  const controls = [
    { title: '1. Who stored the booking before the crash?', label: 'Stored the booking', active: 'btn-primary', isOn: (server: number) => stored[server], isDisabled: () => false, onPress: (server: number) => setStored(flip(stored, server)) },
    { title: '2. Who crashes along with S1?', label: 'Crashed with the leader', active: 'btn-error', isOn: (server: number) => isDown[server], isDisabled: () => false, onPress: (server: number) => setIsDown(flip(isDown, server)) },
    { title: '3. Who asks for votes?', label: 'Asks for votes', active: 'btn-secondary', isOn: (server: number) => server === candidate, isDisabled: (server: number) => isDown[server], onPress: (server: number) => setChoice(server) },
  ];

  return <div className="space-y-5">
    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="text-sm font-bold">What each server has written down</div>
        <ul className="space-y-1.5 text-center text-xs">
          {LOG_SERVERS.map((server) => {
            const status = statusOf(server);
            return <li key={server} className={`grid grid-cols-[1.5rem_1fr_1fr_4.25rem] items-center gap-1.5 rounded-xl border-2 bg-base-100 px-2 py-1.5 ${status === 'down' ? 'border-dashed border-base-content/30 text-base-content/60' : server === candidate ? 'border-secondary' : 'border-base-300'}`}>
              <span className="text-sm font-black">{serverName(server)}</span>
              <span className="rounded-md bg-base-200 py-1">open</span>
              <span className={`rounded-md border py-1 ${stored[server] ? 'border-primary bg-primary/20 font-bold' : 'border-dashed border-base-content/30'}`}>{stored[server] ? 'Ana' : '–'}</span>
              <span className="font-bold">{status}</span>
            </li>;
          })}
        </ul>
        <p className="text-xs leading-5 text-base-content/60">First entry: seat 12 is open. Second entry: Ana books it. A dash means the booking never arrived. The last column shows each server’s state or its vote.</p>
        {controls.map((control) => <div key={control.label} className="space-y-2">
          <div className="text-sm">{control.title}</div>
          <div className="grid grid-cols-4 gap-2" role="group" aria-label={control.label}>
            {FOLLOWERS.map((server) => <button key={server} type="button" className={`btn min-h-11 px-2 ${control.isOn(server) ? control.active : 'btn-outline'}`} aria-pressed={control.isOn(server)} disabled={control.isDisabled(server)} onClick={() => control.onPress(server)}>{serverName(server)}</button>)}
          </div>
        </div>)}
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div className="rounded-2xl bg-base-100 p-4 text-sm leading-6">
          <div className="font-bold">{isConfirmed ? 'Ana was told: confirmed' : 'Ana was told nothing'}</div>
          <p>{plural(copies, 'server')} of 5 stored her booking. S1 confirms at {MAJORITY}.</p>
        </div>
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">S1 has crashed</div>
          <div className="mt-1 text-3xl font-black">{heading}</div>
          <p className="mt-2 min-h-20 text-sm leading-5">{detail}</p>
        </div>
        <div className="rounded-2xl bg-base-100 p-4 text-sm leading-6">
          <div className="font-bold">Every crash and every candidate</div>
          <p>The lab checked all of them for this set of copies. Of {wins} elections that produce a leader, <strong>{losingWins}</strong> would lose Ana’s booking.</p>
        </div>
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">A simplified form of the Raft algorithm, with one new entry and one election. Crashed servers keep what they wrote on disk.</p>
  </div>;
}

export default function ConsensusLab() {
  const [view, setView] = useState<'split' | 'leader'>('split');
  const tabs = [{ id: 'split', label: 'Split the network' }, { id: 'leader', label: 'Lose the leader' }] as const;

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'split' ? <SplitPanel /> : <LeaderPanel />}
  </div>;
}
