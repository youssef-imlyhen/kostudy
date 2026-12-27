import { Lesson } from '../types/lesson';

export const societiesAndWellnessLessons: Lesson[] = [
  {
    id: 'sound-harmonics-to-modern-song',
    title: 'From One Vibration to a Modern Song',
    subtitle: 'Pitch, tone colour and groove as patterns in time',
    description:
      'Build a song from the ground up: one repeating vibration, the overtones stacked above it, and the rhythmic grid that organises events around it.',
    coreQuestion: 'How can a few simple ratios produce the pitch, colour and groove of a modern song?',
    firstPrinciple:
      'Music organises repetition in time. Fast repetition is heard as pitch, slower repetition is felt as rhythm, and whole-number ratios shape how the parts line up.',
    durationMinutes: 10,
    difficulty: 'intermediate',
    emoji: '🎵',
    field: 'Music',
    learningObjectives: [
      'Calculate the harmonic series above a given fundamental frequency',
      'Explain why two instruments playing the same note can sound different',
      'Map a 3:2 polyrhythm onto a shared grid',
      'Connect rhythmic subdivision and harmonic ratios to song arrangement',
    ],
    concepts: [
      {
        id: 'fundamental-frequency',
        label: 'Fundamental frequency',
        description:
          'The base repetition rate of a periodic sound, measured in hertz. It usually sets the pitch we hear.',
      },
      {
        id: 'harmonic-overtones',
        label: 'Harmonic overtones',
        description:
          'Components at whole-number multiples of the fundamental. Their relative strengths help shape timbre.',
      },
      {
        id: 'rhythmic-subdivision',
        label: 'Rhythmic subdivision',
        description: 'The division of a steady beat into equal smaller slots where notes can be placed.',
      },
      {
        id: 'polyrhythm',
        label: 'Polyrhythm',
        description: 'Two or more different even pulse streams that share the same span of time, such as 3 against 2.',
      },
    ],
    blocks: [
      {
        id: 'music-explain-stack',
        type: 'explain',
        eyebrow: 'First principle',
        title: 'One note is usually a stack of frequencies',
        body:
          'Pluck a string tuned to 110 Hz. It vibrates as a whole 110 times per second, but it also vibrates in halves, thirds and quarters at the same time. Those motions add components near 220, 330 and 440 Hz. You tend to hear one note at 110 Hz, while the mix of upper components colours its sound.',
        bullets: [
          'Harmonic number n has a frequency of n times the fundamental',
          'Doubling a frequency raises the pitch by one octave',
          'A 3:2 frequency ratio is a pure perfect fifth',
          'Changing the strengths of the harmonics changes tone colour, even when the pitch stays the same',
          'Real strings are slightly stiff, so their overtones sit a little above exact multiples',
        ],
      },
      {
        id: 'music-interactive-wave',
        type: 'interactive',
        eyebrow: 'Build the tone',
        title: 'Stack harmonics and watch the wave change',
        body:
          'A pure sine wave contains a single frequency. Add harmonics above it and the shape of each cycle becomes more complex. As long as the added parts are whole-number multiples, the combined wave still repeats at the rate of the fundamental.',
        visual: 'sound-wave',
        challenge:
          'Predict first: if you add a second and third harmonic to a fundamental, will the overall repeat time change? Then explore the wave and separate what changes (shape) from what stays fixed (period).',
      },
      {
        id: 'music-checkpoint-series',
        type: 'checkpoint',
        eyebrow: 'Checkpoint',
        title: 'Find the third harmonic',
        prompt: 'A singer holds a note with a fundamental of 220 Hz. What is the frequency of its third harmonic?',
        options: ['223 Hz', '440 Hz', '660 Hz', '880 Hz'],
        correctAnswer: '660 Hz',
        explanation:
          'The nth harmonic is n times the fundamental, so 3 × 220 = 660 Hz. The fundamental counts as the first harmonic, and 440 Hz is the second.',
        conceptIds: ['fundamental-frequency', 'harmonic-overtones'],
      },
      {
        id: 'music-interactive-polyrhythm',
        type: 'interactive',
        eyebrow: 'Slow the ratio down',
        title: 'Turn 3:2 into a groove',
        body:
          'Play three even hits in the same time as two. Count a grid of six slots: the three-stream lands on slots 1, 3 and 5, while the two-stream lands on slots 1 and 4. They meet at the start, pull apart, then meet again. Speed both streams up by the same large factor and the 3:2 pattern stops sounding like rhythm and becomes the pitch interval of a perfect fifth.',
        visual: 'polyrhythm',
        challenge:
          'Tap the two-stream with one hand and the three-stream with the other. Say "together, wait, three, two, three, wait" across the six slots.',
      },
      {
        id: 'music-checkpoint-grid',
        type: 'checkpoint',
        eyebrow: 'Checkpoint',
        title: 'Find the shared grid',
        prompt:
          'A producer wants 4 even hits against 3 even hits in one bar. What is the smallest equal grid that can place every hit exactly?',
        options: ['7 slots', '12 slots', '16 slots', '24 slots'],
        correctAnswer: '12 slots',
        explanation:
          'The smallest shared grid is the least common multiple of 4 and 3, which is 12. One stream hits every 3 slots and the other every 4. A 24-slot grid also works but is not the smallest.',
        conceptIds: ['rhythmic-subdivision', 'polyrhythm'],
      },
      {
        id: 'music-compare-layers',
        type: 'compare',
        eyebrow: 'Songcraft',
        title: 'Two ways to make a chorus feel bigger',
        prompt: 'The melody and chords stay the same. Which lever would you pull, and what would the listener notice?',
        left: {
          label: 'Fill the spectrum',
          body:
            'Double the melody an octave up, or add distortion to the bass. Both add energy higher in the spectrum, so the sound seems brighter and fuller. Added bass harmonics also help the bass line come through on small speakers that cannot reproduce its fundamental well.',
        },
        right: {
          label: 'Fill the time grid',
          body:
            'At 120 BPM, a beat lasts 500 ms. Moving the hi-hat from eighth notes (every 250 ms) to sixteenth notes (every 125 ms) doubles the event density. The tempo is unchanged, yet the chorus feels more urgent.',
        },
      },
      {
        id: 'music-takeaways',
        type: 'takeaways',
        title: 'Carry these into your next listen',
        items: [
          'The fundamental usually sets the pitch, and the balance of overtones strongly shapes tone colour',
          'Simple ratios make waves or pulses realign often',
          'Subdivision supplies the grid, and accents and gaps on that grid create groove',
          'Equal temperament slightly adjusts most pure ratios so songs can move between keys',
          'Arrangers manage two kinds of space: frequency and time',
        ],
      },
    ],
    tutorBrief:
      'Coach the learner to connect fast periodicity (pitch and harmonics) with slow periodicity (beat and polyrhythm). Ask them to calculate before explaining. Make clear that consonance also depends on timbre, context and culture, so simple ratios are not a complete theory of musical taste.',
  },
  {
    id: 'how-societies-lock-in-rules',
    title: 'Why Old Rules Outlive New Laws',
    subtitle: 'Incentives, repeated encounters and the networks that hold norms in place',
    description:
      'Discover why a behaviour can persist after the formal rule changes, and what it takes for a group to move to a new one.',
    coreQuestion: 'If a law changes overnight, why might everyday behaviour stay the same for years?',
    firstPrinciple:
      'A norm persists when each person does best, or feels safest, by following it given what they expect the people around them to do.',
    durationMinutes: 11,
    difficulty: 'intermediate',
    emoji: '🏛️',
    field: 'Societies',
    learningObjectives: [
      'Separate formal rules from the expectations that sustain behaviour',
      'Explain how repeated interaction can support cooperation',
      'Predict how network structure affects the spread of a new norm',
      'Design a change strategy that shifts incentives and expectations together',
    ],
    concepts: [
      {
        id: 'self-enforcing-norm',
        label: 'Self-enforcing norm',
        description:
          'A pattern that people keep following because deviating is costly while others are expected to keep following it.',
      },
      {
        id: 'shadow-of-the-future',
        label: 'Shadow of the future',
        description:
          'The weight that likely future encounters place on present choices, through reward, retaliation and reputation.',
      },
      {
        id: 'social-reinforcement',
        label: 'Social reinforcement',
        description:
          'The need, for some risky or contested behaviours, to see several contacts adopt before joining them.',
      },
      {
        id: 'institutional-lock-in',
        label: 'Institutional lock-in',
        description:
          'Persistence that arises because habits, investments, expectations and connected rules make switching alone costly.',
      },
    ],
    blocks: [
      {
        id: 'society-explain-equilibrium',
        type: 'explain',
        eyebrow: 'First principle',
        title: 'A rule on paper and a rule in practice',
        body:
          'Imagine an office where everyone answers email at midnight. A new policy says nobody has to. If each worker still expects colleagues to reply, and fears looking less committed, replying remains the safer choice. The written rule changed, but the expectations and payoffs did not.',
        bullets: [
          'Ask what a person gains or loses by being the only one to change',
          'Ask who can observe the choice and remember it',
          'Ask what each person believes others will do next',
          'Persistence does not show that a norm is fair or good for the group',
        ],
      },
      {
        id: 'society-interactive-game',
        type: 'interactive',
        eyebrow: 'Run the encounters',
        title: 'Give cooperation a future',
        body:
          "In a one-off Prisoner's Dilemma, defecting pays more whatever the other player does. Repeat the game with no known final round and the calculation can change: cheating today may cost you cooperation tomorrow. Strategies such as tit-for-tat begin by cooperating and then copy the partner's previous move.",
        visual: 'repeated-game',
        challenge:
          'Predict what happens to cooperation when another round is very likely, compared with very unlikely. Then test strategies and look for how they respond to a single defection.',
      },
      {
        id: 'society-checkpoint-future',
        type: 'checkpoint',
        eyebrow: 'Checkpoint',
        title: 'What lengthens the shadow?',
        prompt:
          'Two market traders are tempted to short-change each other. Which change most directly strengthens the incentive to deal honestly?',
        options: [
          'They learn that today is their final trade',
          'They expect to trade again often and can tell when they were cheated',
          'Their identities are hidden after every trade',
          'A sign asks traders to be kind, with no other change',
        ],
        correctAnswer: 'They expect to trade again often and can tell when they were cheated',
        explanation:
          'Likely future trades give something to lose, and detection lets the other trader respond. These conditions make honesty easier to sustain, though they do not guarantee it.',
        conceptIds: ['shadow-of-the-future', 'self-enforcing-norm'],
      },
      {
        id: 'society-interactive-network',
        type: 'interactive',
        eyebrow: 'Follow the spread',
        title: 'One contact may not be enough',
        body:
          'News can travel through a single weak tie. A costly or socially risky behaviour may need support from several contacts. Long shortcuts across a network spread information quickly, while tight clusters can give the repeated reinforcement that helps a new behaviour take hold. Clusters can also protect the old norm from outside influence.',
        visual: 'network-diffusion',
        challenge:
          'Try starting adoption with people scattered far apart, then with neighbours in one cluster. Where adoption rules require several adopting contacts, which start travels further?',
      },
      {
        id: 'society-checkpoint-network',
        type: 'checkpoint',
        eyebrow: 'Checkpoint',
        title: 'Seed a risky change',
        prompt:
          'Each worker will stop sending late-night email only after seeing at least two close colleagues stop. You can ask four people to start. Which plan is the most promising?',
        options: [
          'Pick four people in unrelated teams who share no colleagues',
          'Pick four people who have already left the organisation',
          'Pick four closely connected people whose teammates work with several of them',
          'Send one anonymous message and ask nobody to change visibly',
        ],
        correctAnswer: 'Pick four closely connected people whose teammates work with several of them',
        explanation:
          'With a two-contact threshold, teammates must be exposed to more than one adopter. Clustered starters create that overlap. Scattered starters reach many people once but may reinforce almost nobody.',
        conceptIds: ['social-reinforcement', 'institutional-lock-in'],
      },
      {
        id: 'society-compare-switch',
        type: 'compare',
        eyebrow: 'Compare',
        title: 'When does a legal change move behaviour?',
        prompt: 'What makes it easier or harder for one person to follow the new rule on day one?',
        left: {
          label: 'A coordinated switch',
          body:
            'In 1967 Sweden moved road traffic from the left to the right. The change had a fixed time, heavy publicity, new signs and visible compliance. Once drivers expected others to keep right, keeping right was clearly the safer choice.',
        },
        right: {
          label: 'A quiet change on paper',
          body:
            'Suppose a village law gives daughters and sons equal inheritance, but relatives still expect land to pass to sons and may shun anyone who objects. Few people know who else would support a claim. Old behaviour can continue until protection, information and local support change the risk of acting.',
        },
      },
      {
        id: 'society-takeaways',
        type: 'takeaways',
        title: 'A field guide to sticky rules',
        items: [
          'Look at the expectations and payoffs behind the written law',
          'Repeated, observable interaction can sustain helpful norms and harmful ones',
          'Information spreads differently from behaviour that needs social reinforcement',
          'Durable change often aligns formal rules, visible examples, protection for early movers and local support',
          'Formal laws still matter because they can shift incentives and signal what others may do',
        ],
      },
    ],
    tutorBrief:
      'Help the learner analyse a norm by asking who interacts, what they observe, what deviation costs and whose behaviour they need to see change. Distinguish explanation from endorsement. Note that repeated games and diffusion models are simplifications, and that power, identity and history also shape institutions.',
    sources: [
      {
        id: 'source-centola-2010',
        title: 'The Spread of Behavior in an Online Social Network Experiment',
        url: 'https://doi.org/10.1126/science.1185231',
        type: 'article',
        creator: 'Damon Centola',
        note: 'Experiment on how clustered networks affected adoption of a health behaviour.',
      },
    ],
  },
  {
    id: 'energy-recovery-and-human-wellness',
    title: 'Budget, Recover, Repeat',
    subtitle: 'A few high-leverage ideas for everyday human wellness',
    description:
      'Use three connected models (energy budgets, sleep debt and spaced repetition) to design routines that hold up in real life.',
    coreQuestion: 'Which few principles give you the most useful handle on energy, recovery and lasting habits?',
    firstPrinciple:
      'The body and brain adapt over time. Demands need resources and recovery, and lasting learning and habits come from repeated practice.',
    durationMinutes: 9,
    difficulty: 'foundation',
    emoji: '🌿',
    field: 'Human Wellness',
    learningObjectives: [
      'Describe energy balance without reducing wellness to body weight',
      'Explain how repeated short sleep can accumulate into impairment',
      'Use spaced retrieval to remember a routine',
      'Design a small habit tied to a stable cue',
    ],
    concepts: [
      {
        id: 'energy-budget',
        label: 'Energy budget',
        description:
          'Change in stored body energy equals energy taken in minus energy spent, and expenditure can adapt over time.',
      },
      {
        id: 'recovery-debt',
        label: 'Recovery debt',
        description:
          'A working model for the impairment that builds when sleep or rest repeatedly falls short of need.',
      },
      {
        id: 'spaced-retrieval',
        label: 'Spaced retrieval',
        description: 'Recalling information at separated times, which usually improves long-term memory over cramming.',
      },
      {
        id: 'habit-consolidation',
        label: 'Habit consolidation',
        description: 'The gradual strengthening of a link between a stable cue and an action through repetition.',
      },
    ],
    blocks: [
      {
        id: 'wellness-explain-core',
        type: 'explain',
        eyebrow: 'The 20/80 view',
        title: 'Three levers that explain a lot',
        body:
          'Here 20/80 is a learning shortcut: start with a few broadly useful ideas before fine details. It is not a measured law that 20% of actions give 80% of health. The three levers are to fuel and move your body, protect recovery, and make helpful actions easy to repeat.',
        bullets: [
          'Food supplies energy and also nutrients, so calories are only part of the picture',
          'Regular movement supports health whether or not body weight changes',
          'Most adults need at least 7 hours of sleep per night on a regular basis',
          'Illness, disability, pregnancy, stress, money and schedules change what is realistic',
          'Persistent exhaustion or sleep problems are a good reason to see a health professional',
        ],
      },
      {
        id: 'wellness-interactive-energy',
        type: 'interactive',
        eyebrow: 'Model the budget',
        title: 'Follow what goes in and what goes out',
        body:
          'Energy is used to keep you alive at rest, to digest food and to move. Over time, intake above expenditure adds to stored energy and intake below it draws stores down. The body can adjust hunger, movement and expenditure, so a simple calculation cannot precisely forecast one person. Day-to-day weight also shifts with water.',
        visual: 'energy-balance',
        challenge:
          'Change one input or output and predict the direction of the balance before looking. Then name one thing the simple model leaves out, such as sleep quality or nutrient needs.',
      },
      {
        id: 'wellness-checkpoint-recovery',
        type: 'checkpoint',
        eyebrow: 'Checkpoint',
        title: 'Spot accumulating debt',
        prompt:
          'An adult has slept 6 hours a night for two weeks and says, "I have adapted, so I must be fine." What is the best response?',
        options: [
          'Feeling used to it proves performance has fully recovered',
          'Attention can keep declining even when the person underestimates how impaired they are',
          'Eating more food will replace the missing sleep',
          'Only a completely sleepless night can affect attention',
        ],
        correctAnswer: 'Attention can keep declining even when the person underestimates how impaired they are',
        explanation:
          'In a controlled study, restricting adults to 6 hours for two weeks produced accumulating attention deficits, while their sleepiness ratings rose much less. Food supplies energy but does not replace sleep.',
        conceptIds: ['recovery-debt'],
      },
      {
        id: 'wellness-interactive-memory',
        type: 'interactive',
        eyebrow: 'Make it stick',
        title: 'Return just as the plan starts to fade',
        body:
          'Recall often drops after first learning something. Retrieving it again after a gap tends to slow later forgetting. Use this to remember your plan: "After I brush my teeth at night, I put my phone to charge outside the bedroom." Remembering the plan is one step. Building the habit also requires doing the action after that cue, again and again. The curve models memory, not habit strength.',
        visual: 'memory-curve',
        challenge:
          'Compare reviews bunched together with reviews spread apart. Then write one cue-and-action plan and recall it without looking later today and again in a few days.',
      },
      {
        id: 'wellness-checkpoint-habit',
        type: 'checkpoint',
        eyebrow: 'Checkpoint',
        title: 'Choose the stronger habit plan',
        prompt: 'Which plan is most likely to help a beginner build a lasting walking habit?',
        options: [
          'Walk for two hours whenever motivation is unusually high',
          'Read about walking once and rely on remembering it',
          'Restart from zero after any missed day',
          'Walk for five minutes after lunch each workday, and resume at the next chance after a miss',
        ],
        correctAnswer: 'Walk for five minutes after lunch each workday, and resume at the next chance after a miss',
        explanation:
          'A small action with a stable cue is easier to repeat. One missed opportunity need not undo progress. Habit formation time varies widely between people and behaviours, so there is no universal 21-day finish line.',
        conceptIds: ['habit-consolidation', 'spaced-retrieval'],
      },
      {
        id: 'wellness-reflection-design',
        type: 'reflection',
        eyebrow: 'Make it yours',
        title: 'Design your smallest useful experiment',
        prompt:
          'Pick one lever: fuel, movement or recovery. What tiny action will you try this week, what cue will start it, and what will make it easier on a difficult day?',
        placeholder: 'After [cue], I will [small action]. On a hard day, I will...',
      },
      {
        id: 'wellness-takeaways',
        type: 'takeaways',
        title: 'Your wellness starting kit',
        items: [
          'Energy balance describes a direction over time, not your worth or your whole health',
          'Short sleep can build up, and you may not notice all of its effects',
          'Space your recall to remember a plan, and repeat the action to build the habit',
          'Start small, use a stable cue and resume after misses',
          'Adapt the plan to your body and circumstances, and seek qualified care when needed',
        ],
      },
    ],
    tutorBrief:
      'Help the learner design one small, safe experiment. Keep the focus on function and routines, not appearance or restrictive dieting. Present 20/80 and recovery debt as simplified models. Do not diagnose, and suggest professional support for persistent fatigue, sleep problems, disordered eating or medical concerns.',
    sources: [
      {
        id: 'source-van-dongen-2003',
        title: 'The Cumulative Cost of Additional Wakefulness',
        url: 'https://doi.org/10.1093/sleep/26.2.117',
        type: 'article',
        creator: 'Hans P. A. Van Dongen and colleagues',
        note: 'Controlled study of chronic sleep restriction and neurobehavioural performance.',
      },
      {
        id: 'source-lally-2010',
        title: 'How are habits formed: Modelling habit formation in the real world',
        url: 'https://doi.org/10.1002/ejsp.674',
        type: 'article',
        creator: 'Phillippa Lally and colleagues',
        note: 'Study showing wide variation in the time taken for behaviours to become more automatic.',
      },
    ],
  },
];
