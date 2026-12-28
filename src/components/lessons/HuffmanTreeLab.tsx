import { useMemo, useState } from 'react';

interface TreeNode {
  id: string;
  letters: string[];
  count: number;
  // Number of levels below this node. A single letter has height 0.
  height: number;
  children?: [TreeNode, TreeNode];
}

interface PlacedNode {
  node: TreeNode;
  x: number;
  y: number;
  parent: { x: number; y: number } | null;
  bit: string;
}

const messages = ['BANANA', 'CAUCASUS', 'MISSISSIPPI', 'SLEEPLESSNESS'];

const WIDTH = 240;
const LEVEL_GAP = 56;
// Distance from a branch point down to its 0 and 1 labels.
const LABEL_DROP = 22;
const LEAF_WIDTH = 34;
const LEAF_HEIGHT = 40;

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
const nameOf = (node: TreeNode) => node.letters.join(' + ');

const lettersOf = (message: string): TreeNode[] => [...new Set(message)].map((letter) => ({
  id: letter,
  letters: [letter],
  count: [...message].filter((item) => item === letter).length,
  height: 0,
}));

// The joined tree takes the place of its left part, so branches never cross.
const joinNodes = (forest: TreeNode[], firstId: string, secondId: string): TreeNode[] => {
  const [left, right] = forest.filter((node) => node.id === firstId || node.id === secondId);
  const joined: TreeNode = {
    id: left.id + right.id,
    letters: [...left.letters, ...right.letters],
    count: left.count + right.count,
    height: Math.max(left.height, right.height) + 1,
    children: [left, right],
  };
  return forest.filter((node) => node !== right).map((node) => (node === left ? joined : node));
};

const smallestPair = (forest: TreeNode[]) => [...forest].sort((a, b) => a.count - b.count).slice(0, 2);

// Every join adds one bit to each letter inside it, so the joined counts add up to the message length in bits.
const bitsUsed = (node: TreeNode): number => node.children ? node.count + bitsUsed(node.children[0]) + bitsUsed(node.children[1]) : 0;

const bestBitsFor = (letters: TreeNode[]) => {
  let forest = letters;
  while (forest.length > 1) {
    const [first, second] = smallestPair(forest);
    forest = joinNodes(forest, first.id, second.id);
  }
  return bitsUsed(forest[0]);
};

const codesOf = (node: TreeNode, code = ''): Record<string, string> => node.children
  ? { ...codesOf(node.children[0], `${code}0`), ...codesOf(node.children[1], `${code}1`) }
  : { [node.id]: code };

const placeForest = (forest: TreeNode[], leafY: number): PlacedNode[] => {
  const order = forest.flatMap((node) => node.letters);
  const slot = WIDTH / order.length;
  const centerOf = (node: TreeNode): number => node.children
    ? (centerOf(node.children[0]) + centerOf(node.children[1])) / 2
    : (order.indexOf(node.id) + 0.5) * slot;
  const place = (node: TreeNode, parent: PlacedNode['parent'], bit: string): PlacedNode[] => {
    const point = { x: centerOf(node), y: leafY - node.height * LEVEL_GAP };
    return [{ node, ...point, parent, bit }, ...(node.children?.flatMap((child, index) => place(child, point, String(index))) ?? [])];
  };
  return forest.flatMap((node) => place(node, null, ''));
};

// Follow the first `count` bits from the root, and return to the root after each letter.
const readBits = (root: TreeNode, bits: string, count: number) => {
  let node = root;
  let path: string[] = [];
  let text = '';
  for (const bit of bits.slice(0, count)) {
    if (!node.children) {
      node = root;
      path = [];
    }
    if (!node.children) break;
    node = node.children[Number(bit)];
    path.push(node.id);
    if (!node.children) text += node.id;
  }
  return { node, path, text };
};

