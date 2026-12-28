import { useState } from 'react';
import {
  GRID_SIZE,
  L1_TIME,
  LOOP_CAPACITY,
  LOOP_ROUNDS,
  LOWER_HIT_RATE,
  MEMORY_TIME,
  gridReads,
  loopReads,
  readProfile,
  runCache,
  type CacheSetup,
  type GridOrder,
  type LoopPattern,
} from '../../utils/memoryHierarchy';

function Choices<T extends string | number>({ label, options, value = null, onChange }: {
  label: string;
  options: { id: T; label: string }[];
  value?: T | null;
  onChange: (next: T) => void;
}) {
  return <div>
    <div className="mb-2 text-sm">{label}</div>
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => <button key={option.id} type="button" className={`btn h-auto min-h-11 flex-1 px-3 py-2 text-xs normal-case ${option.id === value ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={option.id === value} onClick={() => onChange(option.id)}>{option.label}</button>)}
    </div>
  </div>;
}

function Slider({ label, value, display, min, max, onChange }: { label: string; value: number; display: string; min: number; max: number; onChange: (next: number) => void }) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="shrink-0 font-bold tabular-nums">{display}</span></span>
    <input className="range range-primary range-sm" type="range" min={min} max={max} step={1} value={value} aria-valuetext={display} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}

function Result({ label, value, children }: { label: string; value: string; children: string }) {
  return <div className="text-center" role="status" aria-live="polite">
    <div className="text-xs font-bold uppercase tracking-wider text-primary">{label}</div>
    <div className="mt-1 text-2xl font-black tabular-nums sm:text-3xl">{value}</div>
    <p className="mt-2 min-h-16 text-sm leading-5">{children}</p>
  </div>;
}

function Answer({ isRight, answer, children }: { isRight: boolean; answer: string; children: string }) {
  return <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{isRight ? `Right: ${answer}.` : `The answer is ${answer}.`}</strong> {children}</p>;
}

function Facts({ caption, columns, rows }: { caption: string; columns: string[]; rows: { label: string; values: string[] }[] }) {
  return <table className="w-full rounded-2xl bg-base-100 text-sm">
    <caption className="mb-2 text-left text-sm font-bold">{caption}</caption>
    <thead className="text-xs"><tr>{columns.map((column, index) => <th key={column} scope="col" className={`px-2 pt-2 ${index === 0 ? 'text-left' : 'text-right'}`}>{column}</th>)}</tr></thead>
    <tbody>
      {rows.map((row) => <tr key={row.label}>
        <th scope="row" className="px-2 py-2 text-left font-normal">{row.label}</th>
        {row.values.map((value, index) => <td key={index} className="px-2 py-2 text-right font-bold tabular-nums">{value}</td>)}
      </tr>)}
    </tbody>
  </table>;
}

// One read. A miss carries the letter M, so that color is not the only sign.
function ReadCell({ x, y, width, height, isHit }: { x: number; y: number; width: number; height: number; isHit: boolean | null }) {
  if (isHit === null) return <rect x={x} y={y} width={width} height={height} rx="3" strokeDasharray="2 2" className="fill-base-100 stroke-base-content/40" />;
  return <>
    <rect x={x} y={y} width={width} height={height} rx="3" className={isHit ? 'fill-primary' : 'fill-secondary'} />
    {!isHit && <text x={x + width / 2} y={y + height / 2 + 4} fontSize="11" fontWeight="700" textAnchor="middle" className="fill-secondary-content">M</text>}
  </>;
}

const countText = (count: number, noun: string, plural: string) => `${count} ${count === 1 ? noun : plural}`;
const missText = (count: number) => countText(count, 'miss', 'misses');
const readTime = (reads: number, misses: number) => (reads - misses) * L1_TIME + misses * MEMORY_TIME;

const ALL_READS = GRID_SIZE * GRID_SIZE;
const SMALL_CACHE = 4;
const gridOrders: { id: GridOrder; label: string }[] = [
  { id: 'rows', label: 'Row by row' },
  { id: 'columns', label: 'Column by column' },
];
const cacheSizes = [SMALL_CACHE, GRID_SIZE].map((id) => ({ id, label: `${id} lines` }));
const gridGuesses = [8, 16, 64].map((id) => ({ id, label: `${id} misses` }));

const runGrid = (order: GridOrder, capacity: number) => runCache(gridReads(order).map(({ row }) => row), capacity);

function GridPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [order, setOrder] = useState<GridOrder>('rows');
  const [capacity, setCapacity] = useState(SMALL_CACHE);
  const [done, setDone] = useState(ALL_READS);
  const hasGuessed = guess !== null;

  const reads = gridReads(order);
  const run = runGrid(order, capacity);
  const misses = run.hits.slice(0, done).filter((hit) => !hit).length;
  const cachedRows = done === 0 ? [] : run.contents[done - 1];
  const readIndex = (row: number, column: number) => (order === 'rows' ? row * GRID_SIZE + column : column * GRID_SIZE + row);

  const answer = (next: number) => {
    setGuess(next);
    setOrder('columns');
    setDone(ALL_READS);
  };

  const explain = () => {
    if (done === 0) return 'The cache is empty. Move the slider to start reading.';
    if (done < ALL_READS) {
      const { row, column } = reads[done - 1];
      const place = `Row ${row + 1}, column ${column + 1}`;
      return run.hits[done - 1]
        ? `${place}: a hit. This row was already in the cache.`
        : `${place}: a miss. The whole row is copied from memory into the cache.`;
    }
    if (order === 'rows') return 'The first number of each row is a miss. It brings the other seven along, so they are hits.';
    if (capacity === SMALL_CACHE) return 'Each row is dropped before the program comes back to it. Seven of the eight copied numbers are never used.';
    return 'Now all eight rows fit. The first column loads them, and the other seven columns are all hits.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 226" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="cache-grid-title cache-grid-description">
        <title id="cache-grid-title">A grid of 64 numbers, read one at a time</title>
        <desc id="cache-grid-description">{`${done} of ${ALL_READS} numbers read ${order === 'rows' ? 'row by row' : 'column by column'}, with ${missText(misses)}. Rows in the cache: ${cachedRows.length === 0 ? 'none' : [...cachedRows].sort((a, b) => a - b).map((row) => row + 1).join(', ')}.`}</desc>
        <text x="156" y="15" fontSize="11" textAnchor="middle" className="fill-base-content">Column 1 to 8</text>
        {Array.from({ length: GRID_SIZE }, (_, row) => {
          const y = 24 + row * 25;
          const isCached = cachedRows.includes(row);
          return <g key={row}>
            <text x="10" y={y + 15} fontSize="11" className="fill-base-content">Row {row + 1}</text>
            {Array.from({ length: GRID_SIZE }, (_, column) => {
              const index = readIndex(row, column);
              return <ReadCell key={column} x={53 + column * 26} y={y} width={23} height={20} isHit={index < done ? run.hits[index] : null} />;
            })}
            {isCached && <>
              <rect x="50.5" y={y - 2} width="210" height="24" rx="5" fill="none" strokeWidth="2" className="stroke-base-content" />
              <text x="268" y={y + 14} fontSize="11" fontWeight="700" className="fill-base-content">in cache</text>
            </>}
          </g>;
        })}
      </svg>
      <p className="text-xs leading-5 text-base-content/70">M: miss, the program waits for memory. Filled without a letter: hit. Dashed: not read yet. Frame: this row is in the cache now.</p>
      <Slider label="Numbers read so far" value={done} display={`${done} of ${ALL_READS}`} min={0} max={ALL_READS} onChange={setDone} />
      {hasGuessed && <>
        <Choices label="In which order does the program read?" options={gridOrders} value={order} onChange={setOrder} />
        <Choices label="How many rows fit into the cache?" options={cacheSizes} value={capacity} onChange={setCapacity} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={order === 'rows' ? 'Row by row' : 'Column by column'} value={missText(misses)}>{explain()}</Result>
      {!hasGuessed && <Choices label="Row by row, 64 reads cause 8 misses. Predict: how many misses if the program reads column by column?" options={gridGuesses} onChange={answer} />}
      {hasGuessed && <>
        <Answer isRight={guess === 64} answer="64 misses">With room for 4 rows, every single read has to wait for memory. The numbers and the sum are the same. Only the order changed.</Answer>
        <Facts caption={`All 64 reads with a cache of ${capacity} lines`} columns={['Order', 'Misses', 'Time']} rows={gridOrders.map(({ id, label }) => {
          const total = runGrid(id, capacity).misses;
          return { label, values: [`${total}`, `${readTime(ALL_READS, total).toLocaleString('en-US')} ns`] };
        })} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">Each row fills exactly one cache line. A hit takes {L1_TIME} ns and a miss {MEMORY_TIME} ns. When the cache is full, it drops the row that was used longest ago. Real processors also guess which lines come next and load them early, so the gap is often smaller.</p>
    </div>
  </div>;
}

const FEWEST_LINES = 4;
const MOST_LINES = 12;
const loopPatterns: { id: LoopPattern; label: string }[] = [
  { id: 'restart', label: 'Start over' },
  { id: 'turn', label: 'Turn around' },
  { id: 'portions', label: 'Work in portions' },
];
const loopGuesses = [22, 36, 100].map((id) => ({ id, label: `About ${id}%` }));

const runLoop = (lines: number, pattern: LoopPattern) => {
  const reads = loopReads(lines, pattern);
  const run = runCache(reads.map(({ line }) => line), LOOP_CAPACITY);
  return { reads, run, missPercent: run.misses / reads.length * 100 };
};

const loopX = (lines: number) => 46 + (lines - FEWEST_LINES) * 34;
const loopY = (percent: number) => 142 - percent * 1.12;

function LoopPanel() {
  const [guess, setGuess] = useState<number | null>(null);
  const [lines, setLines] = useState(LOOP_CAPACITY);
  const [pattern, setPattern] = useState<LoopPattern>('restart');
  const hasGuessed = guess !== null;

  const lastLines = hasGuessed ? MOST_LINES : LOOP_CAPACITY;
  const { reads, run, missPercent } = runLoop(lines, pattern);
  const curve = Array.from({ length: lastLines - FEWEST_LINES + 1 }, (_, index) => {
    const count = FEWEST_LINES + index;
    return { count, percent: runLoop(count, pattern).missPercent };
  });

  const answer = (next: number) => {
    setGuess(next);
    setLines(LOOP_CAPACITY + 1);
    setPattern('restart');
  };

  const explain = () => {
    if (lines <= LOOP_CAPACITY) return 'Everything fits. The first round loads the lines, and the next four rounds are all hits.';
    if (pattern === 'restart') return 'Each line is dropped just before it is needed again. The cache is full, but it never has the right line.';
    if (pattern === 'turn') return 'Each round starts with the lines that were used last. They are still in the cache, so 8 reads per round are hits.';
    return 'The program does all five rounds with the first 8 lines, then all five with the rest. Each line is loaded only once.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 180" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="cache-loop-title cache-loop-description">
        <title id="cache-loop-title">Share of reads that miss, for different amounts of data</title>
        <desc id="cache-loop-description">{`${curve.map(({ count, percent }) => `${count} lines: ${Math.round(percent)}%`).join('. ')}.${hasGuessed ? '' : ' The values above 8 lines are hidden until you predict.'}`}</desc>
        <text x="10" y="15" fontSize="11" className="fill-base-content">Reads that miss</text>
        {[0, 50, 100].map((tick) => <g key={tick}>
          <line x1="40" x2="326" y1={loopY(tick)} y2={loopY(tick)} className="stroke-base-content/15" />
          <text x="36" y={loopY(tick) + 4} fontSize="10" textAnchor="end" className="fill-base-content">{tick}%</text>
        </g>)}
        <line x1={loopX(LOOP_CAPACITY + 0.5)} x2={loopX(LOOP_CAPACITY + 0.5)} y1="24" y2="142" strokeWidth="1.5" strokeDasharray="4 3" className="stroke-base-content/60" />
        <text x={loopX(LOOP_CAPACITY + 0.5) - 6} y="44" fontSize="11" textAnchor="end" className="fill-base-content">fits into the cache</text>
        <polyline points={curve.map(({ count, percent }) => `${loopX(count)},${loopY(percent).toFixed(1)}`).join(' ')} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-primary" />
        {!hasGuessed && <text x={loopX(10.5)} y={loopY(45)} fontSize="24" fontWeight="700" textAnchor="middle" className="fill-secondary">?</text>}
        <circle cx={loopX(lines)} cy={loopY(missPercent)} r="5.5" className="fill-secondary" />
        {Array.from({ length: MOST_LINES - FEWEST_LINES + 1 }, (_, index) => FEWEST_LINES + index).map((count) => <text key={count} x={loopX(count)} y="157" fontSize="10" textAnchor="middle" className="fill-base-content">{count}</text>)}
        <text x="182" y="173" fontSize="11" textAnchor="middle" className="fill-base-content">Cache lines that the program needs</text>
      </svg>
      <Slider label="Cache lines that the program needs" value={lines} display={`${lines}`} min={FEWEST_LINES} max={lastLines} onChange={setLines} />
      {hasGuessed && <Choices label="How does the program repeat its work?" options={loopPatterns} value={pattern} onChange={setPattern} />}
      <svg viewBox="0 0 340 138" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="cache-rounds-title cache-rounds-description">
        <title id="cache-rounds-title">Hits and misses in five rounds</title>
        <desc id="cache-rounds-description">{Array.from({ length: LOOP_ROUNDS }, (_, round) => `Round ${round + 1}: ${missText(reads.filter((read, index) => read.round === round && !run.hits[index]).length)}`).join('. ')}.</desc>
        <text x="60" y="15" fontSize="11" className="fill-base-content">Line 1 to {lines}</text>
        {Array.from({ length: LOOP_ROUNDS }, (_, round) => <text key={round} x="8" y={36 + round * 23} fontSize="11" className="fill-base-content">Round {round + 1}</text>)}
        {reads.map(({ round, line }, index) => <ReadCell key={`${round}-${line}`} x={60 + line * 22.5} y={22 + round * 23} width={20} height={19} isHit={run.hits[index]} />)}
      </svg>
      <p className="text-xs leading-5 text-base-content/70">M: miss. Filled without a letter: hit.</p>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={`${lines} lines, room for ${LOOP_CAPACITY}`} value={`${Math.round(missPercent)}% misses`}>{explain()}</Result>
      {!hasGuessed && <Choices label="A program reads 8 lines in order, five times. 20% of its reads miss. Predict: what share misses with 9 lines?" options={loopGuesses} onChange={answer} />}
      {hasGuessed && <>
        <Answer isRight={guess === 100} answer="100%">One extra line ruins everything. To make room for line 9, the cache drops line 1, which is needed next. Then it drops line 2, and so on.</Answer>
        <Facts caption={`${lines} lines, five rounds`} columns={['Way of working', 'Misses', 'Reads']} rows={loopPatterns.map(({ id, label }) => {
          const other = runLoop(lines, id);
          return { label, values: [`${other.run.misses}`, `${other.reads.length}`] };
        })} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">This cache always drops the line that was used longest ago. Many real caches use a similar rule, so their curve rises steeply, but not always in one step. Portions only work if the result does not depend on the order of the rounds.</p>
    </div>
  </div>;
}

const LOWEST_HIT_RATE = 80;
const setups: { id: CacheSetup; label: string }[] = [
  { id: 'one', label: 'Only L1' },
  { id: 'three', label: 'L1, L2, and L3' },
];
const timeGuesses = [
  { id: 'two', label: 'About 2% longer' },
  { id: 'half', label: 'About 50% longer' },
  { id: 'double', label: 'About twice as long' },
];

const rateX = (rate: number) => 40 + (rate - LOWEST_HIT_RATE) * 14;
const rateY = (time: number) => 142 - time * 5.2;
const rates = Array.from({ length: 100 - LOWEST_HIT_RATE + 1 }, (_, index) => LOWEST_HIT_RATE + index);
const averagePoints = (setup: CacheSetup) => rates.map((rate) => `${rateX(rate)},${rateY(readProfile(rate, setup).average).toFixed(1)}`).join(' ');
const shareText = (share: number) => `${Number((share * 100).toPrecision(2))}%`;

function AveragePanel() {
  const [guess, setGuess] = useState<string | null>(null);
  const [rate, setRate] = useState(99);
  const [setup, setSetup] = useState<CacheSetup>('one');
  const hasGuessed = guess !== null;
  const { average, levels } = readProfile(rate, setup);
  const memory = levels[levels.length - 1];

  const answer = (next: string) => {
    setGuess(next);
    setRate(97);
    setSetup('one');
  };

  const explain = () => {
    if (!hasGuessed) return 'Of 100 reads, 99 take 1 ns and one takes 100 ns. That makes 199 ns, or about 2 ns per read.';
    if (rate === 100) return 'Every read is a hit in L1. Real programs do not reach this, because data must be loaded at least once.';
    if (setup === 'three') return `L2 and L3 catch most of the misses. Only ${shareText(memory.readShare)} of all reads still go to memory.`;
    return `${100 - rate} of 100 reads go to memory. They take ${shareText(memory.timeShare)} of the total time.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 180" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="cache-average-title cache-average-description">
        <title id="cache-average-title">Average time of a read at different hit rates</title>
        <desc id="cache-average-description">{hasGuessed ? `With an L1 hit rate of ${rate}%, a read takes ${readProfile(rate, 'one').average.toFixed(1)} nanoseconds on average with only L1, and ${readProfile(rate, 'three').average.toFixed(1)} with three levels.` : 'With an L1 hit rate of 99%, a read takes 2.0 nanoseconds on average. The curve is hidden until you predict.'}</desc>
        <text x="10" y="15" fontSize="11" className="fill-base-content">Average time of a read, in ns</text>
        {[0, 5, 10, 15, 20].map((tick) => <g key={tick}>
          <line x1="40" x2="320" y1={rateY(tick)} y2={rateY(tick)} className="stroke-base-content/15" />
          <text x="34" y={rateY(tick) + 4} fontSize="10" textAnchor="end" className="fill-base-content">{tick}</text>
        </g>)}
        {hasGuessed
          ? <>
            <polyline points={averagePoints('one')} fill="none" strokeWidth="2.5" className="stroke-primary" />
            <polyline points={averagePoints('three')} fill="none" strokeWidth="2.5" strokeDasharray="6 4" className="stroke-accent" />
          </>
          : <text x="180" y="92" fontSize="24" fontWeight="700" textAnchor="middle" className="fill-secondary">?</text>}
        <circle cx={rateX(rate)} cy={rateY(average)} r="5.5" className="fill-secondary" />
        {[80, 85, 90, 95, 100].map((tick) => <text key={tick} x={rateX(tick)} y="157" fontSize="10" textAnchor="middle" className="fill-base-content">{tick}%</text>)}
        <text x="180" y="173" fontSize="11" textAnchor="middle" className="fill-base-content">Reads that hit in L1</text>
      </svg>
      {hasGuessed && <>
        <p className="text-xs leading-5 text-base-content/70">Solid line: only L1. Dashed line: L1, L2, and L3.</p>
        <Slider label="Reads that hit in L1" value={rate} display={`${rate}%`} min={LOWEST_HIT_RATE} max={100} onChange={setRate} />
        <Choices label="Which caches are there before memory?" options={setups} value={setup} onChange={setSetup} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={`${rate}% hits in L1`} value={`${average.toFixed(1)} ns per read`}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: the hit rate falls from 99% to 97%. How much longer does an average read take?" options={timeGuesses} onChange={answer} />}
      {hasGuessed && <>
        <Answer isRight={guess === 'double'} answer="about twice as long">At 97%, 100 reads take 97 + 300 = 397 ns instead of 199. The hit rate barely moved, but there are three times as many misses.</Answer>
        <Facts caption="Where are the reads answered?" columns={['Level', 'Time', 'Reads', 'Total time']} rows={levels.map((level) => ({ label: level.name, values: [`${level.nanoseconds} ns`, shareText(level.readShare), shareText(level.timeShare)] }))} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">Times are rounded, typical values and include the search in the faster levels. In this model, L2 and L3 each catch {LOWER_HIT_RATE * 100}% of the reads that reach them. Real processors work on several reads at once, so a program often loses less time than this.</p>
    </div>
  </div>;
}

type View = 'grid' | 'loop' | 'average';

const tabs: { id: View; label: string }[] = [
  { id: 'grid', label: 'Change the order' },
  { id: 'loop', label: 'Outgrow the cache' },
  { id: 'average', label: 'Count the wait' },
];

export default function MemoryHierarchyLab() {
  const [view, setView] = useState<View>('grid');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'grid' && <GridPanel />}
    {view === 'loop' && <LoopPanel />}
    {view === 'average' && <AveragePanel />}
  </div>;
}
