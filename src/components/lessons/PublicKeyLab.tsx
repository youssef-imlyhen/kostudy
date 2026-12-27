import { useState } from 'react';

const RING_SIZE = 33;
const LOCK_POWER = 3;
const HOME_CYCLE = 20;
const UNLOCK_POWERS = [2, 3, 4, 5, 6, 7, 8, 9];
const RING_NUMBERS = Array.from({ length: RING_SIZE }, (_, index) => index);

const CENTER = 170;
const RING_RADIUS = 118;
const LABEL_RADIUS = 146;

interface PublicKey {
  publicNumber: number;
  lockPower: number;
}

const publicKeys: PublicKey[] = [
  { publicNumber: 33, lockPower: 3 },
  { publicNumber: 2021, lockPower: 5 },
  { publicNumber: 1022117, lockPower: 5 },
  { publicNumber: 2146654199, lockPower: 5 },
];

const formatNumber = (value: number) => value.toLocaleString('en-US');

// Every value reached while multiplying by the base again and again, wrapping each time.
const powerSteps = (base: number, power: number) => {
  const steps = [base % RING_SIZE];
  while (steps.length < power) steps.push((steps[steps.length - 1] * base) % RING_SIZE);
  return steps;
};
const raise = (base: number, power: number) => powerSteps(base, power)[power - 1];
const comesBack = (value: number, unlockPower: number) => raise(raise(value, LOCK_POWER), unlockPower) === value;

const pointAt = (value: number, radius: number) => {
  const angle = (value / RING_SIZE) * 2 * Math.PI - Math.PI / 2;
  return { x: CENTER + radius * Math.cos(angle), y: CENTER + radius * Math.sin(angle) };
};

// The bend depends on direction, so a trip out and the trip back do not overlap.
const curveBetween = (from: number, to: number) => {
  const start = pointAt(from, RING_RADIUS);
  const end = pointAt(to, RING_RADIUS);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const gap = Math.min(0.3, 15 / Math.hypot(dx, dy));
  const controlX = (start.x + end.x) / 2 - dy * 0.14;
  const controlY = (start.y + end.y) / 2 + dx * 0.14;
  return `M ${start.x + dx * gap} ${start.y + dy * gap} Q ${controlX} ${controlY} ${end.x - dx * gap} ${end.y - dy * gap}`;
};

