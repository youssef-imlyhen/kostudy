import { useState } from 'react';

type ScenarioId = 'equal' | 'halves' | 'favorite' | 'five';

interface Scenario {
  id: ScenarioId;
  label: string;
  story: string;
  places: string[];
  // Chances in percent. Each list adds up to 100.
  chances: number[];
}

interface Split {
  group: number[];
  yes: number[];
}

const EPSILON = 1e-9;

const scenarios: Scenario[] = [
  { id: 'equal', label: 'All equal', story: 'Your keys could be in any of four places, all equally likely.', places: ['Desk', 'Coat', 'Bag', 'Car'], chances: [25, 25, 25, 25] },
  { id: 'halves', label: 'Usually the desk', story: 'You leave your keys on the desk half the time.', places: ['Desk', 'Coat', 'Bag', 'Car'], chances: [50, 25, 12.5, 12.5] },
  { id: 'favorite', label: 'Almost always', story: 'Your keys are nearly always on the desk.', places: ['Desk', 'Coat', 'Bag', 'Car'], chances: [90, 5, 3, 2] },
  { id: 'five', label: 'Five places', story: 'Five places, and none of them is a clear favorite.', places: ['Desk', 'Coat', 'Bag', 'Car', 'Fridge'], chances: [30, 25, 20, 15, 10] },
];

const surprise = (probability: number) => (probability > 0 ? -Math.log2(probability) : 0);
const splitBits = (share: number) => share * surprise(share) + (1 - share) * surprise(1 - share);
const groupKey = (group: number[]) => group.join('-');
const formatPercent = (value: number) => `${Number(value.toFixed(1))}%`;

const chanceOf = (chances: number[], group: number[]) => group.reduce((sum, index) => sum + chances[index], 0) / 100;
const entropyOf = (chances: number[]) => chances.reduce((sum, chance) => sum + (chance / 100) * surprise(chance / 100), 0);
// A place costs one question each time its group is split, so group chances add up to the average.
const averageQuestions = (chances: number[], splits: Split[]) => splits.reduce((sum, split) => sum + chanceOf(chances, split.group), 0);

const findOpenGroup = (group: number[], splits: Split[]): number[] | undefined => {
  if (group.length < 2) return undefined;
  const split = splits.find((item) => groupKey(item.group) === groupKey(group));
  if (!split) return group;
  return findOpenGroup(split.yes, splits) ?? findOpenGroup(group.filter((index) => !split.yes.includes(index)), splits);
};

// Huffman's method: keep joining the two least likely groups.
const findBestPlan = (chances: number[]): Split[] => {
  let nodes = chances.map((_, index) => ({ group: [index], splits: [] as Split[] }));
  while (nodes.length > 1) {
    const [small, large, ...rest] = [...nodes].sort((a, b) => chanceOf(chances, a.group) - chanceOf(chances, b.group));
    const group = [...small.group, ...large.group].sort((a, b) => a - b);
    nodes = [...rest, { group, splits: [{ group, yes: large.group }, ...large.splits, ...small.splits] }];
  }
  return nodes[0].splits;
};

