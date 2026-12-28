import { useState } from 'react';
import { attentionWeights, dotProduct, mixValues } from '../../utils/attention';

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

function Slider({ label, value, max, disabled, onChange }: {
  label: string;
  value: number;
  max: number;
  disabled?: boolean;
  onChange: (next: number) => void;
}) {
  return <label className="block space-y-2">
    <span className="flex justify-between gap-3 text-sm"><span>{label}</span><span className="shrink-0 font-bold tabular-nums">{value}</span></span>
    <input className="range range-primary range-sm" type="range" min={0} max={max} step={1} value={value} disabled={disabled} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}

function Result({ label, value, children }: { label: string; value: string; children: string }) {
  return <div className="text-center" role="status" aria-live="polite">
    <div className="text-xs font-bold uppercase tracking-wider text-primary">{label}</div>
    <div className="mt-1 text-2xl font-black sm:text-3xl">{value}</div>
    <p className="mt-2 min-h-16 text-sm leading-5">{children}</p>
  </div>;
}

function Facts({ caption, columns, rows }: { caption: string; columns: string[]; rows: string[][] }) {
  return <table className="w-full rounded-2xl bg-base-100 text-sm">
    <caption className="mb-2 text-left text-sm font-bold">{caption}</caption>
    <thead>
      <tr>{columns.map((column, index) => <th key={column} scope="col" className={`px-3 pt-2 text-xs font-semibold text-base-content/70 ${index === 0 ? 'text-left' : 'text-right'}`}>{column}</th>)}</tr>
    </thead>
    <tbody>
      {rows.map(([name, ...cells]) => <tr key={name}>
        <th scope="row" className="px-3 py-2 text-left font-normal">{name}</th>
        {cells.map((cell, index) => <td key={columns[index + 1]} className="px-3 py-2 text-right font-bold tabular-nums">{cell}</td>)}
      </tr>)}
    </tbody>
  </table>;
}

const percent = (weight: number) => `${Math.round(weight * 100)}%`;
const pair = (vector: number[], digits = 0) => `(${vector.map((value) => value.toFixed(digits)).join(', ')})`;

const mixWords = [
  { word: 'river', key: [2, 0], value: [9, 1] },
  { word: 'bank', key: [1, 1], value: [4, 4] },
  { word: 'loan', key: [0, 2], value: [1, 9] },
];
const mixWordValues = mixWords.map((item) => item.value);
const mapX = (water: number) => 34 + water * 29;
const mapY = (money: number) => 196 - money * 17.5;

type DoubleGuess = 'same' | 'sharper' | 'flatter';

const doubleGuesses: { id: DoubleGuess; label: string }[] = [
  { id: 'same', label: 'It stays the same' },
  { id: 'sharper', label: 'It gets more' },
  { id: 'flatter', label: 'It gets less' },
];

