import { useEffect, useMemo, useState } from 'react';

type TaskKind = 'find' | 'range' | 'add';

interface Task {
  id: string;
  kind: TaskKind;
  label: string;
  detail: string;
  low: number;
  high: number;
}

interface Page {
  id: string;
  keys: number[];
  children?: Page[];
}

interface TablePage {
  id: string;
  rows: number[];
}

interface Frame {
  tree: Page;
  table: TablePage[];
  open: Page | null;
  current: string[];
  read: string[];
  written: string[];
  matches: number[];
  message: string;
}

const MAX_KEYS = 3;
const MAX_CHILDREN = 3;

const startTree: Page = {
  id: 'root', keys: [27, 61], children: [
    { id: 'a', keys: [18], children: [{ id: 'a1', keys: [5, 9, 14] }, { id: 'a2', keys: [18, 23] }] },
    { id: 'b', keys: [40, 48], children: [{ id: 'b1', keys: [27, 31, 36] }, { id: 'b2', keys: [40, 44] }, { id: 'b3', keys: [48, 52, 55] }] },
    { id: 'c', keys: [68, 82], children: [{ id: 'c1', keys: [61, 64] }, { id: 'c2', keys: [68, 73, 77] }, { id: 'c3', keys: [82, 86, 91] }] },
  ],
};

const startTable: TablePage[] = [
  [52, 9, 77], [31, 86, 18], [64, 40, 5], [73, 23, 48], [14, 61, 36], [91, 27, 55], [44, 82, 68],
].map((rows, index) => ({ id: `t${index + 1}`, rows }));

const kinds: { id: TaskKind; label: string }[] = [
  { id: 'find', label: 'Find one' },
  { id: 'range', label: 'Find a range' },
  { id: 'add', label: 'Add a row' },
];

const tasks: Task[] = [
  { id: 'find-44', kind: 'find', label: '44', detail: 'in the table', low: 44, high: 44 },
  { id: 'find-86', kind: 'find', label: '86', detail: 'in the table', low: 86, high: 86 },
  { id: 'find-70', kind: 'find', label: '70', detail: 'does it exist?', low: 70, high: 70 },
  { id: 'range-narrow', kind: 'range', label: '48 to 52', detail: '2 rows', low: 48, high: 52 },
  { id: 'range-middle', kind: 'range', label: '31 to 42', detail: '3 rows', low: 31, high: 42 },
  { id: 'range-wide', kind: 'range', label: '27 to 73', detail: '12 rows', low: 27, high: 73 },
  { id: 'add-20', kind: 'add', label: '20', detail: 'new order', low: 20, high: 20 },
  { id: 'add-11', kind: 'add', label: '11', detail: 'new order', low: 11, high: 11 },
  { id: 'add-70', kind: 'add', label: '70', detail: 'new order', low: 70, high: 70 },
];

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
const childIndexFor = (page: Page, key: number) => page.keys.filter((separator) => separator <= key).length;
const leavesOf = (page: Page): Page[] => page.children ? page.children.flatMap(leavesOf) : [page];

const rangeLabel = (page: Page, index: number) => {
  if (index === 0) return `Below ${page.keys[0]}`;
  if (index === page.keys.length) return `${page.keys[index - 1]} and up`;
  return `${page.keys[index - 1]} to ${page.keys[index] - 1}`;
};

interface InsertResult {
  pages: Page[];
  separator: number | null;
  written: string[];
}

const insertInto = (page: Page, key: number): InsertResult => {
  if (!page.children) {
    const keys = [...page.keys, key].sort((a, b) => a - b);
    if (keys.length <= MAX_KEYS) return { pages: [{ ...page, keys }], separator: null, written: [page.id] };
    const middle = Math.ceil(keys.length / 2);
    const right = { id: `${page.id}-new`, keys: keys.slice(middle) };
    return { pages: [{ ...page, keys: keys.slice(0, middle) }, right], separator: right.keys[0], written: [page.id, right.id] };
  }

  const index = childIndexFor(page, key);
  const result = insertInto(page.children[index], key);
  const children = [...page.children.slice(0, index), ...result.pages, ...page.children.slice(index + 1)];
  if (result.separator === null) return { pages: [{ ...page, children }], separator: null, written: result.written };

  const keys = [...page.keys.slice(0, index), result.separator, ...page.keys.slice(index)];
  if (children.length <= MAX_CHILDREN) return { pages: [{ ...page, keys, children }], separator: null, written: [...result.written, page.id] };
  const middle = Math.ceil(children.length / 2);
  const right = { id: `${page.id}-new`, keys: keys.slice(middle), children: children.slice(middle) };
  return {
    pages: [{ ...page, keys: keys.slice(0, middle - 1), children: children.slice(0, middle) }, right],
    separator: keys[middle - 1],
    written: [...result.written, page.id, right.id],
  };
};

