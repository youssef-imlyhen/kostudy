import { useState } from 'react';

type Values = Record<string, number>;

interface Control {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  start: number;
  format: (value: number) => string;
  // Controls with two named settings are shown as buttons instead of a slider.
  choices?: [string, string];
}

interface Situation {
  id: string;
  label: string;
  story: (values: Values) => string;
  controls: Control[];
  // The control that carries no information about the decision.
  cueKey: string;
  careful: (values: Values) => number;
  shortcut: (values: Values, pull: number) => number;
  measure: string;
  threshold: number;
  thresholdLabel: string;
  axis: [number, number];
  ticks: number[];
  format: (value: number) => string;
  above: string;
  below: string;
  insight: string;
}

const START_PULL = 50;
const WORDING_PULL = 20;
const PATIENTS = 100;
const DOTS_PER_ROW = 20;

const PLOT_LEFT = 24;
const PLOT_RIGHT = 318;
const AXIS_Y = 78;

const dollars = (value: number) => `${value < 0 ? '−' : ''}$${Math.abs(value).toLocaleString('en-US')}`;
const people = (value: number) => `${value} of ${PATIENTS}`;

const situations: Situation[] = [
  {
    id: 'price',
    label: 'Opening price',
    story: () => 'You want a used bike. Recent sales tell you what bikes like it are worth. A shop nearby sells the same bike for $320.',
    controls: [
      { key: 'sales', label: 'Similar bikes sold for', min: 200, max: 440, step: 20, start: 300, format: dollars },
      { key: 'opening', label: 'Seller’s opening price', min: 160, max: 600, step: 20, start: 440, format: dollars },
    ],
    cueKey: 'opening',
    careful: (values) => values.sales,
    shortcut: (values, pull) => values.sales + pull * (values.opening - values.sales),
    measure: 'What the bike seems worth',
    threshold: 320,
    thresholdLabel: 'Shop price $320',
    axis: [100, 640],
    ticks: [100, 280, 460, 640],
    format: dollars,
    above: 'The shop looks like a bargain',
    below: 'The shop looks too expensive',
    insight: 'The recent sales already tell you the value. The opening price only gives your guess a place to start. This is anchoring.',
  },
  {
    id: 'spent',
    label: 'Money already spent',
    story: (values) => `You have already put ${dollars(values.spent)} into an old car. It needs one more repair before you can use it. Without the repair, it is worth nothing to you.`,
    controls: [
      { key: 'repair', label: 'Cost of the next repair', min: 100, max: 900, step: 100, start: 500, format: dollars },
      { key: 'spent', label: 'Already spent', min: 0, max: 800, step: 100, start: 600, format: dollars },
      { key: 'value', label: 'Worth to you once it runs', min: 100, max: 900, step: 100, start: 400, format: dollars },
    ],
    cueKey: 'spent',
    careful: (values) => values.value - values.repair,
    shortcut: (values, pull) => values.value - values.repair + pull * values.spent,
    measure: 'What the repair seems to gain you',
    threshold: 0,
    thresholdLabel: 'Break even',
    axis: [-800, 1600],
    ticks: [-800, 0, 800, 1600],
    format: dollars,
    above: 'Repair the car',
    below: 'Stop here',
    insight: 'That money is gone whether you repair the car or not. Only the next cost and the future value differ between your choices. This is a sunk cost.',
  },
  {
    id: 'wording',
    label: 'Wording',
    story: (values) => `Treatment A: “${values.wording === 1 ? `${PATIENTS - values.recover} of ${PATIENTS} patients do not recover” ` : `${people(values.recover)} patients recover” `}Treatment B: “85 of 100 patients recover.” Everything else is the same.`,
    controls: [
      { key: 'wording', label: 'How Treatment A is described', min: 0, max: 1, step: 1, start: 1, format: (value) => (value === 1 ? 'by who does not recover' : 'by who recovers'), choices: ['Who recovers', 'Who does not'] },
      { key: 'recover', label: 'Patients who recover with A', min: 70, max: 98, step: 1, start: 90, format: people },
    ],
    cueKey: 'wording',
    careful: (values) => values.recover,
    shortcut: (values, pull) => values.recover - pull * WORDING_PULL * values.wording,
    measure: 'How good Treatment A seems',
    threshold: 85,
    thresholdLabel: 'Treatment B: 85',
    axis: [40, 100],
    ticks: [40, 60, 80, 100],
    format: (value) => String(value),
    above: 'Choose Treatment A',
    below: 'Choose Treatment B',
    insight: 'Both sentences describe the same patients, so the picture of dots does not change. Only the feeling does. This is the framing effect.',
  },
];

