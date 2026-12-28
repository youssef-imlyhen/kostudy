export interface CurriculumPath {
  id: string;
  title: string;
  description: string;
  lessonIds: string[];
  outcome: string;
}

export const curriculumPaths: CurriculumPath[] = [
  {
    id: 'change-through-time',
    title: 'How systems change through time',
    description: 'Move from one object in motion to chemical balance, population change, the spread and loss of genes, the limits on turning heat into work, and a planet-scale energy system.',
    lessonIds: [
      'a-throw-is-two-motions',
      'equilibrium-never-stands-still',
      'selection-changes-populations',
      'evolutionary-dynamics-and-natural-selection',
      'thermodynamics-heat-work-and-efficiency-limits',
      'climate-starts-with-an-energy-budget',
    ],
    outcome: 'Recognize state, rate, feedback, balance, chance, limits, and change across very different scientific systems.',
  },
  {
    id: 'signals-decisions-patterns',
    title: 'Signals, decisions, and hidden structure',
    description: 'Start with evidence, then study market coordination, explicit algorithms, and rhythmic ratios.',
    lessonIds: [
      'evidence-changes-belief',
      'price-is-a-coordination-signal',
      'supply-demand-and-market-equilibria',
      'sorting-makes-procedure-visible',
      'rhythm-is-division-through-time',
    ],
    outcome: 'Separate observations from interpretation and uncover the procedure or structure underneath an outcome.',
  },
  {
    id: 'growth-feedback-limits',
    title: 'Growth, feedback, and limits',
    description: 'Move from pure exponential structure to money over time, the inflation that changes what money can buy, coupled ecology, supply chains that turn small changes into large waves, epidemics that run out of people to infect, and planetary constraints.',
    lessonIds: ['exponential-growth-is-repeated-multiplication', 'compound-interest-is-time-multiplying', 'inflation-real-vs-nominal-value-and-purchasing-power', 'predators-and-prey-create-cycles', 'supply-chains-and-the-bullwhip-effect', 'epidemic-dynamics-sir-models-and-herd-immunity', 'climate-starts-with-an-energy-budget'],
    outcome: 'Recognize multiplicative growth, delayed feedback, reactions that amplify each other, purchasing-power changes, immunity thresholds, and limits that stop simple curves continuing forever.',
  },
  {
    id: 'rules-motion-evidence',
    title: 'Rules, motion, and evidence',
    description: 'Connect formal logic to algorithms, projectile decomposition, orbital motion, and evidence-based updating.',
    lessonIds: ['truth-tables-expose-rule-structure', 'sorting-makes-procedure-visible', 'a-throw-is-two-motions', 'orbits-are-falling-sideways', 'evidence-changes-belief'],
    outcome: 'Separate rule structure from factual evidence and see how explicit update rules generate complex outcomes.',
  },
  {
    id: 'scale-time-thresholds',
    title: 'Scale, time, and decision thresholds',
    description: 'Advance from repeated multiplication to logarithmic scale, time-sensitive compounding, present value, options that limit a loss, mixes of investments whose swings cancel, Bayesian updating, and consequence-aware decisions.',
    lessonIds: [
      'exponential-growth-is-repeated-multiplication',
      'logarithms-run-growth-backward',
      'compound-interest-is-time-multiplying',
      'time-changes-who-did-the-work',
      'compound-interest-discounting-and-present-value',
      'options-payoffs-and-hedging-intuition',
      'portfolio-diversification-variance-and-correlation',
      'evidence-changes-belief',
      'probability-and-bayesian-intuition',
      'probability-is-not-a-decision',
    ],
    outcome: 'Reason backward through multiplicative scale, distinguish a projection path from its endpoint, compare money across dates, find the worst result of a hedged position, explain which risks a mix removes, and separate probability estimates from action thresholds.',
  },
  {
    id: 'boundaries-counterexamples-stability',
    title: 'Boundaries, counterexamples, and stability',
    description: 'Study what changes at a boundary: bound versus escape and the energy that decides it, damped versus amplified feedback, valid versus invalid inference, manageable versus rapidly growing work, when saving answers removes repeated work, when a hash table gets too crowded, when data outgrows a cache, when an index helps or hurts, and when rounding stops being harmless.',
    lessonIds: [
      'orbits-are-falling-sideways',
      'orbital-mechanics-kepler-laws-and-gravity-wells',
      'escape-is-a-boundary-not-no-gravity',
      'predators-and-prey-create-cycles',
      'feedback-strength-changes-stability',
      'truth-tables-expose-rule-structure',
      'counterexamples-break-invalid-forms',
      'sorting-makes-procedure-visible',
      'efficiency-is-how-work-scales',
      'algorithms-and-big-o-visualized',
      'dynamic-programming-memoization-vs-tabulation',
      'hash-tables-collisions-and-load-factor',
      'memory-hierarchy-cpu-caches-locality-and-latency',
      'database-indexing-and-b-tree-search',
      'floating-point-numbers-and-precision-pitfalls',
      'cryptography-and-public-key-math',
    ],
    outcome: 'Identify qualitative boundaries, construct decisive counterexamples, recognize repeated work that can be saved, judge when a table must grow, spot data that no longer fits into a cache, predict where limited precision fails, and compare how systems change as parameters or input size grow.',
  },

  {
    id: 'perception-evidence-action',
    title: 'From perception to action',
    description: 'Move from the three signals behind every color to contextual appearance, noisy detection, probabilistic updating, cause versus coincidence, common decision traps, and consequence-aware action thresholds.',
    lessonIds: ['color-spaces-rgb-vs-hsl-and-human-cone-vision', 'color-is-relational', 'signals-hide-inside-noise', 'evidence-changes-belief', 'causal-inference-and-confounding-variables', 'cognitive-biases-and-decision-traps', 'probability-is-not-a-decision'],
    outcome: 'Separate physical stimulus, cone signals, noisy evidence, updated belief, causal effect, irrelevant cues, response criterion, and action threshold.',
  },

  {
    id: 'uncertainty-information-networks',
    title: 'Uncertainty, information, and networks',
    description: 'Move from probability and surprise to the entropy limit, codes that come close to it, extra bits that repair errors, noisy evidence, network paths, systematic route search, waiting lines and their bottlenecks, senders that share a crowded link, agreement between unreliable servers, belief updating, estimates from repeated simulation, random moves that settle into steady shares, the behavior of sample averages, and tests that tell a real improvement from luck.',
    lessonIds: ['information-is-reduction-in-uncertainty', 'information-theory-and-shannon-entropy', 'compression-huffman-coding-and-prefix-trees', 'error-correcting-codes-parity-bits-and-hamming-distance', 'signals-hide-inside-noise', 'structure-shapes-how-things-spread', 'graph-search-bfs-dfs-and-shortest-paths', 'queueing-theory-littles-law-and-bottlenecks', 'tcp-congestion-control-and-packet-flow', 'distributed-systems-and-consensus-intuition', 'evidence-changes-belief', 'probability-and-bayesian-intuition', 'monte-carlo-simulation-and-random-walks', 'markov-chains-and-steady-state-distributions', 'central-limit-theorem-and-sampling-distributions', 'ab-testing-statistical-power-and-p-hacking-traps'],
    outcome: 'Separate source uncertainty, compression limits, code design, error correction, evidence overlap, network opportunity, route search, waiting time, congestion feedback, group agreement, posterior belief, simulation error, long-run balance, sampling variation, and test power as different layers of an information process.',
  },
  {
    id: 'structure-invariants-and-release',
    title: 'Structure, invariants, and release',
    description: 'Compare geometric invariants, the directions a matrix preserves, the quantity that light keeps when it bends, circuit constraints, dividers and filters that share a voltage, the volume and energy that a flow of water keeps, network topology, and slow stress loading that ends in abrupt slip.',
    lessonIds: ['transformations-reveal-what-stays-the-same', 'linear-algebra-eigenvalues-and-geometric-transformations', 'optics-refraction-snell-law-and-lenses', 'circuits-are-constraints-on-flow', 'circuits-ohm-law-voltage-dividers-and-rc-filters', 'fluid-dynamics-continuity-and-bernoulli-principle', 'structure-shapes-how-things-spread', 'earthquakes-are-sudden-release-after-slow-loading'],
    outcome: 'Identify what a structure preserves, what it constrains, and how local connections or thresholds shape system-level behavior.',
  },
  {
    id: 'local-rules-large-patterns',
    title: 'How local rules become large patterns',
    description: 'Connect reusable word parts, formal rules, best responses, repeated interaction, auction rules, voting rules, cohort aging, multiplicative growth, the local slope of a curve, networks that learn from error, the downhill steps that train them, and words that take meaning from each other.',
    lessonIds: ['words-are-built-from-reusable-parts', 'truth-tables-expose-rule-structure', 'game-theory-and-nash-equilibrium-in-daily-decisions', 'cooperation-depends-on-the-game-being-repeated', 'mechanism-design-and-auction-theory', 'voting-systems-and-arrow-impossibility-theorem', 'population-momentum-lives-in-age-structure', 'exponential-growth-is-repeated-multiplication', 'calculus-derivatives-as-local-linearization', 'neural-networks-and-backpropagation-intuition', 'gradient-descent-momentum-and-local-minima', 'attention-mechanism-and-transformers-intuition'],
    outcome: 'Recognize how composition, update rules, incentives, rule design, combined preferences, memory, age structure, repeated multiplication, local slopes, error correction, step-by-step descent, and weighted mixing generate large-scale outcomes.',
  },
  {
    id: 'sound-societies-and-human-wellness',
    title: 'Sound, societies, and human wellness',
    description: 'Connect harmonic physics, building waves from sines, and polyrhythms to how social norms lock in and how energy and recovery shape durable habits.',
    lessonIds: [
      'sound-harmonics-to-modern-song',
      'fourier-intuition-building-waves-from-sine-harmonics',
      'how-societies-lock-in-rules',
      'energy-recovery-and-human-wellness',
    ],
    outcome: 'Trace how sine waves build waveforms and waveforms become songs, how repeated incentives lock in institutions, and how energy budgets and spacing sustain human wellness.',
  },
];