const insertRow = (tree: Page, key: number): { tree: Page; written: string[] } => {
  const result = insertInto(tree, key);
  if (result.separator === null) return { tree: result.pages[0], written: result.written };
  return { tree: { id: 'top', keys: [result.separator], children: result.pages }, written: [...result.written, 'top'] };
};

const buildFrames = (task: Task): Frame[] => {
  const frames: Frame[] = [];
  const read: string[] = [];
  const matches: number[] = [];
  const visit = (page: Page, message: string) => {
    read.push(page.id);
    if (!page.children) matches.push(...page.keys.filter((key) => key >= task.low && key <= task.high));
    frames.push({ tree: startTree, table: startTable, open: page.children ? page : null, current: [page.id], read: [...read], written: [], matches: [...matches], message });
  };

  let page = startTree;
  visit(page, `Every search starts at the root, the top page. Where would ${task.low} be?`);
  while (page.children) {
    page = page.children[childIndexFor(page, task.low)];
    visit(page, page.children
      ? `One read ruled out the other branches. Now compare ${task.low} with this page.`
      : `This is a leaf, a bottom page. It lists ${page.keys.join(', ')}.`);
  }

  if (task.kind === 'add') {
    const depthBefore = read.length;
    const result = insertRow(startTree, task.low);
    const newPage = { id: `t${startTable.length + 1}`, rows: [task.low] };
    const indexWrites = result.written.length;
    let message = `The leaf had room, so only 1 index page changed.`;
    if (result.tree.id !== startTree.id) message = `The leaf was full, so it split. The pages above were full too, so the split reached the root and the tree grew to ${depthBefore + 1} levels. ${indexWrites} index pages were written.`;
    else if (indexWrites > 1) message = `The leaf was full, so it split in two and the page above gained a signpost. ${indexWrites} index pages were written.`;
    frames.push({ tree: result.tree, table: [...startTable, newPage], open: null, current: [...result.written, newPage.id], read: [...read], written: [...result.written, newPage.id], matches: [task.low], message: `${message} The row itself needed 1 table page.` });
    return frames;
  }

  if (task.kind === 'range') {
    const leaves = leavesOf(startTree);
    let position = leaves.findIndex((leaf) => leaf.id === page.id);
    while (!leaves[position].keys.some((key) => key > task.high) && position < leaves.length - 1) {
      position += 1;
      visit(leaves[position], `Follow the link to the next leaf. It lists ${leaves[position].keys.join(', ')}. There is no need to return to the root.`);
    }
  }

  const last = frames[frames.length - 1];
  if (matches.length === 0) {
    last.message = `${last.message} ${task.low} is not here, so it is not in the table. No table page was needed.`;
    return frames;
  }

  const tableReads = startTable.filter((tablePage) => tablePage.rows.some((row) => matches.includes(row))).map((tablePage) => tablePage.id);
  const total = read.length + tableReads.length;
  const scan = startTable.length;
  const verdict = total < scan ? 'The index wins.' : total === scan ? 'It is a tie.' : 'Reading the whole table wins.';
  frames.push({ ...last, open: null, current: tableReads, read: [...read, ...tableReads], message: `The leaf entries point to ${plural(tableReads.length, 'table page')}. Total: ${read.length} index + ${tableReads.length} table = ${total} reads. A full scan takes ${scan}. ${verdict}` });
  return frames;
};

interface PlacedPage {
  page: Page;
  level: number;
  x: number;
  parentX: number | null;
}

const placePages = (tree: Page): { placed: PlacedPage[]; levels: number; slot: number } => {
  const leaves = leavesOf(tree);
  const slot = 100 / leaves.length;
  const placed: PlacedPage[] = [];
  const centerOf = (page: Page): number => {
    const positions = leavesOf(page).map((leaf) => leaves.indexOf(leaf));
    return ((positions[0] + positions[positions.length - 1] + 1) / 2) * slot;
  };
  const place = (page: Page, level: number, parentX: number | null) => {
    const x = centerOf(page);
    placed.push({ page, level, x, parentX });
    page.children?.forEach((child) => place(child, level + 1, x));
  };
  place(tree, 0, null);
  return { placed, levels: Math.max(...placed.map((item) => item.level)) + 1, slot };
};