export default function HuffmanTreeLab() {
  const [message, setMessage] = useState(messages[0]);
  const [history, setHistory] = useState<TreeNode[][]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [bitsRead, setBitsRead] = useState(0);

  const letters = useMemo(() => lettersOf(message), [message]);
  const forest = history[history.length - 1] ?? letters;
  const previousForest = history[history.length - 2] ?? letters;
  const isComplete = forest.length === 1;
  const selected = forest.find((node) => node.id === selectedId);

  const codes: Record<string, string> = Object.assign({}, ...forest.map((node) => codesOf(node)));
  const total = forest.reduce((sum, node) => sum + bitsUsed(node), 0);
  const best = useMemo(() => bestBitsFor(letters), [letters]);
  const fixedLength = Math.ceil(Math.log2(letters.length));
  const fixedTotal = fixedLength * message.length;
  const entropyTotal = letters.reduce((sum, { count }) => sum + count * Math.log2(message.length / count), 0);

  const chartHeight = (letters.length - 1) * LEVEL_GAP + 64;
  const placed = placeForest(forest, chartHeight - LEAF_HEIGHT / 2 - 4);

  const encoded = isComplete ? [...message].map((letter) => codes[letter]).join('') : '';
  const reading = readBits(forest[0], encoded, bitsRead);
  const isOnPath = (id: string) => isComplete && reading.path.includes(id);

  const restart = (nextMessage = message) => {
    setMessage(nextMessage);
    setHistory([]);
    setSelectedId(null);
    setBitsRead(0);
  };

  const join = (firstId: string, secondId: string) => {
    setHistory([...history, joinNodes(forest, firstId, secondId)]);
    setSelectedId(null);
    setBitsRead(0);
  };

  const pick = (id: string) => {
    if (selected && selected.id !== id) join(selected.id, id);
    else setSelectedId(selected ? null : id);
  };

  const joinSmallest = () => {
    const [first, second] = smallestPair(forest);
    join(first.id, second.id);
  };

  const undo = () => {
    setHistory(history.slice(0, -1));
    setSelectedId(null);
    setBitsRead(0);
  };

  const describeBuild = () => {
    if (isComplete) {
      if (total > best) return `Your tree needs ${total} bits, but another tree needs only ${best}. Groups you join early end up with longer codes. Which letters should those be?`;
      const verdict = `Your tree needs ${total} bits. No other tree for these letters needs fewer.`;
      return total === fixedTotal ? `${verdict} It only ties with same-length codes, because no letter is more common than another.` : verdict;
    }
    if (selected) return `Now pick a group to join with ${nameOf(selected)}.`;
    if (history.length === 0) return 'Predict first: which letters should get the shortest codes? Then pick two groups to join.';
    const joined = forest.find((node) => !previousForest.includes(node));
    return joined ? `You made the group ${nameOf(joined)}. It covers ${joined.count} letters of the message, and each one gets one more bit. That adds ${joined.count} bits.` : '';
  };

  const describeReading = () => {
    if (bitsRead === 0) return 'Start at the top of the tree. Read one bit at a time: 0 goes left, 1 goes right.';
    const move = `Read ${encoded[bitsRead - 1]}: go ${encoded[bitsRead - 1] === '0' ? 'left' : 'right'}.`;
    if (reading.node.children) return `${move} This is not a letter yet, so keep reading.`;
    if (bitsRead === encoded.length) return `${move} You reached ${reading.node.id}, and the message is complete. No spaces between the codes were needed.`;
    return `${move} You reached ${reading.node.id}. Write it down and go back to the top.`;
  };

  const comparisons = [
    { label: `Same-length codes (${fixedLength} bits each)`, value: fixedTotal, text: String(fixedTotal), tone: 'bg-base-content/40' },
    { label: isComplete ? 'Your tree' : 'Your tree so far', value: total, text: String(total), tone: 'bg-primary' },
    { label: 'Entropy limit', value: entropyTotal, text: entropyTotal.toFixed(1), tone: 'bg-success' },
  ];
  const longestBar = Math.max(...comparisons.map((item) => item.value));

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Message">
      {messages.map((item) => <button key={item} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs ${item === message ? 'btn-primary' : 'btn-outline'}`} aria-pressed={item === message} onClick={() => restart(item)}>{item}</button>)}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-3 rounded-3xl bg-base-200/70 p-3 sm:p-5">
        <svg viewBox={`0 0 ${WIDTH} ${chartHeight}`} className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="huffman-title huffman-description">
          <title id="huffman-title">{isComplete ? `A finished code tree for ${message}` : `${forest.length} separate groups of letters from ${message}`}</title>
          <desc id="huffman-description">{forest.map((node) => `Group ${nameOf(node)} has count ${node.count}.`).join(' ')} {history.length > 0 ? `Codes: ${letters.map(({ id }) => `${id} ${codes[id] || 'none yet'}`).join(', ')}.` : ''}</desc>
          {placed.map(({ node, x, y, parent }) => parent ? <line key={`${node.id}-branch`} x1={parent.x} y1={parent.y} x2={x} y2={y} strokeWidth={isOnPath(node.id) ? 5 : 2} className={isOnPath(node.id) ? 'stroke-warning' : 'stroke-base-content/40'} /> : null)}
          {placed.map(({ node, x, y, parent, bit }) => {
            if (!parent) return null;
            // Labels sit at the same height on both branches of a node.
            const share = LABEL_DROP / (y - parent.y);
            const labelX = parent.x + (x - parent.x) * share;
            const labelY = parent.y + LABEL_DROP;
            return <g key={`${node.id}-bit`}>
              <circle cx={labelX} cy={labelY} r="7.5" className="fill-base-100" />
              <text x={labelX} y={labelY + 4.5} fontSize="13" fontWeight="700" textAnchor="middle" className="fill-base-content">{bit}</text>
            </g>;
          })}
          {placed.map(({ node, x, y }) => {
            const isActive = isOnPath(node.id) || node.id === selectedId;
            const outline = isActive ? 'stroke-warning' : 'stroke-primary';
            if (node.children) return <g key={node.id}>
              <circle cx={x} cy={y} r="13" strokeWidth={isActive ? 4 : 2} className={`fill-base-100 ${outline}`} />
              <text x={x} y={y + 4.5} fontSize="13" fontWeight="700" textAnchor="middle" className="fill-base-content">{node.count}</text>
            </g>;
            return <g key={node.id}>
              <rect x={x - LEAF_WIDTH / 2} y={y - LEAF_HEIGHT / 2} width={LEAF_WIDTH} height={LEAF_HEIGHT} rx="8" strokeWidth={isActive ? 4 : 2} className={`fill-base-200 ${outline}`} />
              <text x={x} y={y - 1} fontSize="16" fontWeight="700" textAnchor="middle" className="fill-base-content">{node.id}</text>
              <text x={x} y={y + 14} fontSize="12" textAnchor="middle" className="fill-base-content">{node.count}</text>
            </g>;
          })}
        </svg>
        <p className="text-xs leading-5 text-base-content/70">Boxes are letters and circles are joined groups. The number in each shows how many letters of the message it covers.</p>
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-4 sm:p-5">
        {isComplete
          ? <div className="text-sm font-bold">The tree is complete</div>
          : <div className="space-y-2">
            <div className="text-sm font-bold">Join two groups</div>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Groups you can join">
              {forest.map((node) => <button key={node.id} type="button" className={`btn h-auto min-h-11 flex-col gap-0.5 px-2 py-2 normal-case ${node.id === selectedId ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={node.id === selectedId} onClick={() => pick(node.id)}><span className="text-sm">{nameOf(node)}</span><span className="text-xs font-normal">count {node.count}</span></button>)}
            </div>
          </div>}
        <p className="min-h-20 text-sm leading-5" role="status" aria-live="polite">{describeBuild()}</p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn btn-primary col-span-2 h-auto min-h-11 px-2 py-2 text-sm normal-case" disabled={isComplete} onClick={joinSmallest}>Join the two smallest for me</button>
          <button type="button" className="btn btn-outline h-auto min-h-11 px-2 py-2 text-sm normal-case" disabled={history.length === 0} onClick={undo}>Undo join</button>
          <button type="button" className="btn btn-outline h-auto min-h-11 px-2 py-2 text-sm normal-case" disabled={history.length === 0} onClick={() => restart()}>Start over</button>
        </div>
        <div className="space-y-2">
          <div className="text-sm font-bold">Bits for the whole message</div>
          {comparisons.map((item) => <div key={item.label} className="space-y-1">
            <div className="flex justify-between gap-3 text-xs"><span>{item.label}</span><span className="font-bold tabular-nums">{item.text}</span></div>
            <div className="h-3 overflow-hidden rounded-full bg-base-100" aria-hidden="true"><div className={`h-full rounded-full ${item.tone}`} style={{ width: `${(item.value / longestBar) * 100}%` }} /></div>
          </div>)}
        </div>
      </div>
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <table className="w-full text-right text-sm tabular-nums">
          <caption className="pb-2 text-left font-bold">{isComplete ? 'Your codes' : 'Your codes so far'}</caption>
          <thead className="text-xs text-base-content/60"><tr><th scope="col" className="py-1 text-left font-semibold">Letter</th><th scope="col" className="py-1 font-semibold">Count</th><th scope="col" className="py-1 font-semibold">Code</th><th scope="col" className="py-1 font-semibold">Total bits</th></tr></thead>
          <tbody>{[...letters].sort((a, b) => b.count - a.count).map(({ id, count }) => <tr key={id} className="border-t border-base-300">
            <th scope="row" className="py-2 text-left font-bold">{id}</th>
            <td>{count}</td>
            <td className="font-mono font-bold">{codes[id] || '–'}</td>
            <td>{count} × {codes[id].length} = {count * codes[id].length}</td>
          </tr>)}</tbody>
        </table>
      </div>

      <div className="space-y-3 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="text-sm font-bold">Read the message back</div>
        {isComplete ? <>
          <p className="break-all rounded-xl bg-base-100 p-3 font-mono text-base leading-7">
            <span className="sr-only">{`${plural(bitsRead, 'bit')} of ${encoded.length} read. `}</span>
            {[...encoded].map((bit, index) => <span key={index} className={index === bitsRead - 1 ? 'rounded bg-warning px-1 font-bold text-warning-content' : index < bitsRead ? 'text-base-content/60' : 'font-bold'}>{bit}</span>)}
          </p>
          <div className="text-sm">Decoded: <strong className="font-mono tracking-widest">{reading.text || '–'}</strong></div>
          <p className="min-h-16 text-sm leading-5" role="status" aria-live="polite">{describeReading()}</p>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" className="btn btn-primary h-auto min-h-11 px-2 py-2 text-sm normal-case" disabled={bitsRead === encoded.length} onClick={() => setBitsRead(bitsRead + 1)}>Next bit</button>
            <button type="button" className="btn btn-outline h-auto min-h-11 px-2 py-2 text-sm normal-case" disabled={bitsRead === encoded.length} onClick={() => setBitsRead(encoded.length)}>Read all</button>
            <button type="button" className="btn btn-outline h-auto min-h-11 px-2 py-2 text-sm normal-case" disabled={bitsRead === 0} onClick={() => setBitsRead(0)}>Rewind</button>
          </div>
        </> : <p className="text-sm leading-6 text-base-content/70">Finish the tree to turn {message} into bits. Then you can decode it one bit at a time.</p>}
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">The totals count only the message. A receiver also needs the code table, which takes extra space. The entropy limit assumes that letters are independent and appear with exactly these counts. When counts tie, different trees can be equally good.</p>
  </div>;
}