export default function QuestionPlanLab() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('equal');
  const [splits, setSplits] = useState<Split[]>([]);
  const [yes, setYes] = useState<number[]>([]);

  const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0];
  const { places, chances } = scenario;
  const everyPlace = places.map((_, index) => index);
  const openGroup = findOpenGroup(everyPlace, splits);
  const entropy = entropyOf(chances);
  const average = averageQuestions(chances, splits);
  const best = averageQuestions(chances, findBestPlan(chances));

  const nameGroup = (group: number[]) => group.map((index) => places[index]).join(' or ');
  const yesShare = openGroup ? chanceOf(chances, yes) / chanceOf(chances, openGroup) : 0;
  const canAsk = Boolean(openGroup) && yes.length > 0 && yes.length < (openGroup?.length ?? 0);

  const reset = (nextSplits: Split[] = []) => {
    setSplits(nextSplits);
    setYes([]);
  };

  const chooseScenario = (id: ScenarioId) => {
    setScenarioId(id);
    reset();
  };

  const togglePlace = (index: number) => setYes((current) => (current.includes(index)
    ? current.filter((item) => item !== index)
    : [...current, index].sort((a, b) => a - b)));

  const ask = () => {
    if (!openGroup || !canAsk) return;
    reset([...splits, { group: openGroup, yes }]);
  };

  const describePlan = () => {
    if (openGroup) {
      return splits.length === 0
        ? 'Predict first: how many questions will you need on average?'
        : `Not finished: ${nameGroup(openGroup)} still need to be told apart.`;
    }
    if (average - best > EPSILON) return `This plan always finds the keys, but another plan averages ${best.toFixed(2)}. Try giving the likely places fewer questions.`;
    if (average - entropy < EPSILON) return 'No plan does better. It matches the entropy because every question was a fair split.';
    return 'No plan does better when you ask about one search at a time. It stays above the entropy because some questions were not fair splits.';
  };

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Situation">
      {scenarios.map((item) => <button key={item.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${item.id === scenarioId ? 'btn-primary' : 'btn-outline'}`} aria-pressed={item.id === scenarioId} onClick={() => chooseScenario(item.id)}>{item.label}</button>)}
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <p className="text-sm font-bold leading-6">{scenario.story}</p>
        {openGroup
          ? <>
            <p className="text-xs leading-5 text-base-content/60">{splits.length === 0 ? 'Tap the places your first question asks about.' : `If the keys are in ${nameGroup(openGroup)}, what do you ask next? Tap the places.`}</p>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Places in your question">
              {openGroup.map((index) => {
                const selected = yes.includes(index);
                return <button key={index} type="button" className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${selected ? 'border-primary bg-primary/10' : 'border-transparent bg-base-100'}`} aria-pressed={selected} onClick={() => togglePlace(index)}>
                  <span className="text-sm font-bold">{places[index]}</span>
                  <span className="text-xs text-base-content/60">{formatPercent(chances[index])}</span>
                </button>;
              })}
            </div>
            <div>
              <div className="flex justify-between gap-3 text-xs font-bold"><span className="text-primary">Yes {formatPercent(yesShare * 100)}</span><span className="text-secondary">No {formatPercent((1 - yesShare) * 100)}</span></div>
              <div className="mt-1 flex h-4 overflow-hidden rounded-full bg-secondary/70" aria-hidden="true"><div className="bg-primary transition-all" style={{ width: `${yesShare * 100}%` }} /></div>
              <p className="mt-2 text-sm">{canAsk ? <>The answer gives <strong>{splitBits(yesShare).toFixed(2)} bits</strong> on average.</> : 'Put at least one place on each side.'}</p>
            </div>
            <button type="button" className="btn btn-primary min-h-11 w-full normal-case" disabled={!canAsk} onClick={ask}>{canAsk ? `Ask: ${nameGroup(yes)}?` : 'Ask this question'}</button>
          </>
          : <p className="rounded-2xl bg-base-100 p-4 text-sm leading-6">Your plan is complete. Wherever the keys are, your questions lead to one place.</p>}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn btn-outline min-h-11 px-2 text-xs normal-case" disabled={splits.length === 0} onClick={() => reset(splits.slice(0, -1))}>Undo question</button>
          <button type="button" className="btn btn-outline min-h-11 px-2 text-xs normal-case" disabled={splits.length === 0} onClick={() => reset()}>Start over</button>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">{openGroup ? 'Average questions so far' : 'Average questions'}</div>
          <div className="mt-2 text-4xl font-black">{average.toFixed(2)}</div>
          <div className="mt-2 text-sm">Entropy: <strong>{entropy.toFixed(2)} bits</strong></div>
          <p className="mt-3 min-h-16 text-sm leading-5">{describePlan()}</p>
        </div>
        <button type="button" className="btn btn-outline min-h-11 normal-case" onClick={() => reset(findBestPlan(chances))}>Show a best plan</button>
      </div>
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <table className="w-full text-sm">
          <caption className="mb-2 text-left font-bold">Surprise and questions for each place</caption>
          <thead className="text-xs text-base-content/60"><tr><th scope="col" className="py-1 text-left font-semibold">Place</th><th scope="col" className="py-1 text-right font-semibold">Chance</th><th scope="col" className="py-1 text-right font-semibold">Surprise</th><th scope="col" className="py-1 text-right font-semibold">Questions</th></tr></thead>
          <tbody>
            {everyPlace.map((index) => <tr key={index} className="border-t border-base-300">
              <th scope="row" className="py-2 text-left font-semibold">{places[index]}</th>
              <td className="py-2 text-right tabular-nums">{formatPercent(chances[index])}</td>
              <td className="py-2 text-right tabular-nums">{surprise(chances[index] / 100).toFixed(2)}</td>
              <td className="py-2 text-right font-bold tabular-nums">{splits.filter((split) => split.group.includes(index)).length}</td>
            </tr>)}
          </tbody>
        </table>
      </div>

      <div className="rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="text-sm font-bold">Your questions</div>
        {splits.length === 0
          ? <p className="mt-1 text-xs leading-5 text-base-content/60">Nothing asked yet. Each question will appear here with its split.</p>
          : <ol className="mt-2 space-y-2 text-xs">{splits.map((split) => {
            const groupChance = chanceOf(chances, split.group);
            const share = chanceOf(chances, split.yes) / groupChance;
            return <li key={groupKey(split.group)} className="rounded-xl bg-base-100 px-3 py-2 leading-5">
              <span className="block text-sm font-bold">{nameGroup(split.yes)}?</span>
              Yes {formatPercent(share * 100)} · {splitBits(share).toFixed(2)} bits · needed in {formatPercent(groupChance * 100)} of searches
            </li>;
          })}</ol>}
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">The model assumes that the chances are correct, that every answer is true, and that each search is separate from the last. Entropy describes the average over many searches, so a single search can take fewer or more questions.</p>
  </div>;
}