function MixPanel() {
  const [guess, setGuess] = useState<DoubleGuess | null>(null);
  const [query, setQuery] = useState([1, 0]);

  const hasGuessed = guess !== null;
  const scores = mixWords.map((item) => dotProduct(query, item.key));
  const weights = attentionWeights(scores);
  const mix = mixValues(weights, mixWordValues);

  const answer = (next: DoubleGuess) => {
    setGuess(next);
    setQuery([2, 0]);
  };

  const explain = () => {
    if (!hasGuessed) return 'The query asks for water, and “river” fits best. So “bank” takes most of its new meaning from “river”.';
    if (query[0] === query[1]) return 'All three scores are equal, so each word gets a third. Only the differences between scores matter.';
    const [best, other] = query[0] > query[1] ? ['river', 'loan'] : ['loan', 'river'];
    return `“${best}” fits this query best and “${other}” fits worst. The new meaning moves toward “${best}”.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <p className="text-sm leading-5">“The <strong>bank</strong> by the river gave no loan.” Here, “bank” looks at three words, including itself.</p>
      <svg viewBox="0 0 340 112" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="attention-weights-title attention-weights-description">
        <title id="attention-weights-title">Attention weights for the word bank</title>
        <desc id="attention-weights-description">{mixWords.map((item, index) => `${item.word}: score ${scores[index]}, weight ${percent(weights[index])}`).join('. ')}</desc>
        <text x="10" y="17" fontSize="11" className="fill-base-content/70">How much “bank” takes from each word</text>
        {mixWords.map((item, index) => {
          const y = 28 + index * 27;
          return <g key={item.word}>
            <text x="10" y={y + 13} fontSize="12" fontWeight="700" className="fill-base-content">{item.word}</text>
            <rect x="54" y={y} width="236" height="18" rx="4" className="fill-base-content/10" />
            <rect x="54" y={y} width={236 * weights[index]} height="18" rx="4" className="fill-primary" />
            <text x="332" y={y + 13} fontSize="12" fontWeight="700" textAnchor="end" className="fill-base-content">{percent(weights[index])}</text>
          </g>;
        })}
      </svg>
      <svg viewBox="0 0 340 236" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="attention-map-title attention-map-description">
        <title id="attention-map-title">A map of meaning with water and money as directions</title>
        <desc id="attention-map-description">{`The new meaning of bank is at water ${mix[0].toFixed(1)} and money ${mix[1].toFixed(1)}. River is at 9 and 1, bank at 4 and 4, loan at 1 and 9.`}</desc>
        <text x="10" y="13" fontSize="11" className="fill-base-content/70">Money</text>
        <line x1={mapX(0)} x2={mapX(10)} y1={mapY(0)} y2={mapY(0)} strokeWidth="1" className="stroke-base-content/50" />
        <line x1={mapX(0)} x2={mapX(0)} y1={mapY(0)} y2={mapY(10)} strokeWidth="1" className="stroke-base-content/50" />
        {[0, 5, 10].map((tick) => <g key={tick}>
          <text x={mapX(tick)} y="211" fontSize="10" textAnchor="middle" className="fill-base-content">{tick}</text>
          {tick > 0 && <text x="28" y={mapY(tick) + 4} fontSize="10" textAnchor="end" className="fill-base-content">{tick}</text>}
        </g>)}
        <text x={mapX(5)} y="228" fontSize="11" textAnchor="middle" className="fill-base-content">Water</text>
        <polygon points={mixWordValues.map(([water, money]) => `${mapX(water)},${mapY(money)}`).join(' ')} strokeWidth="1" strokeDasharray="4 3" className="fill-primary/5 stroke-base-content/40" />
        {mixWords.map((item, index) => <line key={item.word} x1={mapX(mix[0])} y1={mapY(mix[1])} x2={mapX(item.value[0])} y2={mapY(item.value[1])} strokeWidth={1 + weights[index] * 7} strokeOpacity="0.45" className="stroke-primary" />)}
        {mixWords.map((item) => {
          const [water, money] = item.value;
          const isBank = item.word === 'bank';
          return <g key={item.word}>
            <circle cx={mapX(water)} cy={mapY(money)} r="5" className="fill-primary" />
            <text x={mapX(water) + (isBank ? -10 : 0)} y={mapY(money) + (isBank ? 14 : -11)} fontSize="12" fontWeight="700" textAnchor={isBank ? 'end' : 'middle'} className="fill-base-content">{item.word}</text>
          </g>;
        })}
        <circle cx={mapX(mix[0])} cy={mapY(mix[1])} r="7" strokeWidth="2" className="fill-secondary stroke-base-100" />
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Small dots: the value of each word. Large dot: the new meaning of “bank”. Thicker lines pull harder.</p>
      <Slider label="Query: how much “bank” asks for water" value={query[0]} max={3} disabled={!hasGuessed} onChange={(next) => setQuery([next, query[1]])} />
      <Slider label="Query: how much “bank” asks for money" value={query[1]} max={3} disabled={!hasGuessed} onChange={(next) => setQuery([query[0], next])} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="New meaning of “bank” (water, money)" value={pair(mix, 1)}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: the query doubles from (1, 0) to (2, 0). What happens to the share of “river”?" options={doubleGuesses} value={guess} onChange={answer} />}
      {hasGuessed && <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 'sharper' ? 'Right: it gets more.' : 'It gets more.'}</strong> Doubling the query doubles the gaps between the scores. The share of “river” rises from 67% to 87%. Now move both sliders.</p>}
      <Facts caption={`Query ${pair(query)} meets three keys`} columns={['Word', 'Key', 'Score', 'Weight']} rows={mixWords.map((item, index) => [item.word, pair(item.key), `${scores[index]}`, percent(weights[index])])} />
      <p className="text-sm leading-5">For “river”, the score is {query[0]} × 2 + {query[1]} × 0 = {scores[0]}. One extra point of score makes a weight about 2.7 times as large as before, compared with the other words.</p>
      <p className="text-xs leading-5 text-base-content/60">These numbers are made up, and the other words are left out. Real models learn their numbers and use hundreds or thousands per word.</p>
    </div>
  </div>;
}

type Ending = 'tired' | 'wide';

const ANIMAL = 1;
const NOT = 3;
const CROSS = 4;
const STREET = 6;
const IT = 8;
const TOO = 10;
const LAST = 11;
const ROW_HEIGHT = 20;
const rowY = (index: number) => 42 + index * ROW_HEIGHT;
const sentence = (ending: Ending) => ['The', 'animal', 'did', 'not', 'cross', 'the', 'street', 'because', 'it', 'was', 'too', ending];

// Hand-set scores for one later layer. Behind a mask, “it” cannot have learned anything about the ending.
const sentenceScores = (asker: number, ending: Ending, isMasked: boolean): number[] => {
  const [match, other] = ending === 'tired' ? [ANIMAL, STREET] : [STREET, ANIMAL];
  const byAsker: Record<number, Record<number, number>> = {
    [CROSS]: { [ANIMAL]: 3, [STREET]: 3, [NOT]: 2, [CROSS]: 1 },
    [IT]: isMasked
      ? { [ANIMAL]: 3, [STREET]: 3, [CROSS]: 1, [IT]: 1 }
      : { [match]: 4, [LAST]: 3, [other]: 2, [CROSS]: 1, [IT]: 1 },
    [LAST]: { [match]: 4, [IT]: 3, [other]: 1, [TOO]: 1, [LAST]: 1 },
  };
  return sentence(ending).map((_, index) => byAsker[asker][index] ?? 0);
};

const endings: { id: Ending; label: string }[] = [
  { id: 'tired', label: '… too tired' },
  { id: 'wide', label: '… too wide' },
];
const maskChoices = [
  { id: 'all', label: 'All words' },
  { id: 'back', label: 'Only itself and earlier words' },
];
const sentenceGuesses = ['animal', 'street', 'wide'].map((id) => ({ id, label: id }));

function SentencePanel() {
  const [guess, setGuess] = useState<string | null>(null);
  const [ending, setEnding] = useState<Ending>('tired');
  const [asker, setAsker] = useState(IT);
  const [isMasked, setIsMasked] = useState(false);

  const hasGuessed = guess !== null;
  const words = sentence(ending);
  const isVisible = (index: number) => !isMasked || index <= asker;
  const weights = attentionWeights(sentenceScores(asker, ending, isMasked), isVisible);
  const top = Math.max(...weights);
  const topWords = words.filter((_, index) => top - weights[index] < 1e-9);
  const ranked = words.map((word, index) => ({ word, index, weight: weights[index] })).sort((a, b) => b.weight - a.weight).slice(0, 4);

  const answer = (next: string) => {
    setGuess(next);
    setEnding('wide');
  };

  const explain = () => {
    if (!hasGuessed) return 'An animal can be tired, and a street cannot. So “it” takes most from “animal”.';
    if (asker === CROSS) return isMasked ? '“street” comes later, so it is hidden. Its share goes to the words that are left.' : '“cross” looks for who crosses and what is crossed. It finds both.';
    if (asker === LAST) return `Every other word comes before “${ending}”, so the mask hides nothing here. This word can find out what “it” means.`;
    if (isMasked) return 'The ending is hidden, so “it” cannot tell which noun is meant. Try the other ending: nothing changes.';
    return ending === 'wide' ? 'A street can be wide. One new word at the end changes where “it” looks.' : 'An animal can be tired. So “it” takes most from “animal”.';
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 276" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="attention-sentence-title attention-sentence-description">
        <title id="attention-sentence-title">{`Where the word ${words[asker]} looks`}</title>
        <desc id="attention-sentence-description">{`Sentence: ${words.join(' ')}. Largest weights: ${ranked.map((item) => `${item.word} ${percent(item.weight)}`).join(', ')}.${isMasked ? ` Words after ${words[asker]} are hidden.` : ''}`}</desc>
        <text x="80" y="18" fontSize="11" textAnchor="end" className="fill-base-content/70">Looks</text>
        <text x="206" y="18" fontSize="11" className="fill-base-content/70">Is looked at</text>
        {words.map((_, index) => isVisible(index) && <line key={index} x1="88" y1={rowY(asker) - 4} x2="198" y2={rowY(index) - 4} strokeWidth={1 + weights[index] * 13} strokeOpacity={0.25 + weights[index] * 0.7} strokeLinecap="round" className="stroke-primary" />)}
        {words.map((word, index) => <g key={index}>
          <text x="80" y={rowY(index)} fontSize="12" fontWeight={index === asker ? 700 : 400} textAnchor="end" className={index === asker ? 'fill-primary' : 'fill-base-content/60'}>{word}</text>
          <text x="206" y={rowY(index)} fontSize="12" fontWeight={isVisible(index) && weights[index] >= 0.2 ? 700 : 400} className={isVisible(index) ? 'fill-base-content' : 'fill-base-content/50'}>{word}</text>
          <text x="332" y={rowY(index)} fontSize="11" textAnchor="end" className={isVisible(index) ? 'fill-base-content' : 'fill-base-content/50'}>{isVisible(index) ? percent(weights[index]) : 'hidden'}</text>
        </g>)}
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Thicker lines mean larger weights. The weights add up to 100%, apart from rounding.</p>
      {hasGuessed && <>
        <Choices label="How does the sentence end?" options={endings} value={ending} onChange={setEnding} />
        <Choices label="Which word looks?" options={[CROSS, IT, LAST].map((id) => ({ id, label: words[id] }))} value={asker} onChange={setAsker} />
        <Choices label="What can it see?" options={maskChoices} value={isMasked ? 'back' : 'all'} onChange={(next) => setIsMasked(next === 'back')} />
      </>}
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label={`“${words[asker]}” looks most at`} value={topWords.join(' and ')}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: the last word changes from “tired” to “wide”. Where does “it” look most?" options={sentenceGuesses} value={guess} onChange={answer} />}
      {hasGuessed && <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 'street' ? 'Right: at “street”.' : `You chose “${guess}”. With “wide”, it is “street”.`}</strong> The ending also gets some weight, because it is the clue. Now hide the later words and compare both endings.</p>}
      <Facts caption="Largest weights" columns={['Word', 'Weight']} rows={ranked.map((item) => [item.word, percent(item.weight)])} />
      <p className="text-xs leading-5 text-base-content/60">The scores are set by hand to show the idea. They stand for a later layer, where earlier layers have already shared clues between the words they can see. In a real model, one head rarely looks this tidy.</p>
    </div>
  </div>;
}

const NOUN_SCORE = 1;
const orders = [['dog', 'bites', 'man'], ['man', 'bites', 'dog']];
const orderRows = ['dog', 'bites', 'man'];

const orderWeights = (order: string[], signal: number): Record<string, number> => {
  const weights = attentionWeights(order.map((word, position) => (word === 'bites' ? 0 : NOUN_SCORE) + (position === 0 ? signal : 0)));
  return Object.fromEntries(order.map((word, position) => [word, weights[position]]));
};

type OrderGuess = 'same' | 'swap';

const orderGuesses: { id: OrderGuess; label: string }[] = [
  { id: 'same', label: 'Both are the same' },
  { id: 'swap', label: 'The first noun counts more' },
];

function OrderPanel() {
  const [guess, setGuess] = useState<OrderGuess | null>(null);
  const [signal, setSignal] = useState(0);

  const hasGuessed = guess !== null;
  const results = orders.map((order) => orderWeights(order, signal));
  const gap = Math.abs(results[0].dog - results[1].dog);

  const explain = () => {
    if (!hasGuessed) return 'The word “bites” looks for nouns. There is no position signal yet, so it cannot see which noun comes first.';
    if (signal === 0) return 'Same words, same scores, same mix. For “bites”, the two sentences are the same.';
    return `Being first now adds ${signal} to a score. So “bites” can take more from the one who bites.`;
  };

  return <div className="lab-grid lab-grid-wide">
    <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
      <svg viewBox="0 0 340 172" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="attention-order-title attention-order-description">
        <title id="attention-order-title">What bites takes from each word in two sentences</title>
        <desc id="attention-order-description">{hasGuessed ? orders.map((order, index) => `${order.join(' ')}: ${orderRows.map((word) => `${word} ${percent(results[index][word])}`).join(', ')}`).join('. ') : 'Dog bites man, and man bites dog. The weights are hidden until you predict.'}</desc>
        {orders.map((order, side) => {
          const x = 8 + side * 170;
          return <g key={order.join('-')}>
            {order.map((word, position) => <g key={word}>
              <rect x={x + position * 52} y="10" width="48" height="26" rx="6" strokeWidth="1" className={word === 'bites' ? 'fill-secondary/20 stroke-secondary' : 'fill-base-200 stroke-base-content/40'} />
              <text x={x + position * 52 + 24} y="27" fontSize="12" fontWeight="700" textAnchor="middle" className="fill-base-content">{word}</text>
              <text x={x + position * 52 + 24} y="50" fontSize="10" textAnchor="middle" className="fill-base-content/70">{position + 1}</text>
            </g>)}
            <text x={x} y="74" fontSize="11" className="fill-base-content/70">“bites” takes from</text>
            {orderRows.map((word, row) => {
              const y = 84 + row * 27;
              return <g key={word}>
                <text x={x} y={y + 13} fontSize="11" className="fill-base-content">{word}</text>
                <rect x={x + 32} y={y} width="88" height="18" rx="4" className="fill-base-content/10" />
                {hasGuessed && <rect x={x + 32} y={y} width={88 * results[side][word]} height="18" rx="4" className="fill-primary" />}
                <text x={x + 152} y={y + 13} fontSize="11" fontWeight="700" textAnchor="end" className="fill-base-content">{hasGuessed ? percent(results[side][word]) : '?'}</text>
              </g>;
            })}
          </g>;
        })}
      </svg>
      <p className="text-xs leading-5 text-base-content/70">Both charts list the words in the same order, so you can compare them row by row.</p>
      <Slider label="Strength of the position signal" value={signal} max={3} disabled={!hasGuessed} onChange={setSignal} />
    </div>
    <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
      <Result label="Difference between the sentences" value={hasGuessed ? `${Math.round(gap * 100)} points` : '?'}>{explain()}</Result>
      {!hasGuessed && <Choices label="Predict: what does “bites” take from the two nouns?" options={orderGuesses} value={guess} onChange={setGuess} />}
      {hasGuessed && <p className="rounded-2xl bg-base-100 p-4 text-sm leading-5"><strong>{guess === 'same' ? 'Right: both are the same.' : 'Without a position signal, both are the same.'}</strong> A score compares two words. It does not know where they stand. Now make the position signal stronger.</p>}
      <Facts caption="How the scores are made" columns={['Word', 'Noun', 'First', 'Score']} rows={[
        ['First noun', `${NOUN_SCORE}`, `${signal}`, `${NOUN_SCORE + signal}`],
        ['bites', '0', '0', '0'],
        ['Second noun', `${NOUN_SCORE}`, '0', `${NOUN_SCORE}`],
      ]} />
      <p className="text-xs leading-5 text-base-content/60">This signal only marks the first place. Real models give every place its own pattern of numbers, or build the distance between words into the scores.</p>
    </div>
  </div>;
}

type View = 'mix' | 'sentence' | 'order';

const tabs: { id: View; label: string }[] = [
  { id: 'mix', label: 'Match and mix' },
  { id: 'sentence', label: 'Read a sentence' },
  { id: 'order', label: 'Change the order' },
];

export default function AttentionLab() {
  const [view, setView] = useState<View>('mix');

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'mix' && <MixPanel />}
    {view === 'sentence' && <SentencePanel />}
    {view === 'order' && <OrderPanel />}
  </div>;
}
