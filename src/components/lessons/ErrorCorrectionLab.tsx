import { useState } from 'react';
import {
  CHECKS,
  POSITIONS,
  checksOf,
  countOnes,
  encodeHamming,
  failingChecks,
  flipBits,
  hammingDistance,
  minimumDistance,
  nearestWords,
  onesInCheck,
  parityBit,
  readData,
  repairHamming,
  toBits,
  type Bit,
} from '../../utils/errorCorrection';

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

// A row of bits. Without onPress, the bits are shown but cannot be changed.
function BitRow({ label, bits, marked, names, onPress }: {
  label: string;
  bits: Bit[];
  marked: number[];
  names: string[];
  onPress?: (position: number) => void;
}) {
  return <div>
    <div className="mb-2 text-sm">{label}</div>
    <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${bits.length}, minmax(0, 1fr))` }} role="group" aria-label={label}>
      {bits.map((bit, index) => {
        const isMarked = marked.includes(index + 1);
        const look = `flex h-11 min-w-0 items-center justify-center rounded-lg border-2 text-lg font-bold tabular-nums ${isMarked ? 'border-secondary bg-secondary text-secondary-content underline' : 'border-base-content/30 bg-base-100'}`;
        const description = `${names[index]}: ${bit}${isMarked ? ', flipped' : ''}`;
        return <div key={index} className="min-w-0 text-center">
          {onPress
            ? <button type="button" className={`${look} w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2`} aria-label={description} onClick={() => onPress(index + 1)}>{bit}</button>
            : <div className={look} role="img" aria-label={description}>{bit}</div>}
          <div className="mt-1 text-[11px]" aria-hidden="true">{index + 1}</div>
        </div>;
      })}
    </div>
  </div>;
}

const togglePosition = (positions: number[], position: number): number[] =>
  positions.includes(position) ? positions.filter((item) => item !== position) : [...positions, position];
const flipsText = (count: number) => `${count} ${count === 1 ? 'flip' : 'flips'}`;

const letterBits = toBits('1001011');
const sentByte: Bit[] = [...letterBits, parityBit(letterBits)];
const byteNames = sentByte.map((_, index) => (index === 7 ? 'Bit 8, parity' : `Bit ${index + 1}`));

const parityGuesses = [
  { id: 'found', label: 'It finds an error' },
  { id: 'missed', label: 'Everything looks fine' },
  { id: 'depends', label: 'It depends on which two' },
];

function ParityPanel() {
  const [guess, setGuess] = useState<string | null>(null);
  const [flipped, setFlipped] = useState([3]);
  const received = flipBits(sentByte, flipped);
  const ones = countOnes(received);
  const isEven = ones % 2 === 0;
  const hasGuessed = guess !== null;

  const answer = (next: string) => {
    setGuess(next);
    setFlipped([3, 6]);
  };

  const explain = () => {
    if (!hasGuessed) return 'The sender made the number of 1s even. Noise flipped bit 3, so there are now five 1s. The receiver knows that something is wrong, but not which bit.';
    if (flipped.length === 0) return 'Nothing flipped. The number of 1s is even, just as the sender made it.';
    if (isEven) return `${flipsText(flipped.length)}, and the number of 1s is even again. The receiver accepts a wrong message.`;
    return `${flipsText(flipped.length)} made the number of 1s odd. The receiver can ask for the message again.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <BitRow label="Sent: the letter K and a parity bit" bits={sentByte} marked={[]} names={byteNames} />
      <BitRow label={hasGuessed ? 'Received: tap a bit to flip it' : 'Received'} bits={received} marked={flipped} names={byteNames} onPress={hasGuessed ? (position) => setFlipped(togglePosition(flipped, position)) : undefined} />
      <p className="text-xs leading-5 text-base-content/70">Bits 1 to 7 are the letter. Bit 8 is the parity bit. Filled and underlined: flipped on the way.</p>
      {hasGuessed && <button type="button" className="btn btn-ghost btn-sm min-h-11" disabled={flipped.length === 0} onClick={() => setFlipped([])}>Remove all flips</button>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={`${ones} ones: ${isEven ? 'even' : 'odd'}`} value={isEven ? 'Check passes' : 'Error found'}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: noise flips two bits instead of one. What does the check say?" options={parityGuesses} onChange={answer} />}
      {hasGuessed && <>
        <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 'missed' ? 'Right: two flips always look fine.' : 'Two flips always look fine.'}</strong> Each flip changes the number of 1s by one, up or down. After two flips, an even number is even again, whichever bits they were.</p>
        <Facts caption="What one parity bit notices" rows={[1, 2, 3, 4].map((count) => ({ label: flipsText(count), value: count % 2 === 1 ? 'Always found' : 'Never found' }))} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">The parity bit can flip too, and the check treats it like any other bit. Only the receiver’s row is known in real life. Here you can also see what was sent.</p>
    </div>
  </div>;
}