const levelsFor = (rows: number, fanOut: number) => {
  let levels = 1;
  let capacity = fanOut;
  while (capacity < rows) {
    capacity *= fanOut;
    levels += 1;
  }
  return levels;
};

const ROWS_PER_TABLE_PAGE = 100;
const LEAF_TOP = 40;
const TABLE_TOP = 69;
const BRANCH_HEIGHT = 8;
const LIST_HEIGHT = 19;
const fanOuts = [2, 100, 500];

const pageStyles = {
  current: { box: 'fill-warning stroke-base-content', text: 'fill-warning-content' },
  written: { box: 'fill-success stroke-base-content', text: 'fill-success-content' },
  read: { box: 'fill-primary stroke-primary', text: 'fill-primary-content' },
  unread: { box: 'fill-base-100 stroke-base-content/50', text: 'fill-base-content' },
};

export default function IndexTreeLab() {
  const [taskId, setTaskId] = useState(tasks[0].id);
  const [step, setStep] = useState(0);
  const [wrongGuess, setWrongGuess] = useState<number | null>(null);
  const [finished, setFinished] = useState<string[]>([]);
  const [rowPower, setRowPower] = useState(6);
  const [fanOut, setFanOut] = useState(100);

  const runs = useMemo(() => tasks.map((task) => {
    const frames = buildFrames(task);
    const last = frames[frames.length - 1];
    return { task, frames, cost: task.kind === 'add' ? last.written.length : last.read.length };
  }), []);
  const run = runs.find((item) => item.task.id === taskId) ?? runs[0];
  const { task, frames } = run;
  const total = frames.length - 1;
  const frame = frames[Math.min(step, total)];
  const isDone = step >= total;
  const { placed, levels, slot } = useMemo(() => placePages(frame.tree), [frame.tree]);

  useEffect(() => {
    if (isDone) setFinished((current) => current.includes(task.id) ? current : [...current, task.id]);
  }, [isDone, task.id]);

  const moveTo = (next: number) => {
    setWrongGuess(null);
    setStep(Math.min(total, Math.max(0, next)));
  };

  const chooseTask = (id: string) => {
    setTaskId(id);
    setWrongGuess(null);
    setStep(0);
  };

  const guess = (index: number) => {
    if (frame.open && index === childIndexFor(frame.open, task.low)) moveTo(step + 1);
    else setWrongGuess(index);
  };

  const stateOf = (id: string): keyof typeof pageStyles => {
    if (frame.written.includes(id)) return 'written';
    if (frame.current.includes(id)) return 'current';
    return frame.read.includes(id) ? 'read' : 'unread';
  };
  const outlineOf = (state: keyof typeof pageStyles) => ({
    strokeWidth: state === 'current' || state === 'written' ? 1.1 : 0.5,
    strokeDasharray: state === 'unread' ? '1.4 1' : undefined,
  });

  const branchTop = (level: number) => 2 + level * ((LEAF_TOP - 2) / (levels - 1));
  const isTouched = (id: string) => stateOf(id) !== 'unread';
  const leaves = placed.filter((item) => !item.page.children);
  const leafWidth = Math.min(10, slot - 1.5);
  const tableSlot = 100 / frame.table.length;
  const tableWidth = Math.min(11, tableSlot - 1.5);

  const renderList = (id: string, center: number, top: number, width: number, values: number[]) => {
    const state = stateOf(id);
    return <g key={id}>
      <rect x={center - width / 2} y={top} width={width} height={LIST_HEIGHT} rx="1.4" className={pageStyles[state].box} {...outlineOf(state)} />
      {values.map((value, index) => {
        const isMatch = state !== 'unread' && frame.matches.includes(value);
        const y = top + 5.4 + index * 5.9;
        return <g key={value}>
          {isMatch ? <rect x={center - width / 2 + 1.1} y={y - 4.7} width={width - 2.2} height="5.6" rx="1" className="fill-base-100" /> : null}
          <text x={center} y={y} textAnchor="middle" fontSize="5.4" fontWeight={isMatch ? 700 : 400} className={isMatch ? 'fill-base-content' : pageStyles[state].text}>{value}</text>
        </g>;
      })}
    </g>;
  };

  const indexReads = frame.read.filter((id) => !id.startsWith('t')).length;
  const tableReads = frame.read.length - indexReads;
  const rows = 10 ** rowPower;
  const scaleLevels = levelsFor(rows, fanOut);
  const scaleScan = Math.ceil(rows / ROWS_PER_TABLE_PAGE);
  const finishedRuns = runs.filter((item) => finished.includes(item.task.id));

  const statusText = wrongGuess !== null && frame.open
    ? `Not that one. Compare ${task.low} with ${frame.open.keys.join(' and ')}. Which range holds it?`
    : frame.message;

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Kind of task">
      {kinds.map((kind) => <button key={kind.id} type="button" className={`btn h-auto min-h-11 px-1 py-2 text-xs normal-case ${kind.id === task.kind ? 'btn-primary' : 'btn-outline'}`} aria-pressed={kind.id === task.kind} onClick={() => chooseTask(tasks.find((item) => item.kind === kind.id)?.id ?? tasks[0].id)}>{kind.label}</button>)}
    </div>
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Order number">
      {tasks.filter((item) => item.kind === task.kind).map((item) => <button key={item.id} type="button" className={`btn h-auto min-h-11 flex-col gap-0.5 px-1 py-2 normal-case ${item.id === task.id ? 'btn-secondary' : 'btn-ghost bg-base-200/70'}`} aria-pressed={item.id === task.id} onClick={() => chooseTask(item.id)}><span className="text-sm">{item.label}</span><span className="text-xs font-normal">{item.detail}</span></button>)}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="mb-3"><div className="text-sm font-bold">Orders, indexed by order number</div><div className="text-xs text-base-content/60">Each box is one page. A page holds up to 3 rows or 3 links.</div></div>
        <svg viewBox="0 0 100 90" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="index-tree-title index-tree-description">
          <title id="index-tree-title">{`An index tree with ${levels} levels above an unsorted table`}</title>
          <desc id="index-tree-description">{`Leaf pages in order: ${leaves.map((item) => item.page.keys.join(', ')).join('; ')}. Table pages: ${frame.table.map((item) => item.rows.join(', ')).join('; ')}. Pages read so far: ${indexReads} index and ${tableReads} table.`}</desc>
          <text x="1.5" y="6" fontSize="4.8" fontWeight="700" className="fill-base-content">Index</text>
          <text x="1.5" y="66" fontSize="4.8" fontWeight="700" className="fill-base-content">Table, in arrival order</text>
          {placed.map(({ page, level, x, parentX }) => parentX === null ? null : <line key={`${page.id}-link`} x1={parentX} y1={branchTop(level - 1) + BRANCH_HEIGHT} x2={x} y2={page.children ? branchTop(level) : LEAF_TOP} strokeWidth={isTouched(page.id) ? 1.2 : 0.5} className={isTouched(page.id) ? 'stroke-primary' : 'stroke-base-content/30'} />)}
          {leaves.slice(1).map((item, index) => <line key={`${item.page.id}-next`} x1={leaves[index].x + leafWidth / 2} y1={LEAF_TOP + LIST_HEIGHT / 2} x2={item.x - leafWidth / 2} y2={LEAF_TOP + LIST_HEIGHT / 2} strokeWidth="0.9" className="stroke-base-content/60" />)}
          {placed.map(({ page, level, x }) => {
            if (!page.children) return renderList(page.id, x, LEAF_TOP, leafWidth, page.keys);
            const state = stateOf(page.id);
            const width = 2 + page.keys.length * 9;
            return <g key={page.id}>
              <rect x={x - width / 2} y={branchTop(level)} width={width} height={BRANCH_HEIGHT} rx="1.4" className={pageStyles[state].box} {...outlineOf(state)} />
              <text x={x} y={branchTop(level) + 5.9} textAnchor="middle" fontSize="5.4" fontWeight="700" className={pageStyles[state].text}>{page.keys.join(' | ')}</text>
            </g>;
          })}
          {frame.table.map((tablePage, index) => renderList(tablePage.id, (index + 0.5) * tableSlot, TABLE_TOP, tableWidth, tablePage.rows))}
        </svg>
        <p className="mt-3 text-xs leading-5 text-base-content/70">Dashed outline = not read. Thick outline = {frame.written.length ? 'just written' : 'just read'}. Short lines join neighboring leaves.</p>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-primary">{isDone ? 'Done' : frame.open ? `Where is ${task.low}?` : 'Keep going'}</div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-2xl bg-base-100 p-2"><div className="text-xl font-bold tabular-nums">{frame.read.length}</div><div className="text-xs text-base-content/70">pages read</div></div>
            <div className="rounded-2xl bg-base-100 p-2"><div className="text-xl font-bold tabular-nums">{task.kind === 'add' ? frame.written.length : startTable.length}</div><div className="text-xs text-base-content/70">{task.kind === 'add' ? 'pages written' : 'for a full scan'}</div></div>
          </div>
          {frame.open ? <div className="mt-4 grid gap-2" role="group" aria-label="Which page should the search open next?">
            {frame.open.children?.map((child, index) => <button key={child.id} type="button" className={`btn min-h-11 normal-case ${wrongGuess === index ? 'btn-error' : 'btn-outline'}`} onClick={() => guess(index)}>{frame.open ? rangeLabel(frame.open, index) : ''}</button>)}
          </div> : null}
          <p className="mt-4 min-h-20 text-sm font-semibold leading-5" role="status" aria-live="polite">{statusText}</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button type="button" className="btn btn-primary min-h-11" disabled={isDone} onClick={() => moveTo(step + 1)}>Step</button>
          <button type="button" className="btn btn-ghost min-h-11" disabled={step === 0} onClick={() => moveTo(step - 1)}>Back</button>
          <button type="button" className="btn btn-ghost min-h-11" disabled={step === 0} onClick={() => moveTo(0)}>Reset</button>
        </div>
      </div>
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="mb-3"><div className="text-sm font-bold">Your results</div><div className="text-xs text-base-content/60">Finish a task to add it here</div></div>
        {finishedRuns.length === 0 ? <p className="text-sm text-base-content/70">No tasks finished yet.</p> : <table className="w-full text-xs">
          <thead><tr className="text-right text-base-content/60"><th scope="col" className="pb-2 text-left font-semibold">Task</th><th scope="col" className="pb-2 font-semibold">With index</th><th scope="col" className="pb-2 pr-2 font-semibold">Without</th></tr></thead>
          <tbody>{finishedRuns.map((item) => {
            const isAdd = item.task.kind === 'add';
            const unit = isAdd ? 'write' : 'read';
            return <tr key={item.task.id} className={`text-right ${item.task.id === task.id ? 'bg-primary/10 font-bold' : ''}`}><th scope="row" className="rounded-l-lg px-2 py-2 text-left">{isAdd ? 'Add' : 'Find'} {item.task.label}</th><td className="py-2">{plural(item.cost, unit)}</td><td className="rounded-r-lg py-2 pr-2">{plural(isAdd ? 1 : startTable.length, unit)}</td></tr>;
          })}</tbody>
        </table>}
      </div>

      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="mb-3"><div className="text-sm font-bold">Now make the table big</div><div className="text-xs text-base-content/60">Find one row by its order number</div></div>
        <label className="block text-sm"><span className="flex justify-between gap-2"><span>Rows</span><strong className="tabular-nums">{rows.toLocaleString('en-US')}</strong></span><input type="range" className="range range-primary mt-2" min={3} max={9} step={1} value={rowPower} aria-valuetext={`${rows.toLocaleString('en-US')} rows`} onChange={(event) => setRowPower(Number(event.target.value))} /></label>
        <div className="mt-4 text-sm">Links per index page</div>
        <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Links per index page">
          {fanOuts.map((value) => <button key={value} type="button" className={`btn min-h-11 ${value === fanOut ? 'btn-primary' : 'btn-outline'}`} aria-pressed={value === fanOut} onClick={() => setFanOut(value)}>{value}</button>)}
        </div>
        <dl className="mt-4 space-y-2 text-sm" aria-live="polite">
          <div className="flex justify-between gap-2"><dt>Index levels</dt><dd className="font-bold tabular-nums">{scaleLevels}</dd></div>
          <div className="flex justify-between gap-2"><dt>Reads with the index</dt><dd className="font-bold tabular-nums">{scaleLevels + 1}</dd></div>
          <div className="flex justify-between gap-2"><dt>Reads for a full scan</dt><dd className="font-bold tabular-nums">{scaleScan.toLocaleString('en-US')}</dd></div>
        </dl>
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">This is a B+ tree, the kind most databases mean by “B-tree index”: rows are listed only in the leaves. Each page is counted once per task. A scan for a unique number could stop early when it finds the row. The large table assumes full index pages and 100 rows per table page. Real databases also keep busy pages in memory, so many reads never touch the disk.</p>
  </div>;
}