function RingPanel() {
  const [message, setMessage] = useState(5);
  const [unlockPower, setUnlockPower] = useState(LOCK_POWER);

  const locked = raise(message, LOCK_POWER);
  const unlockSteps = powerSteps(locked, unlockPower);
  const result = unlockSteps[unlockSteps.length - 1];
  const returning = RING_NUMBERS.filter((value) => comesBack(value, unlockPower));
  const isKeyFound = returning.length === RING_SIZE;
  const cube = message ** LOCK_POWER;
  const wraps = Math.floor(cube / RING_SIZE);
  const lockedPoint = pointAt(locked, RING_RADIUS);
  const messagePoint = pointAt(message, RING_RADIUS);
  const resultPoint = pointAt(result, RING_RADIUS);

  const verdict = isKeyFound
    ? `Every number comes home. ${LOCK_POWER} × ${unlockPower} = ${LOCK_POWER * unlockPower}, which is one more than ${HOME_CYCLE}. The next step of the lesson shows where ${HOME_CYCLE} comes from.`
    : result === message
      ? `${message} came back, but most numbers do not. A real key must work for all of them.`
      : `${message} came back as ${result}, so this is not the private key.`;

  return <div className="space-y-5">
    <div className="lab-grid lab-grid-wide">
      <div className="space-y-3 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <svg viewBox="0 0 340 340" className="mx-auto w-full max-w-md rounded-xl bg-base-100" role="img" aria-labelledby="public-key-title public-key-description">
          <title id="public-key-title">A ring of {RING_SIZE} numbers</title>
          <desc id="public-key-description">{`The message ${message} is locked as ${locked}. Unlocking with power ${unlockPower} gives ${result}. With this power, ${returning.length} of ${RING_SIZE} numbers come back.`}</desc>
          <defs>
            <marker id="public-key-lock-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" className="fill-primary" /></marker>
            <marker id="public-key-unlock-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" className="fill-secondary" /></marker>
          </defs>
          <circle cx={CENTER} cy={CENTER} r={RING_RADIUS} fill="none" strokeWidth="1" className="stroke-base-content/20" />
          {locked !== message && <path d={curveBetween(message, locked)} fill="none" strokeWidth="2.5" markerEnd="url(#public-key-lock-arrow)" className="stroke-primary" />}
          {result !== locked && <path d={curveBetween(locked, result)} fill="none" strokeWidth="2.5" strokeDasharray="6 4" markerEnd="url(#public-key-unlock-arrow)" className="stroke-secondary" />}
          {RING_NUMBERS.map((value) => {
            const dot = pointAt(value, RING_RADIUS);
            const label = pointAt(value, LABEL_RADIUS);
            const isActive = value === message || value === locked || value === result;
            return <g key={value}>
              <circle cx={dot.x} cy={dot.y} r="5" strokeWidth="1.5" className={returning.includes(value) ? 'fill-success stroke-success' : 'fill-base-100 stroke-base-content/50'} />
              <text x={label.x} y={label.y + 4} textAnchor="middle" fontSize={isActive ? 14 : 10} fontWeight={isActive ? 800 : 400} className={isActive ? 'fill-base-content' : 'fill-base-content/60'}>{value}</text>
            </g>;
          })}
          <circle cx={messagePoint.x} cy={messagePoint.y} r="9" fill="none" strokeWidth="2.5" className="stroke-primary" />
          <rect x={lockedPoint.x - 8} y={lockedPoint.y - 8} width="16" height="16" fill="none" strokeWidth="2.5" transform={`rotate(45 ${lockedPoint.x} ${lockedPoint.y})`} className="stroke-secondary" />
          {result !== message && <circle cx={resultPoint.x} cy={resultPoint.y} r="9" fill="none" strokeWidth="2.5" strokeDasharray="4 3" className="stroke-secondary" />}
        </svg>
        <p className="text-xs leading-5 text-base-content/60">Circle = your message. Diamond = the locked number. Solid arrow = locking. Dashed arrow = unlocking. Filled dots = numbers that come back with the unlocking power you chose.</p>
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <ol className="space-y-3 text-sm leading-6">
          <li className="rounded-2xl border-l-4 border-primary bg-base-100 px-4 py-3">
            <span className="block text-xs font-bold uppercase tracking-wider text-base-content/60">Lock with the public key</span>
            <span className="block">{message} × {message} × {message} = {formatNumber(cube)}</span>
            <span className="block">{wraps === 0 ? `That is below ${RING_SIZE}, so it stays ` : `Take away ${wraps} × ${RING_SIZE}. That leaves `}<strong>{locked}</strong>.</span>
          </li>
          <li className="rounded-2xl border-l-4 border-secondary bg-base-100 px-4 py-3">
            <span className="block text-xs font-bold uppercase tracking-wider text-base-content/60">Unlock with power {unlockPower}</span>
            <span className="block">Keep multiplying by {locked} and wrapping:</span>
            <span className="block">{unlockSteps.slice(0, -1).join(' → ')} → <strong>{result}</strong></span>
          </li>
        </ol>
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">Numbers that come back</div>
          <div className="mt-1 text-4xl font-black">{returning.length} of {RING_SIZE}</div>
          <p className="mt-2 min-h-20 text-sm leading-5">{verdict}</p>
        </div>
      </div>
    </div>

    <div className="lab-grid lab-grid-medium">
      <label className="block space-y-2"><span className="flex justify-between gap-3 text-sm"><span>Your secret message</span><span className="font-bold">{message}</span></span><input className="range range-primary range-sm" type="range" min="2" max="31" step="1" value={message} aria-valuetext={`Message ${message}`} onChange={(event) => setMessage(Number(event.target.value))} /></label>
      <div className="space-y-2">
        <div className="text-sm">Unlocking power to try</div>
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Unlocking power to try">
          {UNLOCK_POWERS.map((power) => <button key={power} type="button" className={`btn min-h-11 px-2 ${power === unlockPower ? 'btn-secondary' : 'btn-outline'}`} aria-pressed={power === unlockPower} onClick={() => setUnlockPower(power)}>{power}</button>)}
        </div>
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">The public key is the pair 33 and 3. On a ring this small, locking leaves some numbers where they were, such as 10. Real keys are far too large for that to matter.</p>
  </div>;
}

// Test 2 first, then only odd numbers.
const divisorAt = (test: number) => (test === 1 ? 2 : 2 * test - 1);

const testsToSplit = (publicNumber: number) => {
  let test = 1;
  while (publicNumber % divisorAt(test) !== 0) test += 1;
  return test;
};

const findUnlockPower = (lockPower: number, cycle: number) => {
  let laps = 1;
  while ((laps * cycle + 1) % lockPower !== 0) laps += 1;
  return { laps, unlockPower: (laps * cycle + 1) / lockPower };
};