type CodeId = 'all' | 'parity' | 'repeat';

const corners = ['000', '001', '010', '011', '100', '101', '110', '111'];
const codes: Record<CodeId, { label: string; words: string[]; dataBits: number }> = {
  all: { label: 'All 8 words', words: corners, dataBits: 3 },
  parity: { label: 'Even number of 1s', words: ['000', '011', '101', '110'], dataBits: 2 },
  repeat: { label: 'Only 000 and 111', words: ['000', '111'], dataBits: 1 },
};
const codeOptions = (Object.keys(codes) as CodeId[]).map((id) => ({ id, label: codes[id].label }));
const cubeEdges = corners.flatMap((from, index) => corners.slice(index + 1).filter((to) => hammingDistance(from, to) === 1).map((to) => ({ from, to })));

// The first bit moves right, the second moves up, and the third moves back.
const cornerPoint = (word: string) => {
  const [right, up, back] = toBits(word);
  return { x: 66 + right * 134 + back * 74, y: 204 - up * 116 - back * 50 };
};

const distanceGuesses = [
  { id: '110', label: '110' },
  { id: '000', label: '000' },
  { id: 'tie', label: 'Nobody can tell' },
];

function DistancePanel() {
  const [guess, setGuess] = useState<string | null>(null);
  const [codeId, setCodeId] = useState<CodeId>('parity');
  const [received, setReceived] = useState('111');
  const code = codes[codeId];
  const nearest = nearestWords(code.words, received);
  const smallest = minimumDistance(code.words);
  const hasGuessed = guess !== null;
  const isTie = nearest.words.length > 1;

  const headline = () => {
    if (!hasGuessed) return '?';
    if (nearest.distance === 0) return 'Accepted';
    return isTie ? 'Error found' : `Repaired to ${nearest.words[0]}`;
  };

  const explain = () => {
    if (!hasGuessed) return 'Neighboring corners differ in one bit. Only the filled corners are codewords, which are the words that a sender may use.';
    if (nearest.distance === 0) {
      return smallest === 1
        ? `${received} is a codeword, but so is every other word. A flip always leads to another codeword, so no error is ever noticed.`
        : `${received} is a codeword, so the receiver sees no problem. At least ${smallest} flips are needed to get here from another codeword.`;
    }
    if (isTie) return `${received} is not a codeword, so something flipped. But ${nearest.words.join(', ')} are all one flip away, so the receiver cannot choose.`;
    return `${received} is one flip from ${nearest.words[0]} and two flips from the other codeword. One flip is more likely than two.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 232" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="code-cube-title code-cube-description">
        <title id="code-cube-title">The eight 3-bit words as corners of a cube</title>
        <desc id="code-cube-description">{`Each edge is one bit flip. Codewords: ${code.words.join(', ')}. Received: ${received}.${hasGuessed ? ` Nearest codeword: ${nearest.words.join(', ')}, ${flipsText(nearest.distance)} away.` : ''}`}</desc>
        {cubeEdges.map(({ from, to }) => {
          const start = cornerPoint(from);
          const end = cornerPoint(to);
          const isStep = hasGuessed && nearest.distance === 1 && ((from === received && nearest.words.includes(to)) || (to === received && nearest.words.includes(from)));
          return <line key={`${from}-${to}`} x1={start.x} y1={start.y} x2={end.x} y2={end.y} strokeWidth={isStep ? 5 : 1.5} className={isStep ? 'stroke-secondary' : 'stroke-base-content/40'} />;
        })}
        {corners.map((word) => {
          const { x, y } = cornerPoint(word);
          const isCodeword = code.words.includes(word);
          return <g key={word}>
            {word === received && <rect x={x - 27} y={y - 18} width="54" height="36" rx="12" strokeWidth="3" className="fill-base-100 stroke-secondary" />}
            <rect x={x - 21} y={y - 12} width="42" height="24" rx="7" strokeWidth="1.5" strokeDasharray={isCodeword ? undefined : '3 2'} className={isCodeword ? 'fill-primary stroke-primary' : 'fill-base-100 stroke-base-content/60'} />
            <text x={x} y={y + 5} fontSize="14" fontWeight="700" textAnchor="middle" className={isCodeword ? 'fill-primary-content' : 'fill-base-content'}>{word}</text>
          </g>;
        })}
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Filled: codeword. Dashed: not a codeword. Outer frame: the word that arrived.{hasGuessed ? ' Thick line: one flip to a nearest codeword.' : ''}</p>
      {hasGuessed && <>
        <Choices label="Which words may the sender use?" options={codeOptions} value={codeId} onChange={setCodeId} />
        <div>
          <div className="mb-2 text-sm">Which word arrives?</div>
          <div className="grid grid-cols-4 gap-2" role="group" aria-label="Received word">
            {corners.map((word) => <button key={word} type="button" className={`btn min-h-11 px-1 tabular-nums ${word === received ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={word === received} onClick={() => setReceived(word)}>{word}</button>)}
          </div>
        </div>
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={`${received} arrives`} value={headline()}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: one bit was flipped on the way. Which codeword was sent?" options={distanceGuesses} onChange={setGuess} />}
      {hasGuessed && <>
        <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 'tie' ? 'Right: nobody can tell.' : `You chose ${guess}, but nobody can tell.`}</strong> {guess === '000' ? '000 is three flips from 111. ' : ''}With this code, 111 is one flip from three codewords. To repair an error, codewords must be farther apart. Try 000 and 111.</p>
        <Facts caption={`Code: ${code.label.toLowerCase()}`} rows={[
          { label: 'Minimum distance', value: `${smallest}` },
          { label: 'Flips it always finds', value: `${smallest - 1}` },
          { label: 'Flips it always repairs', value: `${Math.floor((smallest - 1) / 2)}` },
          { label: 'Data bits in 3 sent bits', value: `${code.dataBits}` },
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">Choosing the nearest codeword is best when each bit flips independently and flips are rare. The receiver uses a code either to find errors or to repair them. With 000 and 111, two flips are found only if the receiver does not try to repair.</p>
    </div>
  </div>;
}

const rounds = [
  { data: toBits('1011'), flipped: 5 },
  { data: toBits('0110'), flipped: 6 },
  { data: toBits('1101'), flipped: 2 },
  { data: toBits('0011'), flipped: 7 },
  { data: toBits('1000'), flipped: 3 },
];
const wordNames = POSITIONS.map((position) => `Bit ${position}`);
const joinNumbers = (values: number[]) => (values.length < 3 ? values.join(' and ') : `${values.slice(0, -1).join(', ')} and ${values[values.length - 1]}`);
const checksText = (checks: number[]) => `${checks.length === 1 ? 'check' : 'checks'} ${joinNumbers(checks)}`;

const circles: Record<number, { x: number; y: number; labelX: number; labelY: number; anchor: 'start' | 'end' }> = {
  1: { x: 130, y: 90, labelX: 8, labelY: 18, anchor: 'start' },
  2: { x: 210, y: 90, labelX: 332, labelY: 18, anchor: 'end' },
  4: { x: 170, y: 155, labelX: 332, labelY: 214, anchor: 'end' },
};
const bitPoints: Record<number, { x: number; y: number }> = {
  1: { x: 92, y: 68 },
  2: { x: 248, y: 68 },
  3: { x: 170, y: 52 },
  4: { x: 170, y: 194 },
  5: { x: 122, y: 130 },
  6: { x: 218, y: 130 },
  7: { x: 170, y: 106 },
};

function CheckCircles({ word, marked }: { word: Bit[]; marked: number[] }) {
  const failing = failingChecks(word);
  return <svg viewBox="0 0 340 236" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="code-circles-title code-circles-description">
    <title id="code-circles-title">Seven bits in three overlapping parity checks</title>
    <desc id="code-circles-description">{CHECKS.map((check) => `Check ${check} covers bits ${joinNumbers(POSITIONS.filter((position) => checksOf(position).includes(check)))}, has ${onesInCheck(word, check)} ones, and ${failing.includes(check) ? 'fails' : 'passes'}`).join('. ')}.</desc>
    {CHECKS.map((check) => <circle key={check} cx={circles[check].x} cy={circles[check].y} r="72" strokeWidth={failing.includes(check) ? 4 : 1.5} className={failing.includes(check) ? 'fill-error/10 stroke-error' : 'fill-base-content/5 stroke-base-content/50'} />)}
    {CHECKS.map((check) => <text key={check} x={circles[check].labelX} y={circles[check].labelY} fontSize="12" fontWeight="700" textAnchor={circles[check].anchor} className="fill-base-content">
      Check {check}
      <tspan x={circles[check].labelX} dy="14">{failing.includes(check) ? 'fails' : 'passes'}</tspan>
    </text>)}
    {POSITIONS.map((position) => {
      const { x, y } = bitPoints[position];
      const isMarked = marked.includes(position);
      return <g key={position}>
        <circle cx={x} cy={y} r="14" strokeWidth="1.5" className={isMarked ? 'fill-secondary stroke-base-content' : 'fill-base-100 stroke-base-content'} />
        <text x={x} y={y + 5} fontSize="14" fontWeight="700" textAnchor="middle" className={isMarked ? 'fill-secondary-content' : 'fill-base-content'}>{word[position - 1]}</text>
        <text x={x} y={y + 25} fontSize="10" textAnchor="middle" className="fill-base-content">bit {position}</text>
      </g>;
    })}
  </svg>;
}

const repairGuesses = [
  { id: 'both', label: 'It repairs both bits' },
  { id: 'stops', label: 'It sees two errors and stops' },
  { id: 'third', label: 'It changes a third bit' },
];

function RepairPanel() {
  const [round, setRound] = useState(0);
  const [tapped, setTapped] = useState<number | null>(null);
  const [guess, setGuess] = useState<string | null>(null);
  const [flipped, setFlipped] = useState([3, 5]);

  const { data, flipped: hidden } = rounds[round];
  const sent = encodeHamming(data);
  const hasGuessed = guess !== null;
  const isSolved = tapped === hidden;
  const received = flipBits(sent, hasGuessed ? flipped : [hidden]);
  const failing = failingChecks(received);
  const repair = repairHamming(received);
  const isRight = repair.word.every((bit, index) => bit === sent[index]);
  const shown = !hasGuessed && isSolved ? sent : received;

  const nextRound = () => {
    setRound((round + 1) % rounds.length);
    setTapped(null);
  };

  const headline = () => {
    if (hasGuessed) {
      if (repair.changed === null) return flipped.length === 0 ? 'Nothing to repair' : 'Errors missed';
      return isRight ? `Bit ${repair.changed} repaired` : 'Wrong repair';
    }
    if (isSolved) return `Bit ${hidden} repaired`;
    return tapped === null ? 'Which bit is wrong?' : `Not bit ${tapped}`;
  };

  const explain = () => {
    const failed = failing.length === 0 ? '' : `${checksText(failing)} ${failing.length === 1 ? 'fails' : 'fail'}`;
    if (hasGuessed) {
      if (repair.changed === null) return flipped.length === 0 ? 'All three checks pass. Tap bits to flip them.' : `All three checks pass, although ${flipped.length} bits are wrong. The noise has made another codeword.`;
      const start = `Because ${failed}, the decoder changes bit ${repair.changed}.`;
      if (isRight) return `${start} That was the only flipped bit, so the word is correct again.`;
      return flipped.includes(repair.changed) ? `${start} Other flipped bits stay wrong.` : `${start} But that bit was correct, so now ${flipped.length + 1} bits are wrong.`;
    }
    if (isSolved) return `Only bit ${hidden} is in exactly the checks that failed: ${joinNumbers(checksOf(hidden))}. All checks pass again.`;
    if (tapped !== null) return `If bit ${tapped} were wrong, exactly ${checksText(checksOf(tapped))} would fail. Here, ${failed}.`;
    return `One bit flipped, and ${failed}. Find the bit that is inside every failing circle and outside every passing one.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <CheckCircles word={shown} marked={hasGuessed ? flipped : isSolved ? [hidden] : []} />
      <BitRow
        label={hasGuessed ? 'Received: tap a bit to flip it' : isSolved ? 'Repaired word' : 'Received: tap the bit that you think is wrong'}
        bits={shown}
        marked={hasGuessed ? flipped : []}
        names={wordNames}
        onPress={hasGuessed ? (position) => setFlipped(togglePosition(flipped, position)) : isSolved ? undefined : setTapped}
      />
      <p className="text-xs leading-5 text-base-content/70">A check passes when its circle holds an even number of 1s. Thick circle: the check fails. Bits 3, 5, 6, and 7 are data. Bits 1, 2, and 4 are check bits.</p>
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={hasGuessed ? flipsText(flipped.length) : `Message ${round + 1} of ${rounds.length}`} value={headline()}>{explain()}</Result>
      {!hasGuessed && isSolved && <>
        <button type="button" className="btn btn-primary h-auto min-h-11 w-full px-3 py-2 text-sm normal-case" onClick={nextRound}>Repair another message</button>
        <Choices label="Or predict: noise flips bits 3 and 5 of this word. What does the decoder do?" options={repairGuesses} onChange={setGuess} />
      </>}
      {hasGuessed && <>
        <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 'third' ? 'Right: with two flips, it changes a third bit.' : 'With two flips, it changes a third bit.'}</strong> Bits 3 and 5 are both in check 1, so that check passes. Checks 2 and 4 fail, exactly as if only bit 6 were wrong.</p>
        <Facts caption="The four data bits" rows={[
          { label: 'Sent', value: readData(sent).join('') },
          { label: 'Received', value: readData(received).join('') },
          { label: 'After the decoder', value: readData(repair.word).join('') },
        ]} />
      </>}
      <p className="text-xs leading-5 text-base-content/60">The decoder always assumes that at most one bit flipped. Many real systems add one more parity bit over the whole word, so that two flips are reported and not repaired wrongly.</p>
    </div>
  </div>;
}

type View = 'parity' | 'distance' | 'repair';

const tabs: { id: View; label: string }[] = [
  { id: 'parity', label: 'Catch a flip' },
  { id: 'distance', label: 'Measure distance' },
  { id: 'repair', label: 'Repair a bit' },
];

export default function ErrorCorrectionLab() {
  const [view, setView] = useState<View>('parity');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'parity' && <ParityPanel />}
    {view === 'distance' && <DistancePanel />}
    {view === 'repair' && <RepairPanel />}
  </div>;
}
