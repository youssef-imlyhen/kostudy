import { useMemo, useState } from 'react';
import {
  LOAD_LIMIT,
  START_SLOTS,
  addKey,
  emptyTable,
  fillSlots,
  growTable,
  homeSlot,
  landingSlot,
  letterSum,
  longestRun,
  missingKeyCost,
  search,
  type Growth,
  type Method,
  type Table,
} from '../../utils/hashTable';

function Choices<T extends string | number>({ label, options, value, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  value: T | null;
  onChange: (next: T) => void;
}) {
  return <div>
    <div className="mb-2 text-sm">{label}</div>
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => <button key={option.id} type="button" className={`btn h-auto min-h-11 flex-1 px-3 py-2 text-xs normal-case ${option.id === value ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={option.id === value} onClick={() => onChange(option.id)}>{option.label}</button>)}
    </div>
  </div>;
}

function Slider({ label, valueLabel, value, min, max, step, onChange }: {
  label: string;
  valueLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
}) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="shrink-0 font-bold tabular-nums">{valueLabel}</span></span>
    <input className="range range-primary range-sm" type="range" min={min} max={max} step={step} value={value} aria-valuetext={valueLabel} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}

function Result({ label, value, children }: { label: string; value: string; children: string }) {
  return <div className="text-center" role="status" aria-live="polite">
    <div className="text-xs font-bold uppercase tracking-wider text-primary">{label}</div>
    <div className="mt-1 text-2xl font-black sm:text-3xl">{value}</div>
    <p className="mt-2 min-h-16 text-sm leading-5">{children}</p>
  </div>;
}

function Facts({ caption, rows }: { caption: string; rows: { label: string; value: string }[] }) {
  return <table className="w-full rounded-2xl bg-base-100 text-sm">
    <caption className="mb-2 text-left text-sm font-bold">{caption}</caption>
    <thead className="sr-only"><tr><th scope="col">Measure</th><th scope="col">Value</th></tr></thead>
    <tbody>
      {rows.map((row) => <tr key={row.label}>
        <th scope="row" className="px-4 py-2 text-left font-normal">{row.label}</th>
        <td className="px-4 py-2 text-right font-bold tabular-nums">{row.value}</td>
      </tr>)}
    </tbody>
  </table>;
}

const methods: { id: Method; label: string }[] = [
  { id: 'chains', label: 'Chains' },
  { id: 'probing', label: 'Linear probing' },
];
const keysText = (count: number) => `${count} ${count === 1 ? 'key' : 'keys'}`;
const listWords = (words: string[]) => words.map((word) => `“${word}”`).join(', ');

const SLOTS = 8;
const words = ['cat', 'dog', 'owl', 'bee', 'hen'];
const searchWords = ['cat', 'owl', 'hen', 'ant'].map((id) => ({ id, label: words.includes(id) ? id : `${id} (not stored)` }));
const homeOf = (word: string) => homeSlot(letterSum(word), SLOTS);
const letterMath = (word: string) => `${[...word].map((letter) => `${letter} ${letterSum(letter)}`).join(' + ')} = ${letterSum(word)}`;

const buildTable = (count: number, method: Method): Table =>
  words.slice(0, count).reduce((table, word) => addKey(table, word, landingSlot(table, homeOf(word), method)), emptyTable(SLOTS));

const describePlacement = (index: number, method: Method): string => {
  const word = words[index];
  const home = homeOf(word);
  const before = buildTable(index, method);
  if (before[home].length === 0) return `“${word}” goes into slot ${home}, which was empty.`;
  if (method === 'chains') return `Collision: slot ${home} already holds ${listWords(before[home])}. “${word}” joins the chain there.`;
  return `Collision: slot ${home} already holds ${listWords(before[home])}. “${word}” moves on to the next empty slot, ${landingSlot(before, home, method)}.`;
};

const ROW_HEIGHT = 28;
const rowTop = (slot: number) => 26 + slot * ROW_HEIGHT;

function PlacePanel() {
  const [method, setMethod] = useState<Method>('chains');
  const [stored, setStored] = useState(0);
  const [wrongSlot, setWrongSlot] = useState<number | null>(null);
  const [query, setQuery] = useState<string | null>(null);

  const table = buildTable(stored, method);
  const word = words[stored] ?? null;
  const found = query === null ? null : search(table, query, homeOf(query), method);
  const otherTable = (other: Method) => buildTable(words.length, other);

  const guess = (slot: number) => {
    if (word === null) return;
    if (slot !== homeOf(word)) {
      setWrongSlot(slot);
      return;
    }
    setWrongSlot(null);
    setStored(stored + 1);
  };

  const reset = () => {
    setStored(0);
    setWrongSlot(null);
    setQuery(null);
  };

  const explain = () => {
    if (word !== null) {
      const sum = letterSum(word);
      if (wrongSlot !== null) return `Not slot ${wrongSlot}. ${SLOTS} fits into ${sum} ${Math.floor(sum / SLOTS)} times, which makes ${sum - homeOf(word)}. How much is left?`;
      return stored === 0 ? 'The remainder is the slot number. Choose the slot for this word.' : describePlacement(stored - 1, method);
    }
    if (query === null || found === null) return `${describePlacement(stored - 1, method)} All five words are stored. Now search for one.`;
    const start = `The search starts at slot ${homeOf(query)} and compares ${listWords(found.compared)}.`;
    if (found.found) return found.compared.length === 1 ? `${start} That is a match.` : `${start} The last one is a match.`;
    return method === 'chains'
      ? `${start} The chain ends there, so “${query}” is not stored.`
      : `${start} Then it reaches an empty slot, ${found.visited[found.visited.length - 1]}, so “${query}” is not stored.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 256" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="hash-place-title hash-place-description">
        <title id="hash-place-title">A hash table with 8 slots</title>
        <desc id="hash-place-description">{table.map((keys, slot) => `Slot ${slot}: ${keys.length === 0 ? 'empty' : keys.join(', then ')}`).join('. ')}.</desc>
        <text x="10" y="16" fontSize="11" className="fill-base-content/70">Slot</text>
        {table.map((keys, slot) => {
          const y = rowTop(slot);
          const isVisited = found?.visited.includes(slot) ?? false;
          return <g key={slot}>
            <text x="22" y={y + 16} fontSize="12" fontWeight="700" textAnchor="middle" className="fill-base-content">{slot}</text>
            <rect x="38" y={y} width="66" height="23" rx="5" strokeWidth={isVisited ? 3 : 1} strokeDasharray={keys.length === 0 && !isVisited ? '3 2' : undefined} className={isVisited ? 'fill-base-100 stroke-secondary' : 'fill-base-100 stroke-base-content/50'} />
            {keys.map((key, position) => {
              const x = 42 + position * 84;
              const isCompared = found?.compared.includes(key) ?? false;
              return <g key={key}>
                {position > 0 && <path d={`M${x - 17},${y + 11.5}h12m-4,-4l4,4l-4,4`} fill="none" strokeWidth="1.5" className="stroke-base-content" />}
                <rect x={x} y={y + 3} width="58" height="17" rx="4" strokeWidth="1.5" className={isCompared ? 'fill-secondary stroke-base-content' : 'fill-primary stroke-primary'} />
                <text x={x + 29} y={y + 15.5} fontSize="12" fontWeight="700" textAnchor="middle" className={isCompared ? 'fill-secondary-content' : 'fill-primary-content'}>{key}</text>
              </g>;
            })}
            {method === 'probing' && keys.length > 0 && homeOf(keys[0]) !== slot && <text x="114" y={y + 15.5} fontSize="11" className="fill-base-content">moved from slot {homeOf(keys[0])}</text>}
          </g>;
        })}
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Dashed outline: empty slot. {query === null ? 'Arrow: next key in the same chain.' : 'Thick outline: slot visited by the search.'}</p>
      <Choices label="What happens after a collision?" options={methods} value={method} onChange={setMethod} />
      <button type="button" className="btn btn-ghost btn-sm min-h-11" disabled={stored === 0} onClick={reset}>Empty the table</button>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result
        label={word !== null ? `Add “${word}”` : query === null ? 'All stored' : `Search for “${query}”`}
        value={word !== null ? `${letterSum(word)} ÷ ${SLOTS} leaves ?` : found === null ? keysText(stored) : `${keysText(found.compared.length)} compared`}
      >{explain()}</Result>
      {word !== null && <div>
        <p className="mb-3 rounded-2xl bg-base-100 p-3 text-center text-sm font-semibold">{letterMath(word)}</p>
        <div className="mb-2 text-sm">Which slot does “{word}” belong to?</div>
        <div className="grid grid-cols-4 gap-2" role="group" aria-label={`Slot for ${word}`}>
          {table.map((_, slot) => <button key={slot} type="button" className={`btn min-h-11 ${wrongSlot === slot ? 'btn-error' : 'btn-outline'}`} onClick={() => guess(slot)}>{slot}</button>)}
        </div>
      </div>}
      {word === null && <Choices label="Search for a word" options={searchWords} value={query} onChange={setQuery} />}
      {query !== null && <>
        <p className="rounded-2xl bg-base-100 p-3 text-center text-sm font-semibold">{letterMath(query)}, so slot {homeOf(query)}</p>
        <Facts caption={`Keys compared to search for “${query}”`} rows={methods.map((item) => ({ label: item.label, value: `${search(otherTable(item.id), query, homeOf(query), item.id).compared.length}` }))} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">Letters count from a = 1 to z = 26. Adding them up is easy to follow, but real hash functions mix the letters much better. Nothing is ever deleted here. With probing, deleting needs extra care, because an empty slot ends a search.</p>
    </div>
  </div>;
}

const BIG_SLOTS = 64;
const MAX_KEYS = 60;
const SHOWN_KEYS = 48;
const COST_TOP = 24;
const COST_BASE = 158;
const costX = (keys: number) => 34 + keys / BIG_SLOTS * 292;
const costY = (cost: number) => COST_BASE - cost / COST_TOP * 130;
const percent = (keys: number, slots: number) => `${Math.round(keys / slots * 100)}%`;
const comparedKeys = [32, 48, 56, 60];
const costGuesses = [6, 9, 20].map((id) => ({ id, label: `About ${id} keys` }));

const costPoints = (method: Method, lastKeys: number): string =>
  Array.from({ length: lastKeys + 1 }, (_, keys) => `${costX(keys).toFixed(1)},${costY(missingKeyCost(keys, BIG_SLOTS, method)).toFixed(1)}`).join(' ');

function LoadPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [keys, setKeys] = useState(32);
  const [method, setMethod] = useState<Method>('probing');
  const [batch, setBatch] = useState(1);

  const hasGuessed = guess !== null;
  const lastKeys = hasGuessed ? MAX_KEYS : SHOWN_KEYS;
  const cost = missingKeyCost(keys, BIG_SLOTS, method);
  const counts = useMemo(() => fillSlots(keys, BIG_SLOTS, method, batch), [keys, method, batch]);
  const longest = method === 'chains' ? Math.max(...counts) : longestRun(counts);
  const longestLabel = method === 'chains' ? 'Longest chain' : 'Longest run of full slots';

  const answer = (next: number) => {
    setGuess(next);
    setKeys(MAX_KEYS);
    setMethod('probing');
  };

  const explain = () => {
    if (!hasGuessed) return 'With linear probing, a table that is 50% full needs 1.3 comparisons on average. At 75%, it needs 5.1. Now predict 94%.';
    if (method === 'chains') return 'Chains only get longer one key at a time. The average is the load factor itself: keys divided by slots.';
    return 'Full slots join into long runs. A search that lands in a run must walk to its end, and the new key makes the run longer.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 194" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="hash-load-title hash-load-description">
        <title id="hash-load-title">Search cost at different load factors</title>
        <desc id="hash-load-description">{`At ${percent(keys, BIG_SLOTS)} full, a search for a missing key compares ${missingKeyCost(keys, BIG_SLOTS, 'probing').toFixed(1)} keys on average with linear probing and ${missingKeyCost(keys, BIG_SLOTS, 'chains').toFixed(1)} with chains.${hasGuessed ? '' : ' The curves above 75% are hidden until you predict.'}`}</desc>
        <text x="10" y="15" fontSize="11" className="fill-base-content/70">Keys compared when the key is missing (average)</text>
        {[0, 5, 10, 15, 20].map((tick) => <g key={tick}>
          <line x1={costX(0)} x2={costX(BIG_SLOTS)} y1={costY(tick)} y2={costY(tick)} strokeWidth="1" className="stroke-base-content/15" />
          <text x="28" y={costY(tick) + 4} fontSize="10" textAnchor="end" className="fill-base-content">{tick}</text>
        </g>)}
        {[0, 16, 32, 48, 64].map((tick) => <text key={tick} x={costX(tick)} y="173" fontSize="10" textAnchor={tick === BIG_SLOTS ? 'end' : 'middle'} className="fill-base-content">{percent(tick, BIG_SLOTS)}</text>)}
        <text x="180" y="188" fontSize="11" textAnchor="middle" className="fill-base-content">Load factor</text>
        <polyline points={costPoints('chains', lastKeys)} fill="none" strokeWidth="2.5" strokeDasharray="6 4" className="stroke-accent" />
        <polyline points={costPoints('probing', lastKeys)} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-primary" />
        {!hasGuessed && <text x={costX(56)} y={costY(11)} fontSize="22" fontWeight="700" textAnchor="middle" className="fill-secondary">?</text>}
        <circle cx={costX(keys)} cy={costY(cost)} r="5.5" className="fill-secondary" />
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Solid line: linear probing. Dashed line: chains.</p>
      <Slider label="Keys in 64 slots" valueLabel={`${keys} (${percent(keys, BIG_SLOTS)} full)`} value={keys} min={0} max={lastKeys} step={4} onChange={setKeys} />
      <Choices label="What happens after a collision?" options={methods} value={method} onChange={setMethod} />
      <svg viewBox="0 0 340 108" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="hash-slots-title hash-slots-description">
        <title id="hash-slots-title">The 64 slots of one example table</title>
        <desc id="hash-slots-description">{`${keysText(keys)} stored. ${counts.filter((count) => count === 0).length} slots are empty. ${longestLabel}: ${longest}.`}</desc>
        <text x="10" y="15" fontSize="11" className="fill-base-content/70">{method === 'chains' ? 'Number of keys in each slot' : 'Full and empty slots'}</text>
        {counts.map((count, slot) => {
          const x = 10 + (slot % 16) * 20;
          const y = 23 + Math.floor(slot / 16) * 20;
          return <g key={slot}>
            <rect x={x} y={y} width="17" height="17" rx="3" strokeWidth="1" strokeDasharray={count === 0 ? '2 2' : undefined} className={count === 0 ? 'fill-base-100 stroke-base-content/40' : 'fill-primary stroke-primary'} />
            {method === 'chains' && count > 0 && <text x={x + 8.5} y={y + 12.5} fontSize="11" fontWeight="700" textAnchor="middle" className="fill-primary-content">{count}</text>}
          </g>;
        })}
      </svg>
      <button type="button" className="btn btn-primary h-auto min-h-11 w-full px-3 py-2 text-sm normal-case" onClick={() => setBatch(batch + 1)}>Try other random keys</button>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={`${percent(keys, BIG_SLOTS)} full, key is missing`} value={`${cost.toFixed(1)} compared`}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: how many comparisons does probing need at 94%?" options={costGuesses} value={guess} onChange={answer} />}
      {hasGuessed && <>
        <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 20 ? 'Right: about 20 keys.' : `You chose about ${guess}. It is about 20.`}</strong> The last 12 keys raise the cost from 5.1 to 20.3 comparisons. The first 48 keys raised it from 0 to 5.1.</p>
        <Facts caption={`Average comparisons with ${method === 'chains' ? 'chains' : 'linear probing'}`} rows={comparedKeys.map((count) => ({ label: `${percent(count, BIG_SLOTS)} full`, value: missingKeyCost(count, BIG_SLOTS, method).toFixed(1) }))} />
      </>}
      <Facts caption="The example table" rows={[
        { label: 'Empty slots', value: `${counts.filter((count) => count === 0).length}` },
        { label: longestLabel, value: `${longest}` },
      ]} />
      <p className="text-xs leading-5 text-base-content/60">The curves are averages for a hash function that makes every slot equally likely. One example table can be better or worse. A run can continue from the end of one row to the start of the next, and from the last slot to the first.</p>
    </div>
  </div>;
}

const LAST_KEY = 200;
const COPY_BASE = 158;
const copyX = (key: number) => 38 + key / LAST_KEY * 288;
const copyY = (copies: number) => COPY_BASE - copies / LAST_KEY * 130;
const growths: { id: Growth; label: string }[] = [
  { id: 'double', label: 'Double the slots' },
  { id: 'add', label: `Add ${START_SLOTS} slots` },
];
const copyGuesses = [400, 1000, 3400].map((id) => ({ id, label: `About ${id.toLocaleString('en-US')}` }));

function GrowPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [keys, setKeys] = useState(LAST_KEY);
  const [growth, setGrowth] = useState<Growth>('double');

  const hasGuessed = guess !== null;
  const run = useMemo(() => growTable(keys, growth), [keys, growth]);
  const resizes = run.copies.filter((count) => count > 0).length;

  const answer = (next: number) => {
    setGuess(next);
    setKeys(LAST_KEY);
    setGrowth('add');
  };

  const explain = () => {
    if (!hasGuessed) return 'Each spike is one move to a bigger table. Doubling makes the spikes taller, but also much rarer.';
    if (growth === 'double') return 'Each move doubles the room, so the next move is twice as far away. The average stays below 2 copies per key.';
    return 'Each move makes room for only 6 more keys, and then every key moves again. The average keeps rising as the table grows.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 194" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="hash-grow-title hash-grow-description">
        <title id="hash-grow-title">Keys copied as the table grows</title>
        <desc id="hash-grow-description">{`Adding ${keys} keys moves the table ${resizes} times and copies ${run.totalCopies} keys in total. The largest move copies ${Math.max(...run.copies)} keys.`}</desc>
        <text x="10" y="15" fontSize="11" className="fill-base-content/70">Old keys copied while adding each new key</text>
        {[0, 50, 100, 150, 200].map((tick) => <g key={tick}>
          <line x1={copyX(0)} x2={copyX(LAST_KEY)} y1={copyY(tick)} y2={copyY(tick)} strokeWidth="1" className="stroke-base-content/15" />
          <text x="32" y={copyY(tick) + 4} fontSize="10" textAnchor="end" className="fill-base-content">{tick}</text>
          <text x={copyX(tick)} y="173" fontSize="10" textAnchor={tick === LAST_KEY ? 'end' : 'middle'} className="fill-base-content">{tick}</text>
        </g>)}
        {run.copies.map((count, index) => (count > 0 ? <line key={index} x1={copyX(index + 1)} x2={copyX(index + 1)} y1={COPY_BASE} y2={copyY(count)} strokeWidth="3" className="stroke-primary" /> : null))}
        <text x="180" y="188" fontSize="11" textAnchor="middle" className="fill-base-content">Keys added so far</text>
      </svg>
      <Slider label="Keys added" valueLabel={`${keys}`} value={keys} min={10} max={LAST_KEY} step={10} onChange={setKeys} />
      {hasGuessed && <Choices label="How does the table grow?" options={growths} value={growth} onChange={setGrowth} />}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={growth === 'double' ? 'Copies when doubling' : `Copies when adding ${START_SLOTS} slots`} value={run.totalCopies.toLocaleString('en-US')}>{explain()}</Result>
      {!hasGuessed && <Choices label={`Doubling copies 378 keys while 200 are added. Predict: how many copies if the table grows by only ${START_SLOTS} slots each time?`} options={copyGuesses} value={guess} onChange={answer} />}
      {hasGuessed && <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 3400 ? 'Right: about 3,400.' : `You chose about ${guess.toLocaleString('en-US')}. It is about 3,400.`}</strong> For 200 keys, small steps make 3,366 copies and doubling makes 378. Small steps do save space: 272 slots instead of 512.</p>}
      <Facts caption={`After ${keys} keys`} rows={[
        { label: 'Slots', value: `${run.slots}` },
        { label: 'Load factor', value: percent(keys, run.slots) },
        { label: 'Moves to a bigger table', value: `${resizes}` },
        { label: 'Copies per key added', value: (run.totalCopies / keys).toFixed(1) },
      ]} />
      <p className="text-xs leading-5 text-base-content/60">The table starts with {START_SLOTS} slots. It grows just before a new key would make it more than {LOAD_LIMIT * 100}% full. Real tables use different limits and start sizes.</p>
    </div>
  </div>;
}

type View = 'place' | 'load' | 'grow';

const tabs: { id: View; label: string }[] = [
  { id: 'place', label: 'Place the keys' },
  { id: 'load', label: 'Fill it up' },
  { id: 'grow', label: 'Grow the table' },
];

export default function HashTableLab() {
  const [view, setView] = useState<View>('place');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'place' && <PlacePanel />}
    {view === 'load' && <LoadPanel />}
    {view === 'grow' && <GrowPanel />}
  </div>;
}