function BreakPanel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [testsDone, setTestsDone] = useState<number[]>(() => publicKeys.map(() => 0));

  const { publicNumber, lockPower } = publicKeys[activeIndex];
  const tests = testsDone[activeIndex];
  const divisor = divisorAt(Math.max(tests, 1));
  const isSplit = tests > 0 && publicNumber % divisor === 0;
  const otherPrime = publicNumber / divisor;
  const cycle = (divisor - 1) * (otherPrime - 1);
  const solution = isSplit ? findUnlockPower(lockPower, cycle) : null;

  const finished = publicKeys
    .map((key, index) => ({ publicNumber: key.publicNumber, tests: testsDone[index] }))
    .filter((key) => key.tests > 0 && key.publicNumber % divisorAt(key.tests) === 0);
  const mostTests = Math.max(1, ...finished.map((key) => key.tests));

  const setTests = (value: number) => setTestsDone((current) => current.map((item, index) => (index === activeIndex ? value : item)));

  const report = tests === 0
    ? 'Nobody has told you the two primes. Test numbers until one divides evenly.'
    : isSplit
      ? `${formatNumber(publicNumber)} = ${formatNumber(divisor)} × ${formatNumber(otherPrime)}. The lock is broken.`
      : `${formatNumber(publicNumber)} ÷ ${formatNumber(divisor)} leaves ${formatNumber(publicNumber % divisor)}, so ${formatNumber(divisor)} is not one of the primes.`;

  return <div className="space-y-5">
    <div className="space-y-2">
      <div className="text-sm">Public number to attack</div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Public number to attack">
        {publicKeys.map((key, index) => <button key={key.publicNumber} type="button" className={`btn min-h-11 px-2 text-xs ${index === activeIndex ? 'btn-accent' : 'btn-outline'}`} aria-pressed={index === activeIndex} onClick={() => setActiveIndex(index)}>{formatNumber(key.publicNumber)}</button>)}
      </div>
    </div>

    <div className="lab-grid lab-grid-wide">
      <div className="space-y-4 rounded-3xl bg-base-200/70 p-4 sm:p-5">
        <div className="text-center" role="status" aria-live="polite">
          <div className="text-xs font-bold uppercase tracking-wider text-primary">Numbers tested</div>
          <div className="mt-1 text-4xl font-black">{formatNumber(tests)}</div>
          <p className="mt-2 min-h-16 text-sm leading-5">{report}</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <button type="button" className="btn btn-outline h-auto min-h-11 px-3 py-2 text-xs normal-case" disabled={isSplit} onClick={() => setTests(tests + 1)}>Test {formatNumber(divisorAt(tests + 1))}</button>
          <button type="button" className="btn btn-primary h-auto min-h-11 px-3 py-2 text-xs normal-case" disabled={isSplit} onClick={() => setTests(testsToSplit(publicNumber))}>Test until it splits</button>
        </div>
        <button type="button" className="btn btn-ghost min-h-11 w-full text-xs normal-case" disabled={tests === 0} onClick={() => setTests(0)}>Start this key again</button>
      </div>

      <div className="space-y-4 rounded-3xl border border-primary/20 bg-primary/5 p-5">
        <div>
          <div className="text-sm font-bold">From primes to private key</div>
          {solution
            ? <ol className="mt-2 space-y-2 text-sm leading-6">
              <li className="rounded-xl bg-base-100 px-3 py-2">({formatNumber(divisor)} − 1) × ({formatNumber(otherPrime)} − 1) = <strong>{formatNumber(cycle)}</strong></li>
              <li className="rounded-xl bg-base-100 px-3 py-2">{lockPower} × {formatNumber(solution.unlockPower)} = {solution.laps} × {formatNumber(cycle)} + 1</li>
              <li className="rounded-xl bg-base-100 px-3 py-2">The private unlocking power is <strong>{formatNumber(solution.unlockPower)}</strong>.</li>
            </ol>
            : <p className="mt-2 text-sm leading-6">The locking power is {lockPower}. You need both primes before you can work out the unlocking power.</p>}
        </div>
        <div>
          <div className="text-sm font-bold">Work needed to split each key</div>
          {finished.length === 0
            ? <p className="mt-2 text-sm leading-6">Keys you break will appear here.</p>
            : <ul className="mt-2 space-y-3">
              {finished.map((key) => <li key={key.publicNumber} className="space-y-1">
                <span className="flex flex-wrap justify-between gap-x-3 text-xs"><span>{formatNumber(key.publicNumber)}</span><span className="font-bold">{formatNumber(key.tests)} tests</span></span>
                <span className="block h-3 overflow-hidden rounded-full bg-base-300" aria-hidden="true"><span className="block h-full rounded-full bg-primary" style={{ width: `${Math.max(0.5, (key.tests / mostTests) * 100)}%` }} /></span>
              </li>)}
            </ul>}
          <p className="mt-3 text-xs leading-5 text-base-content/60">Making any of these public numbers took one multiplication.</p>
        </div>
      </div>
    </div>
    <p className="text-xs leading-5 text-base-content/60">This lab tests 2 and then every odd number. Attackers have better methods, but no publicly known method for ordinary computers is fast enough for the key sizes recommended today.</p>
  </div>;
}

export default function PublicKeyLab() {
  const [view, setView] = useState<'ring' | 'break'>('ring');
  const tabs = [{ id: 'ring', label: 'Find the private key' }, { id: 'break', label: 'Break the lock' }] as const;

  return <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Experiment">
      {tabs.map((tab) => <button key={tab.id} type="button" className={`btn h-auto min-h-11 px-2 py-2 text-xs normal-case ${tab.id === view ? 'btn-primary' : 'btn-outline'}`} aria-pressed={tab.id === view} onClick={() => setView(tab.id)}>{tab.label}</button>)}
    </div>
    {view === 'ring' ? <RingPanel /> : <BreakPanel />}
  </div>;
}