interface Rule {
  label: string;
  fits: (a: number, b: number, c: number) => boolean;
}

const rules: Rule[] = [
  { label: 'Goes up by 2 each time', fits: (a, b, c) => b - a === 2 && c - b === 2 },
  { label: 'Even numbers, going up', fits: (a, b, c) => [a, b, c].every((value) => value % 2 === 0) && a < b && b < c },
  { label: 'Goes up in equal steps', fits: (a, b, c) => b > a && b - a === c - b },
  { label: 'Each number is bigger than the last', fits: (a, b, c) => a < b && b < c },
  { label: 'Any three numbers', fits: () => true },
];
const FAVORITE_RULE = rules[0];
const HIDDEN_RULE = rules[3];

const tests: [number, number, number][] = [[8, 10, 12], [3, 5, 7], [10, 20, 30], [1, 2, 9], [6, 4, 2], [20, 22, 24]];

const startValues = (situation: Situation): Values => Object.fromEntries(situation.controls.map((control) => [control.key, control.start]));

function CuePanel({ situation }: { situation: Situation }) {
  const [values, setValues] = useState<Values>(() => startValues(situation));
  const [pull, setPull] = useState(START_PULL);
  const [guess, setGuess] = useState<string | null>(null);

  const cue = situation.controls.find((control) => control.key === situation.cueKey) ?? situation.controls[0];
  const isFound = guess === cue.key;
  const careful = Math.round(situation.careful(values));
  const shortcut = Math.round(situation.shortcut(values, pull / 100));
  const bandEnds = [cue.min, cue.max].map((value) => situation.shortcut({ ...values, [cue.key]: value }, pull / 100));

  const [axisMin, axisMax] = situation.axis;
  const toX = (value: number) => PLOT_LEFT + ((value - axisMin) / (axisMax - axisMin)) * (PLOT_RIGHT - PLOT_LEFT);
  const choose = (value: number) => (value === situation.threshold ? 'Too close to call' : value > situation.threshold ? situation.above : situation.below);
  const isSameChoice = choose(careful) === choose(shortcut);
  const bandStart = toX(Math.min(...bandEnds));
  const bandWidth = toX(Math.max(...bandEnds)) - bandStart;

  const setValue = (key: string, value: number) => setValues((current) => ({ ...current, [key]: value }));

  const comparison = careful === shortcut
    ? 'Right now, both answers are the same.'
    : isSameChoice
      ? 'The answers differ, but they lead to the same choice.'
      : 'The answers lead to different choices.';

  const answers = [
    { key: 'careful', title: 'Careful answer', value: careful, tone: 'border-primary' },
    { key: 'shortcut', title: 'Shortcut answer', value: shortcut, tone: 'border-secondary' },
  ];

  return <div className="space-y-5">
    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <p className="min-h-20 text-sm font-semibold leading-6">{situation.story(values)}</p>
        <svg viewBox="0 0 342 156" className="w-full rounded-xl bg-base-100" role="img" aria-labelledby="decision-traps-title decision-traps-description">
          <title id="decision-traps-title">{situation.measure}</title>
          <desc id="decision-traps-description">{`The careful answer is ${situation.format(careful)}. The shortcut answer is ${situation.format(shortcut)}. The choice changes at ${situation.format(situation.threshold)}.`}</desc>
          {isFound && <rect x={bandStart} width={Math.max(bandWidth, 2)} y={AXIS_Y + 8} height="24" rx="6" className="fill-secondary/20" />}
          <line x1={PLOT_LEFT} x2={PLOT_RIGHT} y1={AXIS_Y} y2={AXIS_Y} strokeWidth="1.5" className="stroke-base-content/40" />
          {situation.ticks.map((tick) => <g key={tick}>
            <line x1={toX(tick)} x2={toX(tick)} y1={AXIS_Y - 4} y2={AXIS_Y + 4} strokeWidth="1.5" className="stroke-base-content/40" />
            <text x={toX(tick)} y="150" textAnchor="middle" fontSize="10" className="fill-base-content/60">{situation.format(tick)}</text>
          </g>)}
          <line x1={toX(situation.threshold)} x2={toX(situation.threshold)} y1="20" y2="134" strokeWidth="1.8" strokeDasharray="5 4" className="stroke-base-content" />
          <text x={toX(situation.threshold)} y="13" textAnchor="middle" fontSize="11" fontWeight="700" className="fill-base-content">{situation.thresholdLabel}</text>
          <circle cx={toX(careful)} cy={AXIS_Y - 20} r="7" className="fill-primary" />
          <text x={toX(careful)} y={AXIS_Y - 33} textAnchor="middle" fontSize="12" fontWeight="700" strokeWidth="4" style={{ paintOrder: 'stroke' }} className="fill-primary stroke-base-100">{situation.format(careful)}</text>
          <rect x={toX(shortcut) - 6} y={AXIS_Y + 14} width="12" height="12" transform={`rotate(45 ${toX(shortcut)} ${AXIS_Y + 20})`} className="fill-secondary" />
          <text x={toX(shortcut)} y={AXIS_Y + 46} textAnchor="middle" fontSize="12" fontWeight="700" strokeWidth="4" style={{ paintOrder: 'stroke' }} className="fill-secondary stroke-base-100">{situation.format(shortcut)}</text>
        </svg>
        <p className="text-xs leading-5 text-base-content/60">{situation.measure}. Circle = careful answer. Diamond = shortcut answer. Dashed line = where the choice changes.{isFound ? ` Shaded band = every shortcut answer you can get by changing only “${cue.label}”.` : ''}</p>
        {situation.id === 'wording' && <svg viewBox="0 0 342 88" className="w-full" role="img" aria-label={`${values.recover} filled dots for patients who recover with Treatment A and ${PATIENTS - values.recover} empty dots for patients who do not.`}>
          {Array.from({ length: PATIENTS }, (_, index) => <circle key={index} cx={10.5 + (index % DOTS_PER_ROW) * 16.9} cy={10 + Math.floor(index / DOTS_PER_ROW) * 17} r="5.5" strokeWidth="1.5" className={index < values.recover ? 'fill-primary stroke-primary' : 'fill-base-100 stroke-base-content/60'} />)}
        </svg>}
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div role="status" aria-live="polite">
          <dl className="grid gap-2">
            {answers.map((answer) => <div key={answer.key} className={`rounded-2xl border-l-4 bg-base-100 px-4 py-3 ${answer.tone}`}>
              <dt className="text-xs font-bold uppercase tracking-wider text-base-content/60">{answer.title}</dt>
              <dd className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3"><span className="text-2xl font-black">{situation.format(answer.value)}</span><span className="text-sm font-semibold">{choose(answer.value)}</span></dd>
            </div>)}
          </dl>
          <p className="mt-3 text-sm leading-5">{comparison}</p>
        </div>
        <div>
          <div className="text-sm font-bold">Which control should never move the careful answer?</div>
          <div className="mt-2 grid gap-2" role="group" aria-label="Your guess">
            {situation.controls.map((control) => <button key={control.key} type="button" className={`btn h-auto min-h-11 px-3 py-2 text-xs normal-case ${guess === control.key ? 'btn-primary' : 'btn-outline'}`} aria-pressed={guess === control.key} onClick={() => setGuess(control.key)}>{control.label}</button>)}
          </div>
          <p className="mt-3 min-h-20 text-sm leading-5" role="status" aria-live="polite">{guess === null ? 'Move one control at a time, then choose.' : isFound ? `Yes. ${situation.insight}` : 'Not this one. Move it and watch the circle: this fact changes the careful answer.'}</p>
        </div>
      </div>
    </div>

    <div className="lab-grid lab-grid-medium">
      {situation.controls.map((control) => control.choices
        ? <div key={control.key} className="space-y-2">
          <div className="text-sm">{control.label}</div>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label={control.label}>
            {control.choices.map((choice, index) => <button key={choice} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${values[control.key] === index ? 'btn-accent' : 'btn-outline'}`} aria-pressed={values[control.key] === index} onClick={() => setValue(control.key, index)}>{choice}</button>)}
          </div>
        </div>
        : <label key={control.key} className="block space-y-2"><span className="flex justify-between gap-3 text-sm"><span>{control.label}</span><span className="font-bold">{control.format(values[control.key])}</span></span><input className="range range-accent range-sm" type="range" min={control.min} max={control.max} step={control.step} value={values[control.key]} aria-valuetext={control.format(values[control.key])} onChange={(event) => setValue(control.key, Number(event.target.value))} /></label>)}
      <label className="block space-y-2"><span className="flex justify-between gap-3 text-sm"><span>Strength of the shortcut</span><span className="font-bold">{pull}%</span></span><input className="range range-secondary range-sm" type="range" min="0" max="100" step="10" value={pull} aria-valuetext={`${pull}%`} onChange={(event) => setPull(Number(event.target.value))} /></label>
    </div>
    <p className="text-xs leading-5 text-base-content/60">A teaching model. The careful answer uses only the facts that matter here. The size of the shortcut’s pull is made up, and it varies between people and situations. In real life, check whether a cue carries information before you ignore it.</p>
  </div>;
}

function RulePanel() {
  const [used, setUsed] = useState<number[]>([]);

  const ruledOutBy = (rule: Rule) => used.find((index) => rule.fits(...tests[index]) !== HIDDEN_RULE.fits(...tests[index]));
  const remaining = rules.filter((rule) => ruledOutBy(rule) === undefined);
  const isSolved = remaining.length === 1;

  const describeLast = () => {
    if (used.length === 0) return 'Pick a test. Before you do, ask which rules would say yes and which would say no.';
    const last = used[used.length - 1];
    const numbers = tests[last].join(', ');
    const answer = HIDDEN_RULE.fits(...tests[last]) ? 'fits' : 'does not fit';
    const removed = rules.filter((rule) => ruledOutBy(rule) === last).length;
    const result = removed === 0
      ? 'This ruled out nothing new.'
      : `This ruled out ${removed} ${removed === 1 ? 'rule' : 'rules'}.`;
    const ending = isSolved ? ` Only one rule is left after ${used.length} tests.${used.length > 2 ? ' Can you do it in two?' : ' That is the fewest possible.'}` : '';
    return `${numbers} ${answer} the hidden rule. ${result}${ending}`;
  };

  return <div className="space-y-5">
    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <p className="text-sm font-semibold leading-6">A hidden rule accepts some sets of three numbers. You know that 2, 4, 6 fits. Your first idea is “{FAVORITE_RULE.label.toLowerCase()}”. Test other sets to find the real rule.</p>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Sets of numbers to test">
          {tests.map((test, index) => {
            const isUsed = used.includes(index);
            return <button key={test.join('-')} type="button" className="btn btn-outline h-auto min-h-14 flex-col gap-1 px-2 py-2 normal-case disabled:border-base-300 disabled:bg-base-100 disabled:text-base-content" disabled={isUsed} onClick={() => setUsed([...used, index])}>
              <span className="text-base font-black">{test.join(', ')}</span>
              <span className="text-[11px] font-semibold">{isUsed ? (HIDDEN_RULE.fits(...test) ? 'Fits' : 'Does not fit') : 'Test'}</span>
            </button>;
          })}
        </div>
        <button type="button" className="btn btn-ghost min-h-11 w-full text-xs normal-case" disabled={used.length === 0} onClick={() => setUsed([])}>Start again</button>
      </div>

      <div className="space-y-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">Rules still possible</div>
          <div className="mt-2 text-4xl font-black">{remaining.length} of {rules.length}</div>
          <p className="mt-3 min-h-16 text-sm leading-5">{describeLast()}</p>
        </div>
        <ul className="space-y-2">
          {rules.map((rule) => {
            const test = ruledOutBy(rule);
            return <li key={rule.label} className={`rounded-xl border-2 px-3 py-2 text-sm ${test === undefined ? 'border-primary bg-base-100 font-semibold' : 'border-transparent bg-base-100/50 text-base-content/60'}`}>
              <span className={test === undefined ? '' : 'line-through'}>{rule.label}</span>
              <span className="block text-[11px] font-normal">{test === undefined ? (isSolved ? 'This is the hidden rule' : 'Still possible') : `Ruled out by ${tests[test].join(', ')}`}</span>
            </li>;
          })}
        </ul>
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">This puzzle gives you a short list that is certain to contain the real rule. In real life, nobody hands you the list, so you also have to think of rival explanations yourself.</p>
  </div>;
}

export default function DecisionTrapsLab() {
  const [activeId, setActiveId] = useState(situations[0].id);
  const situation = situations.find((item) => item.id === activeId);
  const tabs = [...situations.map(({ id, label }) => ({ id, label })), { id: 'rule', label: 'Hidden rule' }];

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Situation">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === activeId ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === activeId} onClick={() => setActiveId(tab.id)}>{tab.label}</button>)}
    </div>
    {situation ? <CuePanel key={situation.id} situation={situation} /> : <RulePanel />}
  </div>;
}
