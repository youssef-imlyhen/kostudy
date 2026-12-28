import { Question } from '../types/question';

export const crossDomainQuestions: Question[] = [
  {
    "id": "physics_pm_1",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "At the highest point in the no-drag model, which velocity component is zero?",
    "options": [
      "Horizontal",
      "Vertical",
      "Both",
      "Neither"
    ],
    "correctAnswer": "Vertical",
    "explanation": "The object stops rising for an instant but keeps moving horizontally.",
    "difficulty": "easy"
  },
  {
    "id": "physics_pm_2",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "At fixed speed and gravity on level ground, which launch angle gives maximum range?",
    "options": [
      "15°",
      "30°",
      "45°",
      "75°"
    ],
    "correctAnswer": "45°",
    "explanation": "Range is proportional to sin(2θ), maximized at 45° under the assumptions.",
    "difficulty": "medium"
  },
  {
    "id": "physics_pm_3",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "Projectiles launch at the same speed at 30° and 60°. What is true?",
    "options": [
      "Equal range, different heights",
      "Equal height, different range",
      "60° has double range",
      "Equal air time"
    ],
    "correctAnswer": "Equal range, different heights",
    "explanation": "Complementary angles share range but not vertical component.",
    "difficulty": "hard"
  },
  {
    "id": "chem_eq_1",
    "type": "multiple-choice",
    "category": "Chemistry",
    "question": "What is equal at dynamic equilibrium?",
    "options": [
      "Reactant and product amounts",
      "Forward and reverse rates",
      "All molecular speeds",
      "Rate constants"
    ],
    "correctAnswer": "Forward and reverse rates",
    "explanation": "Equal opposing rates create zero net change.",
    "difficulty": "easy"
  },
  {
    "id": "chem_eq_2",
    "type": "multiple-choice",
    "category": "Chemistry",
    "question": "Why can equilibrium contain much more B than A?",
    "options": [
      "Equilibrium favors products",
      "Equal rates do not require equal concentrations",
      "Reverse reaction stopped",
      "Mass is not conserved"
    ],
    "correctAnswer": "Equal rates do not require equal concentrations",
    "explanation": "Different rates can balance at unequal amounts.",
    "difficulty": "medium"
  },
  {
    "id": "chem_eq_3",
    "type": "multiple-choice",
    "category": "Chemistry",
    "question": "Increasing only A → B in the toy system produces which equilibrium change?",
    "options": [
      "More A",
      "Less A",
      "Exactly 50/50",
      "Only the start matters"
    ],
    "correctAnswer": "Less A",
    "explanation": "A is converted away more strongly.",
    "difficulty": "hard"
  },
  {
    "id": "bio_sel_1",
    "type": "multiple-choice",
    "category": "Biology",
    "question": "Which level evolves by natural selection?",
    "options": [
      "An individual during life",
      "A population across generations",
      "One organ while used",
      "The environment"
    ],
    "correctAnswer": "A population across generations",
    "explanation": "Inherited frequencies change in populations.",
    "difficulty": "easy"
  },
  {
    "id": "bio_sel_2",
    "type": "multiple-choice",
    "category": "Biology",
    "question": "What must exist before selection can change a trait distribution?",
    "options": [
      "Heritable variation",
      "A conscious goal",
      "Identical reproductive success",
      "A stable environment"
    ],
    "correctAnswer": "Heritable variation",
    "explanation": "Selection filters existing inherited differences.",
    "difficulty": "medium"
  },
  {
    "id": "bio_sel_3",
    "type": "multiple-choice",
    "category": "Biology",
    "question": "A trait grows common because carriers leave more offspring. What mechanism is this?",
    "options": [
      "Differential reproduction",
      "Use and disuse",
      "Individual intention",
      "No inheritance"
    ],
    "correctAnswer": "Differential reproduction",
    "explanation": "Relative reproductive success shifts frequencies.",
    "difficulty": "hard"
  },
  {
    "id": "stats_bayes_1",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "What supplies the prior probability in a test example?",
    "options": [
      "Positive predictive value",
      "Prevalence in a relevant population",
      "Number of choices",
      "Sensitivity alone"
    ],
    "correctAnswer": "Prevalence in a relevant population",
    "explanation": "Prevalence is the baseline chance.",
    "difficulty": "easy"
  },
  {
    "id": "stats_bayes_2",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "Why can a rare condition yield more false positives than true positives?",
    "options": [
      "The unaffected group is much larger",
      "Sensitivity is negative",
      "Prevalence stops mattering",
      "Every positive is random"
    ],
    "correctAnswer": "The unaffected group is much larger",
    "explanation": "A small error rate applied to a huge group can dominate.",
    "difficulty": "medium"
  },
  {
    "id": "stats_bayes_3",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "The same test gives a higher posterior in a high-risk population. What changed?",
    "options": [
      "The prior",
      "Sensitivity definition",
      "The result",
      "The meaning of positive"
    ],
    "correctAnswer": "The prior",
    "explanation": "The same evidence is combined with a higher starting probability.",
    "difficulty": "hard"
  },
  {
    "id": "econ_sd_1",
    "type": "multiple-choice",
    "category": "Economics",
    "question": "A price below equilibrium creates…",
    "options": [
      "A shortage",
      "A surplus",
      "Zero demand",
      "Automatic equality"
    ],
    "correctAnswer": "A shortage",
    "explanation": "Planned demand exceeds planned supply.",
    "difficulty": "easy"
  },
  {
    "id": "econ_sd_2",
    "type": "multiple-choice",
    "category": "Economics",
    "question": "Which is movement along a demand curve?",
    "options": [
      "The good’s own price changes",
      "Income changes",
      "A substitute changes price",
      "Population grows"
    ],
    "correctAnswer": "The good’s own price changes",
    "explanation": "Own-price change moves along the same relationship.",
    "difficulty": "medium"
  },
  {
    "id": "econ_sd_3",
    "type": "multiple-choice",
    "category": "Economics",
    "question": "Holding demand fixed, a supply disruption moves equilibrium toward…",
    "options": [
      "Higher price, lower quantity",
      "Lower price, higher quantity",
      "Higher price, higher quantity",
      "No change"
    ],
    "correctAnswer": "Higher price, lower quantity",
    "explanation": "A leftward supply shift intersects demand there.",
    "difficulty": "hard"
  },
  {
    "id": "cs_sort_1",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "What is an algorithm?",
    "options": [
      "An explicit procedure transforming input to output",
      "Only the final answer",
      "Any fast animation",
      "A programming language"
    ],
    "correctAnswer": "An explicit procedure transforming input to output",
    "explanation": "Algorithms specify steps and stopping conditions.",
    "difficulty": "easy"
  },
  {
    "id": "cs_sort_2",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "What invariant does insertion sort maintain?",
    "options": [
      "The processed prefix is sorted",
      "The last item is smallest",
      "No comparisons occur",
      "Every value is final immediately"
    ],
    "correctAnswer": "The processed prefix is sorted",
    "explanation": "Each insertion extends the sorted prefix.",
    "difficulty": "medium"
  },
  {
    "id": "cs_sort_3",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "Why can simple sorts require work proportional to n²?",
    "options": [
      "Nested comparison sequences grow with input",
      "They store n² values",
      "Computers have n² processors",
      "They make one comparison"
    ],
    "correctAnswer": "Nested comparison sequences grow with input",
    "explanation": "Repeated scans compound as input grows.",
    "difficulty": "hard"
  },
  {
    "id": "music_poly_1",
    "type": "multiple-choice",
    "category": "Music",
    "question": "What does 3:2 polyrhythm mean?",
    "options": [
      "Three equal pulses share a cycle with two equal pulses",
      "Tempo is 32 BPM",
      "One rhythm is irregular",
      "Three instruments play twice"
    ],
    "correctAnswer": "Three equal pulses share a cycle with two equal pulses",
    "explanation": "The ratio describes two divisions of one duration.",
    "difficulty": "easy"
  },
  {
    "id": "music_poly_2",
    "type": "multiple-choice",
    "category": "Music",
    "question": "What is the smallest shared grid for 4:3?",
    "options": [
      "7",
      "8",
      "12",
      "16"
    ],
    "correctAnswer": "12",
    "explanation": "The least common multiple is 12.",
    "difficulty": "medium"
  },
  {
    "id": "music_poly_3",
    "type": "multiple-choice",
    "category": "Music",
    "question": "If 3:2 is played faster but the ratio stays, what changes?",
    "options": [
      "Cycle duration in seconds",
      "The ratio",
      "The LCM",
      "Pulse count per cycle"
    ],
    "correctAnswer": "Cycle duration in seconds",
    "explanation": "Tempo changes speed, not structure.",
    "difficulty": "hard"
  },
  {
    "id": "earth_energy_1",
    "type": "multiple-choice",
    "category": "Earth Science",
    "question": "What does higher albedo do, all else equal?",
    "options": [
      "Reflects more sunlight",
      "Absorbs more sunlight",
      "Stops infrared emission",
      "Raises solar input"
    ],
    "correctAnswer": "Reflects more sunlight",
    "explanation": "Higher albedo leaves less to absorb.",
    "difficulty": "easy"
  },
  {
    "id": "earth_energy_2",
    "type": "multiple-choice",
    "category": "Earth Science",
    "question": "If absorbed energy exceeds outgoing energy, the tendency is…",
    "options": [
      "Warming",
      "Cooling",
      "No change",
      "Instant freezing"
    ],
    "correctAnswer": "Warming",
    "explanation": "Net energy accumulates.",
    "difficulty": "medium"
  },
  {
    "id": "earth_energy_3",
    "type": "multiple-choice",
    "category": "Earth Science",
    "question": "Why are albedo and greenhouse behavior different controls?",
    "options": [
      "One changes incoming reflection; the other outgoing infrared escape",
      "Both only change solar input",
      "Albedo acts only at night",
      "Greenhouse gases create sunlight"
    ],
    "correctAnswer": "One changes incoming reflection; the other outgoing infrared escape",
    "explanation": "They act on different energy-flow stages.",
    "difficulty": "hard"
  },
  {
    "id": "music_harmonics_1",
    "type": "multiple-choice",
    "category": "Music",
    "question": "An ideal guitar string vibrates at a fundamental of 110 Hz. You pluck it while lightly touching the point exactly one-third of the way along its length, forcing that point to stay still. What is the lowest frequency that can keep ringing?",
    "options": [
      "110 Hz",
      "165 Hz",
      "220 Hz",
      "330 Hz"
    ],
    "correctAnswer": "330 Hz",
    "explanation": "Only vibration modes with a stationary point (node) at one-third of the length survive. Mode n has nodes at multiples of 1/n of the length, so n must be a multiple of 3. The lowest surviving mode is n = 3, which rings at 3 \u00d7 110 = 330 Hz.",
    "difficulty": "medium"
  },
  {
    "id": "music_harmonics_2",
    "type": "multiple-choice",
    "category": "Music",
    "question": "A speaker plays three pure tones together: 400 Hz, 600 Hz, and 800 Hz. Listeners typically hear them fuse into one note whose pitch matches the repetition rate of the combined wave. What is that repetition rate?",
    "options": [
      "100 Hz",
      "200 Hz",
      "400 Hz",
      "600 Hz"
    ],
    "correctAnswer": "200 Hz",
    "explanation": "The combined wave repeats when all three tones complete a whole number of cycles at once. That rate is the greatest common divisor of 400, 600, and 800, which is 200 Hz. The tones are harmonics 2, 3, and 4 of a 200 Hz fundamental that is not physically present, an effect called the missing fundamental.",
    "difficulty": "medium"
  },
  {
    "id": "music_harmonics_3",
    "type": "multiple-choice",
    "category": "Music",
    "question": "One hand taps 3 evenly spaced beats per cycle while the other taps 4 evenly spaced beats in the same cycle. Both hands start together. How many distinct moments in each cycle contain at least one tap?",
    "options": [
      "5",
      "6",
      "7",
      "12"
    ],
    "correctAnswer": "6",
    "explanation": "The taps fall at 0, 1/3, 2/3 and at 0, 1/4, 1/2, 3/4 of the cycle. Because 3 and 4 share no common factor, the hands coincide only at the start. That gives 3 + 4 \u2212 1 = 6 distinct moments.",
    "difficulty": "easy"
  },
  {
    "id": "music_harmonics_4",
    "type": "multiple-choice",
    "category": "Music",
    "question": "A drummer plays 3 evenly spaced notes per beat at 80 beats per minute. Without changing the speed of the notes, she begins feeling them in groups of 4 per beat. What is the new tempo?",
    "options": [
      "60 beats per minute",
      "100 beats per minute",
      "107 beats per minute",
      "120 beats per minute"
    ],
    "correctAnswer": "60 beats per minute",
    "explanation": "The note rate stays fixed at 3 \u00d7 80 = 240 notes per minute. With 4 notes in each beat, the beat rate is 240 \u00f7 4 = 60 beats per minute. The notes are unchanged, but each beat now holds more of them, so the beat slows down.",
    "difficulty": "medium"
  },
  {
    "id": "soc_rules_1",
    "type": "multiple-choice",
    "category": "Societies",
    "question": "In a country where everyone drives on the right, drivers would keep doing so even if police stopped enforcing the rule. What best explains this?",
    "options": [
      "Driving on the right is inherently safer than driving on the left",
      "Drivers do not realize that enforcement has stopped",
      "Given that others drive on the right, switching sides alone makes a driver worse off",
      "Drivers value obeying the law more than their own safety"
    ],
    "correctAnswer": "Given that others drive on the right, switching sides alone makes a driver worse off",
    "explanation": "A norm is self-enforcing when following it is each person's best response to everyone else following it. Driving on the left would work equally well if everyone did it, but a lone switcher risks a collision. The expected behavior of others does the enforcing.",
    "difficulty": "easy"
  },
  {
    "id": "soc_rules_2",
    "type": "multiple-choice",
    "category": "Societies",
    "question": "Two traders meet repeatedly. Mutual cooperation pays each 3 per round. Cheating a cooperator pays 5 once, but afterward both cheat forever and earn 1 per round. After each round, the relationship continues with probability p. Payoffs are otherwise undiscounted. What is the smallest p at which cooperating is at least as good as cheating?",
    "options": [
      "1/4",
      "1/3",
      "1/2",
      "2/3"
    ],
    "correctAnswer": "1/2",
    "explanation": "Cooperating forever is worth 3/(1 \u2212 p). Cheating now is worth 5 + p/(1 \u2212 p). Setting 3/(1 \u2212 p) \u2265 5 + p/(1 \u2212 p) and multiplying by (1 \u2212 p) gives 3 \u2265 5 \u2212 4p, so p \u2265 1/2. Cooperation holds only when the future is likely enough to outweigh the immediate gain of 2.",
    "difficulty": "hard"
  },
  {
    "id": "soc_rules_3",
    "type": "multiple-choice",
    "category": "Societies",
    "question": "Twelve people sit in a circle, and each is influenced by the two nearest people on each side. A person adopts a new practice once at least 2 of these 4 neighbors have adopted it, and adopters never quit. Which set of initial adopters will spread the practice to everyone?",
    "options": [
      "Any one person",
      "Two people sitting next to each other",
      "Two people sitting directly opposite each other",
      "No set of two or fewer people"
    ],
    "correctAnswer": "Two people sitting next to each other",
    "explanation": "Two adjacent adopters are both neighbors of the person beside them, so that person reaches the threshold and adopts. The process then repeats around the circle. A single adopter, or two on opposite sides, gives every other person at most one adopting neighbor, so nothing spreads. When adoption needs reinforcement, clustered adopters can beat scattered ones.",
    "difficulty": "medium"
  },
  {
    "id": "soc_rules_4",
    "type": "multiple-choice",
    "category": "Societies",
    "question": "Ten firms all use standard A. A firm using A earns 2 plus the number of other firms using A. A firm using B earns 5 plus the number of other firms using B. What is the smallest group that could switch to B together and leave every switcher strictly better off, even if no one else follows?",
    "options": [
      "2 firms",
      "4 firms",
      "6 firms",
      "8 firms"
    ],
    "correctAnswer": "8 firms",
    "explanation": "Each firm currently earns 2 + 9 = 11. If k firms switch together, each switcher earns 5 + (k \u2212 1) = k + 4. This exceeds 11 only when k > 7, so at least 8 firms must move together. If all ten switched, each would earn 14, yet a lone switcher would earn just 5. That gap is what locks in the inferior standard.",
    "difficulty": "hard"
  },
  {
    "id": "wellness_energy_1",
    "type": "multiple-choice",
    "category": "Human Wellness",
    "question": "Someone eats 2,500 kcal and expends 2,200 kcal per day. They add a workout that burns 400 kcal but unconsciously move less afterward, cutting other expenditure by 150 kcal. If intake stays the same, what is their new daily energy balance?",
    "options": [
      "A deficit of 250 kcal",
      "A deficit of 100 kcal",
      "A surplus of 50 kcal",
      "A surplus of 300 kcal"
    ],
    "correctAnswer": "A surplus of 50 kcal",
    "explanation": "New expenditure is 2,200 + 400 \u2212 150 = 2,450 kcal. Balance is intake minus expenditure: 2,500 \u2212 2,450 = +50 kcal. The workout raises total expenditure by only 250 kcal because reduced movement elsewhere offsets part of it.",
    "difficulty": "easy"
  },
  {
    "id": "wellness_energy_2",
    "type": "multiple-choice",
    "category": "Human Wellness",
    "question": "Use a simplified model in which sleep debt adds up hour for hour and is repaid hour for hour. A person who needs 8 hours sleeps 6.5 hours on each of 5 nights, then sleeps 9 hours per night. How many 9-hour nights are needed to fully clear the debt?",
    "options": [
      "2 nights",
      "3 nights",
      "5 nights",
      "8 nights"
    ],
    "correctAnswer": "8 nights",
    "explanation": "The debt is 5 \u00d7 (8 \u2212 6.5) = 7.5 hours. Each 9-hour night repays only the 1 hour above the 8-hour need, so 7 nights leave 0.5 hours unpaid and the 8th clears it. Only recovery beyond the daily need reduces the debt. Real sleep recovery is more complex than this model.",
    "difficulty": "medium"
  },
  {
    "id": "wellness_energy_3",
    "type": "multiple-choice",
    "category": "Human Wellness",
    "question": "You have 60 minutes in total to learn a set of first-aid steps that you must recall a month from now. Which plan is most likely to produce the best recall?",
    "options": [
      "Reread the steps for 60 minutes in one sitting",
      "Reread the steps for 15 minutes on each of 4 spread-out days",
      "Recall the steps from memory and check errors for 60 minutes in one sitting",
      "Recall the steps from memory and check errors for 15 minutes on each of 4 spread-out days"
    ],
    "correctAnswer": "Recall the steps from memory and check errors for 15 minutes on each of 4 spread-out days",
    "explanation": "Two separate effects matter here. Pulling information from memory generally strengthens later recall more than rereading does, and spreading practice out generally improves long-term retention more than massing it. Only this plan combines both, with feedback to correct mistakes.",
    "difficulty": "easy"
  },
  {
    "id": "wellness_energy_4",
    "type": "multiple-choice",
    "category": "Human Wellness",
    "question": "Four people each want daily stretching to become automatic. All four stretch equally often. Whose plan best supports forming a cue-driven habit?",
    "options": [
      "Ana stretches right after pouring her morning coffee",
      "Ben stretches whenever he feels motivated",
      "Cy stretches at a new time and place each day",
      "Dee stretches after weighing the pros and cons each day"
    ],
    "correctAnswer": "Ana stretches right after pouring her morning coffee",
    "explanation": "Habits form when a behavior is repeated in response to a consistent cue, until the cue itself triggers the action. Ana pairs the same cue with the same action each time. The other plans rely on shifting moods, changing contexts, or fresh deliberation, so repetition does not build one strong cue-action link.",
    "difficulty": "medium"
  },
  {
    "id": "stats_intuition_1",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "A gardener logs 100 days. It rained on 20 of them, and the lawn was wet on all 20. The lawn was also wet on 20 of the 80 dry days because of sprinklers. On a randomly chosen logged day, the lawn is wet. What is the probability that it rained?",
    "options": [
      "20%",
      "25%",
      "50%",
      "100%"
    ],
    "correctAnswer": "50%",
    "explanation": "Keep only the wet-lawn days: 20 with rain and 20 without, or 40 in total. Rain accounts for 20 of those 40, which is 50%. The 100% figure answers a different question: how often the lawn is wet when it rains.",
    "difficulty": "easy"
  },
  {
    "id": "stats_intuition_2",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "You want to know whether a package was delivered today. Which clue, if you observed it, would raise your belief the most?",
    "options": [
      "One seen on 95% of delivery days and 90% of other days",
      "One seen on 60% of delivery days and 20% of other days",
      "One seen on 30% of delivery days and 3% of other days",
      "One seen on 80% of delivery days and 40% of other days"
    ],
    "correctAnswer": "One seen on 30% of delivery days and 3% of other days",
    "explanation": "Compare how likely each clue is under the two explanations. The ratios are about 1.06, 3, 10, and 2. The clue with a ratio of 10 multiplies the odds of delivery the most, even though it is often absent on delivery days.",
    "difficulty": "medium"
  },
  {
    "id": "stats_intuition_3",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "You think there is a 20% chance that a train is delayed. You then see two clues. Each is 4 times as likely if the train is delayed, and they are independent once you know whether it is delayed. What should your belief be now?",
    "options": [
      "32%",
      "50%",
      "80%",
      "94%"
    ],
    "correctAnswer": "80%",
    "explanation": "A 20% chance is odds of 1 to 4. The first clue multiplies the odds by 4, giving 4 to 4, or 50%. The second gives 16 to 4, which is 16 out of 20, or 80%. The belief after the first clue is the starting point for the second.",
    "difficulty": "medium"
  },
  {
    "id": "stats_intuition_4",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "You think there is a 10% chance that a cafe is closing. Three friends tell you it is. You learn that all three are simply repeating the same online post, and that such a post is 9 times as likely to appear if the cafe is closing. What should your belief be now?",
    "options": [
      "10%",
      "50%",
      "90%",
      "99%"
    ],
    "correctAnswer": "50%",
    "explanation": "A 10% chance is odds of 1 to 9. The friends add nothing beyond the post, so there is one clue to count: 9 to 9, or 50%. Treating the three reports as independent would multiply the odds by 9 three times and wrongly give about 99%.",
    "difficulty": "hard"
  },
  {
    "id": "cs_bigo_1",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A guest list has 500 names in no particular order. You check the names one at a time to see whether Mina is on it. What is the largest number of names you might have to check?",
    "options": [
      "1",
      "9",
      "250",
      "500"
    ],
    "correctAnswer": "500",
    "explanation": "The list is unordered, so a checked name tells you nothing about where Mina might be. If she is last or missing, you check all 500. Checking 9 names would be enough only if the list were sorted and you used binary search.",
    "difficulty": "easy"
  },
  {
    "id": "cs_bigo_2",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "Binary search needs at most 10 checks for a sorted list of 1,000 items. What is the most it needs for a sorted list of 1,000,000 items?",
    "options": [
      "20",
      "100",
      "1,000",
      "10,000"
    ],
    "correctAnswer": "20",
    "explanation": "Each check discards about half of the remaining items. Going from 1,000 to 1,000,000 is about 10 doublings, and each doubling adds about one check. That gives about 10 more checks, for a maximum of 20. The list is 1,000 times as long, but the work only doubles.",
    "difficulty": "medium"
  },
  {
    "id": "cs_bigo_3",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A photo app looks for duplicates. It makes about 1 million comparisons for 1,000 photos, 4 million for 2,000 photos, and 16 million for 4,000 photos. Which growth fits best?",
    "options": [
      "O(log n)",
      "O(n)",
      "O(n²)",
      "O(1)"
    ],
    "correctAnswer": "O(n²)",
    "explanation": "Each time the number of photos doubles, the comparisons become 4 times as many. Since 2² = 4, this is quadratic growth. Linear growth would only double the comparisons.",
    "difficulty": "medium"
  },
  {
    "id": "cs_bigo_4",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "For n items, program A takes 100n steps and program B takes n² steps. Every step takes the same time. Which statement is correct?",
    "options": [
      "A is faster for every input size",
      "B is faster for every input size",
      "B is faster below 100 items, and A is faster above 100",
      "A is faster below 100 items, and B is faster above 100"
    ],
    "correctAnswer": "B is faster below 100 items, and A is faster above 100",
    "explanation": "The programs tie when 100n = n², at n = 100. With 10 items, A takes 1,000 steps and B takes 100. With 1,000 items, A takes 100,000 and B takes 1,000,000. Big-O drops the factor of 100, so it tells you who wins for large inputs, not for every input.",
    "difficulty": "hard"
  },
  {
    "id": "cs_neural_1",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "In a small network, two hidden neurons have values 2 and 4. Their outgoing weights are 3 and −1. The output adds the two weighted values. What is the prediction?",
    "options": [
      "2",
      "6",
      "10",
      "12"
    ],
    "correctAnswer": "2",
    "explanation": "Multiply each hidden value by its outgoing weight, then add: 2 × 3 + 4 × (−1) = 6 − 4 = 2. An answer of 10 ignores the minus sign.",
    "difficulty": "easy"
  },
  {
    "id": "cs_neural_2",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A weight has a gradient of +6. You increase the weight by 0.01 and leave the other weights alone. What happens to the loss?",
    "options": [
      "It falls by about 0.06",
      "It rises by about 0.06",
      "It rises by about 6",
      "It becomes exactly 6"
    ],
    "correctAnswer": "It rises by about 0.06",
    "explanation": "For a small nudge, the change in loss is about the gradient times the nudge: 6 × 0.01 = 0.06. The gradient is positive, so increasing the weight raises the loss. To lower the loss, move the weight down.",
    "difficulty": "medium"
  },
  {
    "id": "cs_neural_3",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A prediction is 2 too high. One hidden neuron got a negative total, so it output 0. For this example, what are the gradients of its incoming and outgoing weights?",
    "options": [
      "Both are 2",
      "Only the incoming gradient is 0",
      "Only the outgoing gradient is 0",
      "Both are 0"
    ],
    "correctAnswer": "Both are 0",
    "explanation": "The outgoing gradient is the error times the neuron’s value: 2 × 0 = 0. The incoming gradient passes through a neuron that is off, where a small change in the weight still gives 0. Another example could turn the neuron on and give nonzero gradients.",
    "difficulty": "medium"
  },
  {
    "id": "cs_neural_4",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A model has one weight, w. Its loss is w² and its gradient is 2w. Training starts at w = 4 with a learning rate of 1.1. What happens over the next few updates?",
    "options": [
      "w reaches 0 in one step",
      "w moves steadily toward 0",
      "w jumps past 0 and lands farther away each time",
      "w stays at 4"
    ],
    "correctAnswer": "w jumps past 0 and lands farther away each time",
    "explanation": "The first update gives 4 − 1.1 × 8 = −4.8, and the next gives −4.8 − 1.1 × (−9.6) = 5.76. The direction is right, but each step is too large, so the loss rises from 16 to about 23 and then 33. A learning rate of 0.1 would move w steadily toward 0.",
    "difficulty": "hard"
  },
  {
    "id": "game_nash_1",
    "type": "multiple-choice",
    "category": "Game Theory",
    "question": "You and a roommate share one shower. If your roommate picks 7:00, you get 1 from 7:00 and 4 from 8:00. If your roommate picks 8:00, you get 5 from 7:00 and 0 from 8:00. You planned on 8:00, but your roommate has just switched to 8:00. What is your best response now?",
    "options": [
      "Stay at 8:00, because it was your plan",
      "Switch to 7:00, because 5 is more than 0",
      "Stay at 8:00, because 4 is more than 1",
      "Either time, because the total is the same"
    ],
    "correctAnswer": "Switch to 7:00, because 5 is more than 0",
    "explanation": "Your roommate is now at 8:00, so compare only 5 and 0. The 4 was for 8:00 when your roommate showered at 7:00. When the other person’s choice changes, your best response can change too.",
    "difficulty": "easy"
  },
  {
    "id": "game_nash_2",
    "type": "multiple-choice",
    "category": "Game Theory",
    "question": "You run a café and choose full price or a discount. If the café next door charges full price, you earn 8 from full price and 10 from a discount. If it discounts, you earn 6 from full price and 3 from a discount. Do you have a dominant choice?",
    "options": [
      "Yes, a discount, because 10 is the highest payoff",
      "Yes, full price, because 8 + 6 is more than 10 + 3",
      "No, your best choice depends on the other café",
      "No, because both cafés sell coffee"
    ],
    "correctAnswer": "No, your best choice depends on the other café",
    "explanation": "A discount is better if the other café charges full price (10 beats 8). Full price is better if it discounts (6 beats 3). A dominant choice must win both comparisons. Adding the payoffs does not test that.",
    "difficulty": "medium"
  },
  {
    "id": "game_nash_3",
    "type": "multiple-choice",
    "category": "Game Theory",
    "question": "Two drivers meet at a one-lane bridge. Each can go or wait. If one goes and one waits, the one who goes gets 3 and the other gets 1. If both wait, each gets 0. If both go, each gets −5. Which outcomes are Nash equilibria in fixed choices?",
    "options": [
      "Only both waiting",
      "Both waiting and both going",
      "Only both going",
      "Either driver goes while the other waits"
    ],
    "correctAnswer": "Either driver goes while the other waits",
    "explanation": "When one goes and one waits, the first driver would fall from 3 to 0 by waiting, and the second would fall from 1 to −5 by going. Neither wants to switch. If both wait, either driver gains by going. If both go, either gains by waiting.",
    "difficulty": "medium"
  },
  {
    "id": "game_nash_4",
    "type": "multiple-choice",
    "category": "Game Theory",
    "question": "Two coworkers answer messages every night. If both answer, each gets 2. If both stay offline, each gets 5. If only one answers, that person gets 4 and the other gets 1. Which change fits this problem best?",
    "options": [
      "Agree on the same offline hours",
      "Have one person go offline alone",
      "Leave it, because a stable outcome is the best one",
      "Add a penalty, because answering is always the better choice"
    ],
    "correctAnswer": "Agree on the same offline hours",
    "explanation": "Both answering is stable because going offline alone drops you from 2 to 1. Both offline is also stable because answering alone drops you from 5 to 4. An agreement can move them together, and neither gains by breaking it. Answering is not dominant, so a penalty is not required.",
    "difficulty": "hard"
  },
  {
    "id": "info_shannon_1",
    "type": "multiple-choice",
    "category": "Information Theory",
    "question": "A friend picks a whole number from 1 to 64, all equally likely. You ask whether it is above 32, and the answer is yes. If every question keeps cutting the options in half, how many more do you need?",
    "options": [
      "6",
      "31",
      "5",
      "32"
    ],
    "correctAnswer": "5",
    "explanation": "The first answer gave you one bit and left 32 numbers. They shrink 32 → 16 → 8 → 4 → 2 → 1, which takes five more questions. Six is the total for all 64 numbers.",
    "difficulty": "easy"
  },
  {
    "id": "info_shannon_2",
    "type": "multiple-choice",
    "category": "Information Theory",
    "question": "Your bus is late on 1 day in 4. The office elevator is broken on 1 day in 8. The two are independent, and today both happen. How many bits of surprise is that in total?",
    "options": [
      "5 bits",
      "6 bits",
      "12 bits",
      "32 bits"
    ],
    "correctAnswer": "5 bits",
    "explanation": "A 1/4 event gives 2 bits and a 1/8 event gives 3 bits. Independent surprises add, so the total is 5 bits. You can check it from the combined chance: 1/4 × 1/8 = 1/32, which is five halvings.",
    "difficulty": "medium"
  },
  {
    "id": "info_shannon_3",
    "type": "multiple-choice",
    "category": "Information Theory",
    "question": "At a café, half of the orders are coffee, a quarter are tea, and a quarter are juice. What is the entropy of one order?",
    "options": [
      "1 bit",
      "5 bits",
      "2 bits",
      "1.5 bits"
    ],
    "correctAnswer": "1.5 bits",
    "explanation": "The surprises are 1 bit for coffee and 2 bits each for tea and juice. Weight them by how often they happen: 1/2 × 1 + 1/4 × 2 + 1/4 × 2 = 1.5 bits. Adding them without weights gives 5, which is not an average.",
    "difficulty": "medium"
  },
  {
    "id": "info_shannon_4",
    "type": "multiple-choice",
    "category": "Information Theory",
    "question": "A sensor reports “normal” 90% of the time and “fault” 10% of the time. Readings are independent, and the entropy is about 0.47 bits per reading. You now store each reading as one bit. How far can lossless compression go?",
    "options": [
      "No further, because one reading cannot use less than one bit",
      "Below 1 bit per reading by coding groups, but not below about 0.47",
      "As far as you like, if the code is clever enough",
      "To almost zero, because rare faults can be left out"
    ],
    "correctAnswer": "Below 1 bit per reading by coding groups, but not below about 0.47",
    "explanation": "A reading coded alone needs at least one whole bit. A code for groups of readings can give a short codeword to a long run of “normal”, so the average per reading drops toward 0.47. Entropy is the limit. Leaving out the faults would lose information.",
    "difficulty": "hard"
  },
  {
    "id": "math_eigen_1",
    "type": "multiple-choice",
    "category": "Linear Algebra",
    "question": "A matrix sends (1, 0) to (1, 2), (0, 1) to (1, 2), (1, 1) to (2, 4), and (1, 2) to (3, 6). Which of these four arrows is an eigenvector?",
    "options": [
      "(1, 0)",
      "(0, 1)",
      "(1, 1)",
      "(1, 2)"
    ],
    "correctAnswer": "(1, 2)",
    "explanation": "(3, 6) is 3 times (1, 2), so that arrow stays on its own line with eigenvalue 3. The other three arrows all land on the line through (1, 2), which is not the line they started on.",
    "difficulty": "easy"
  },
  {
    "id": "math_eigen_2",
    "type": "multiple-choice",
    "category": "Linear Algebra",
    "question": "An eigenvector v is 4 units long, and its eigenvalue is −0.5. What does the matrix do to v?",
    "options": [
      "It becomes 2 units long and points the opposite way",
      "It becomes 2 units long and points the same way",
      "It becomes 3.5 units long and points the same way",
      "It turns by 90° and becomes 2 units long"
    ],
    "correctAnswer": "It becomes 2 units long and points the opposite way",
    "explanation": "Av = −0.5v. The size 0.5 halves the length from 4 to 2, and the minus sign flips the arrow. It stays on the same line, so it cannot turn by 90°.",
    "difficulty": "medium"
  },
  {
    "id": "math_eigen_3",
    "type": "multiple-choice",
    "category": "Linear Algebra",
    "question": "A matrix has rows (4, 1) and (2, 3). What are its eigenvalues?",
    "options": [
      "4 and 3",
      "5 and 2",
      "7 and 10",
      "−5 and −2"
    ],
    "correctAnswer": "5 and 2",
    "explanation": "The trace is 4 + 3 = 7, and the determinant is 4 × 3 − 1 × 2 = 10. The equation λ² − 7λ + 10 = 0 gives 5 and 2. You can only read the eigenvalues from the diagonal when at least one of the other two entries is 0.",
    "difficulty": "medium"
  },
  {
    "id": "math_eigen_4",
    "type": "multiple-choice",
    "category": "Linear Algebra",
    "question": "A 2×2 matrix has eigenvalues 3 and −2. You apply it to a logo with an area of 5 cm². What do you get?",
    "options": [
      "An area of 5 cm², mirrored",
      "An area of 25 cm², not mirrored",
      "An area of 30 cm², mirrored",
      "An area of 30 cm², not mirrored"
    ],
    "correctAnswer": "An area of 30 cm², mirrored",
    "explanation": "The determinant is the product of the eigenvalues: 3 × (−2) = −6. Its size multiplies the area, so 5 becomes 30 cm². Its negative sign means that the logo is mirrored.",
    "difficulty": "hard"
  },
  {
    "id": "econ_market_1",
    "type": "multiple-choice",
    "category": "Economics",
    "question": "Five buyers will pay up to $30, $25, $20, $15, and $10 for a used lamp. Four sellers will accept at least $8, $14, $20, and $28. Each person trades one lamp at most. At which price do the same number of buyers and sellers say yes?",
    "options": [
      "$10",
      "$15",
      "$20",
      "$28"
    ],
    "correctAnswer": "$20",
    "explanation": "At $20, three buyers ($30, $25, $20) and three sellers ($8, $14, $20) say yes. At $10 and $15 there are more willing buyers than sellers. At $28 there are more willing sellers than buyers.",
    "difficulty": "easy"
  },
  {
    "id": "econ_market_2",
    "type": "multiple-choice",
    "category": "Economics",
    "question": "At today’s price, bakers offer 110 loaves and customers want 80. No rule fixes the price. What is most likely to happen next?",
    "options": [
      "The price rises, because 110 is more than 80",
      "The price falls, so customers want more and bakers offer fewer",
      "The demand curve shifts until customers want 110",
      "The price stays the same, because bakers choose it"
    ],
    "correctAnswer": "The price falls, so customers want more and bakers offer fewer",
    "explanation": "There is a surplus of 30 loaves. Bakers with unsold bread do better by accepting less. As the price falls, both sides move along their curves until the quantities match. The curves themselves do not shift.",
    "difficulty": "medium"
  },
  {
    "id": "econ_market_3",
    "type": "multiple-choice",
    "category": "Economics",
    "question": "Oats become more expensive to grow. The price of oat milk rises from $3 to $4, and people buy fewer cartons. What happened to the demand curve for oat milk?",
    "options": [
      "It shifted left, because people bought less",
      "It shifted right, because the price went up",
      "It disappeared until the price fell again",
      "It stayed where it was, and buyers moved along it"
    ],
    "correctAnswer": "It stayed where it was, and buyers moved along it",
    "explanation": "Higher costs shifted supply. The price then rose, and some buyers dropped out. What each buyer was willing to pay did not change, so demand is the same curve at a different point.",
    "difficulty": "medium"
  },
  {
    "id": "econ_market_4",
    "type": "multiple-choice",
    "category": "Economics",
    "question": "Four cyclists will pay up to $70, $60, $50, and $30 for a repair. Four shops will accept at least $20, $30, $40, and $60. Each does one repair at most, and the price is $45. A new rule caps the price at $30. What happens?",
    "options": [
      "Repairs fall from 3 to 2, and at least $10 of total gain is lost",
      "Repairs rise from 3 to 4, because more cyclists say yes",
      "Repairs stay at 3, and money moves from shops to cyclists",
      "Repairs fall from 3 to 2, but the total gain stays the same"
    ],
    "correctAnswer": "Repairs fall from 3 to 2, and at least $10 of total gain is lost",
    "explanation": "At $45, three cyclists and three shops trade. The gains are $50, $30, and $10, which add up to $90. At $30, all four cyclists say yes but only two shops do. The best possible total is then $50 + $30 = $80, and it is lower if the repairs go to cyclists with lower limits.",
    "difficulty": "hard"
  },
  {
    "id": "psych_bias_1",
    "type": "multiple-choice",
    "category": "Psychology",
    "question": "Two groups estimate the length of a river. The first group is asked, “Is it longer than 500 km?” The second is asked, “Is it longer than 5,000 km?” Everyone knows that the numbers were picked at random. The second group’s estimates are much higher. What is the best explanation?",
    "options": [
      "The second group knew more about rivers",
      "The number they saw first pulled their estimates toward it",
      "The second question told them that the river is long",
      "The second group wanted the river to be longer"
    ],
    "correctAnswer": "The number they saw first pulled their estimates toward it",
    "explanation": "This is anchoring. A random number says nothing about the river, so it should not change the estimates. It still gave each group a different starting point.",
    "difficulty": "easy"
  },
  {
    "id": "psych_bias_2",
    "type": "multiple-choice",
    "category": "Psychology",
    "question": "A team has spent $9,000 on an app. Finishing it costs another $4,000 and would bring in $3,000. Stopping now costs nothing more and brings in nothing. Judging by money alone, what should they do?",
    "options": [
      "Finish, because stopping would waste $9,000",
      "Finish, because most of the cost is already paid",
      "Stop, because the app would lose $10,000 in total",
      "Stop, because finishing would lose another $1,000"
    ],
    "correctAnswer": "Stop, because finishing would lose another $1,000",
    "explanation": "From today, finishing costs $4,000 and brings in $3,000, so it loses $1,000. The $9,000 is gone either way. The $10,000 total is correct but is not the reason: it includes the $9,000 that the team cannot get back.",
    "difficulty": "medium"
  },
  {
    "id": "psych_bias_3",
    "type": "multiple-choice",
    "category": "Psychology",
    "question": "Two clinics treat similar patients. Clinic A says, “97 of 100 patients have no complications.” Clinic B says, “2 of 100 patients have complications.” Which clinic has the lower complication rate?",
    "options": [
      "Clinic B, with 2 in 100 against 3 in 100",
      "Clinic A, because 97 is far more than 2",
      "Neither, because both rates are the same",
      "You cannot tell, because they count different things"
    ],
    "correctAnswer": "Clinic B, with 2 in 100 against 3 in 100",
    "explanation": "Put both facts in the same words. If 97 of 100 have no complications, then 3 of 100 do. Clinic A sounds better only because it describes the good outcomes.",
    "difficulty": "medium"
  },
  {
    "id": "psych_bias_4",
    "type": "multiple-choice",
    "category": "Psychology",
    "question": "Each box has a label on the front and a colored sticker on the back. You want to test this claim: “Every box labeled FRAGILE has a blue sticker.” You see four boxes from one side only: FRAGILE, BOOKS, a blue sticker, and a red sticker. Which boxes must you turn around?",
    "options": [
      "FRAGILE and the blue sticker",
      "Only FRAGILE",
      "FRAGILE and the red sticker",
      "All four"
    ],
    "correctAnswer": "FRAGILE and the red sticker",
    "explanation": "Only a FRAGILE box without a blue sticker can break the claim. FRAGILE might have the wrong sticker, and the red sticker might be on a FRAGILE box. The blue sticker is tempting, but it can only agree: the claim does not say that other boxes cannot be blue.",
    "difficulty": "hard"
  },
  {
    "id": "cs_crypto_1",
    "type": "multiple-choice",
    "category": "Cryptography",
    "question": "A public key has ring size 22 and locking power 3. What does the number 4 become when you lock it?",
    "options": [
      "2",
      "12",
      "20",
      "64"
    ],
    "correctAnswer": "20",
    "explanation": "4 × 4 × 4 = 64. Two full turns of 22 take away 44 and leave 20. The number of turns, 2, is not the answer.",
    "difficulty": "easy"
  },
  {
    "id": "cs_crypto_2",
    "type": "multiple-choice",
    "category": "Cryptography",
    "question": "A software company publishes its public key. You download an update that comes with a signature, and the signature matches the update when you check it with that key. What does this tell you?",
    "options": [
      "The update was hidden from everyone else during the download",
      "The signature was made with the company’s private key",
      "The update has no bugs or harmful code",
      "You now have the company’s private key"
    ],
    "correctAnswer": "The signature was made with the company’s private key",
    "explanation": "Only the matching private key can make a signature that passes this check. The check does not hide the update, and it does not show that the code is good. It also assumes that you have the company’s real public key and that nobody has stolen the private one.",
    "difficulty": "medium"
  },
  {
    "id": "cs_crypto_3",
    "type": "multiple-choice",
    "category": "Cryptography",
    "question": "You build a small key from the primes 3 and 17, so the public number is 51. The locking power is 3. Which unlocking power brings every number back?",
    "options": [
      "17",
      "11",
      "29",
      "21"
    ],
    "correctAnswer": "11",
    "explanation": "Subtract 1 from each prime and multiply: 2 × 16 = 32. You need 3 times the unlocking power to be one more than a multiple of 32, and 3 × 11 = 33. The others miss: 3 × 17 = 51 is only the public number, 3 + 29 = 32 adds instead of multiplying, and 3 × 21 = 63 is one less than 64.",
    "difficulty": "medium"
  },
  {
    "id": "cs_crypto_4",
    "type": "multiple-choice",
    "category": "Cryptography",
    "question": "A public key has public number 77 and locking power 7. An attacker sees only these two numbers. What can the attacker do?",
    "options": [
      "Nothing, because a private key cannot be computed from a public key",
      "Use 7 again, because the same power locks and unlocks",
      "Divide 77 by 7 and use 11 as the unlocking power",
      "Split 77 into 7 × 11, get 6 × 10 = 60, and find the power that matches 7"
    ],
    "correctAnswer": "Split 77 into 7 × 11, get 6 × 10 = 60, and find the power that matches 7",
    "explanation": "The matching power is 43, because 7 × 43 = 301 = 5 × 60 + 1. A public key always contains enough information to find the private key. Real keys are safe only because their public numbers take far too long to split.",
    "difficulty": "hard"
  },
  {
    "id": "cs_consensus_1",
    "type": "multiple-choice",
    "category": "Distributed Systems",
    "question": "A cluster of seven servers needs a majority for every decision. How many servers can crash while the others can still decide?",
    "options": [
      "2",
      "3",
      "4",
      "6"
    ],
    "correctAnswer": "3",
    "explanation": "A majority of seven is 4, so 7 − 4 = 3 servers can be down. The number 4 is how many must keep running, not how many can fail.",
    "difficulty": "easy"
  },
  {
    "id": "cs_consensus_2",
    "type": "multiple-choice",
    "category": "Distributed Systems",
    "question": "Server A is one of five servers. It has heard nothing from server B for ten seconds. What does A know about B?",
    "options": [
      "B has crashed, because a working server would have answered",
      "B is running, but the network between them is broken",
      "B may have crashed, be slow, or be cut off, and A cannot tell which",
      "B has left the cluster, so a majority is now 3 of the 4 other servers"
    ],
    "correctAnswer": "B may have crashed, be slow, or be cut off, and A cannot tell which",
    "explanation": "All three cases look the same from A. This is also why B still counts as a member: a majority is still 3 of 5, because B may be running and voting where A cannot see it.",
    "difficulty": "medium"
  },
  {
    "id": "cs_consensus_3",
    "type": "multiple-choice",
    "category": "Distributed Systems",
    "question": "A bank uses six servers and needs a majority for every transfer. A network fault splits them into two groups of three. What happens to new transfers?",
    "options": [
      "Both groups accept them, because three is half of six",
      "Neither group accepts them until the groups reconnect",
      "The group with the old leader accepts them, and the other group waits",
      "Both groups accept them and compare their lists later"
    ],
    "correctAnswer": "Neither group accepts them until the groups reconnect",
    "explanation": "A majority of six is 4, and each group has only 3. The old leader cannot confirm anything either, because it also needs 4 copies. All transfers stop, but the two groups can never disagree about the money.",
    "difficulty": "medium"
  },
  {
    "id": "cs_consensus_4",
    "type": "multiple-choice",
    "category": "Distributed Systems",
    "question": "Servers S1 to S5 use a leader and a log. S1, S2, and S3 stored an entry, and the client was told it was confirmed. Then S1 and S2 crash. S5, which does not have the entry, asks for votes. What happens?",
    "options": [
      "S5 wins with 3 votes, and the entry is lost",
      "S5 wins with 2 votes, because only three servers are running",
      "S5 gets 2 votes and loses, but S3 could still win with 3",
      "No server can win, because two of the five servers are down"
    ],
    "correctAnswer": "S5 gets 2 votes and loses, but S3 could still win with 3",
    "explanation": "S5 votes for itself and S4 agrees, but S3 refuses because S5 is missing an entry that S3 has. A leader needs 3 of all 5 servers, not a majority of the running ones. S3 has the entry, so all three running servers can vote for it.",
    "difficulty": "hard"
  },
  {
    "id": "finance_pv_1",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "You put $500 into an account that pays 4% compound interest a year. How much is there after three years?",
    "options": [
      "$512.00",
      "$520.00",
      "$560.00",
      "$562.43"
    ],
    "correctAnswer": "$562.43",
    "explanation": "$500 × 1.04 × 1.04 × 1.04 = $562.43. Adding $20 three times gives $560.00, which leaves out the interest earned on earlier interest.",
    "difficulty": "easy"
  },
  {
    "id": "finance_pv_2",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "You can choose $1,000 today or $1,200 in three years. Both are certain, and you could earn 6% a year elsewhere. Which is worth more?",
    "options": [
      "$1,000 today, because money now is always worth more",
      "$1,000 today, because $1,200 minus 18% is only $984",
      "$1,200 in three years, because it is worth about $1,008 today",
      "They are equal, because the 6% rate cancels the wait"
    ],
    "correctAnswer": "$1,200 in three years, because it is worth about $1,008 today",
    "explanation": "$1,200 ÷ 1.06³ is about $1,007.54, slightly more than $1,000. Going forward gives the same answer: $1,000 would grow to only $1,191.02. Subtracting 3 × 6% is not discounting; you must divide by 1.06 once for each year.",
    "difficulty": "medium"
  },
  {
    "id": "finance_pv_3",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "You will receive $1,000 in one year and another $1,000 in 20 years. Your discount rate rises from 5% to 8%. What happens to the two present values?",
    "options": [
      "Both fall by 3%, because the rate rose by 3 points",
      "The near one falls by about 3%, and the distant one by about 43%",
      "The near one falls by about 43%, and the distant one by about 3%",
      "Both rise, because a higher rate means more growth"
    ],
    "correctAnswer": "The near one falls by about 3%, and the distant one by about 43%",
    "explanation": "The near payment goes from about $952 to $926. The distant one goes from about $377 to $215, because the higher rate is applied 20 times instead of once.",
    "difficulty": "medium"
  },
  {
    "id": "finance_pv_4",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "A project costs $2,000 today. It pays $1,100 in one year and $1,210 in two years. Your discount rate is 10%. What is the best conclusion?",
    "options": [
      "Its net present value is $310, so it clearly beats earning 10%",
      "Its net present value is $0, so it earns nothing",
      "Its net present value is $0, so it does as well as earning 10% elsewhere",
      "Its net present value is negative, because the payments come later"
    ],
    "correctAnswer": "Its net present value is $0, so it does as well as earning 10% elsewhere",
    "explanation": "$1,100 ÷ 1.1 = $1,000 and $1,210 ÷ 1.1² = $1,000. Together they are worth $2,000 today, exactly the cost. You still earn a return of 10% a year. The $310 compares dollars from different dates.",
    "difficulty": "hard"
  },
  {
    "id": "math_derivative_1",
    "type": "multiple-choice",
    "category": "Calculus",
    "question": "You zoom in on a smooth curve at x = 2 until it looks like a straight line. That line rises 0.03 for every 0.01 you move right. What is the derivative at x = 2?",
    "options": [
      "0.03",
      "3",
      "0.0003",
      "1/3"
    ],
    "correctAnswer": "3",
    "explanation": "The derivative is the slope of the line you see up close: rise ÷ run = 0.03 ÷ 0.01 = 3. The rise alone, 0.03, depends on how far you moved.",
    "difficulty": "easy"
  },
  {
    "id": "math_derivative_2",
    "type": "multiple-choice",
    "category": "Calculus",
    "question": "A smooth function has f(5) = 20 and f′(5) = −3. What is the best linear estimate of f(5.2)?",
    "options": [
      "17",
      "20.6",
      "19.4",
      "4.4"
    ],
    "correctAnswer": "19.4",
    "explanation": "Start at the known value and add slope × nudge: 20 + (−3) × 0.2 = 19.4. An answer of 17 uses a nudge of 1, and 4.4 multiplies the slope by 5.2 instead of by the distance from 5.",
    "difficulty": "medium"
  },
  {
    "id": "math_derivative_3",
    "type": "multiple-choice",
    "category": "Calculus",
    "question": "A tangent line to y = x² misses the curve by 0.04 when you move 0.2 away from the point of contact. How large is the miss if you move only 0.1 away?",
    "options": [
      "0.02",
      "0.01",
      "0.04",
      "0"
    ],
    "correctAnswer": "0.01",
    "explanation": "For x², the miss is Δx², so 0.1² = 0.01. Half the nudge gives a quarter of the miss. That is why the line is so accurate up close, although it is not perfect.",
    "difficulty": "medium"
  },
  {
    "id": "math_derivative_4",
    "type": "multiple-choice",
    "category": "Calculus",
    "question": "A phone plan costs $20 for up to 5 GB. Each GB beyond that adds $4, charged in proportion to use. What is the derivative of the cost at exactly 5 GB?",
    "options": [
      "$4 per GB, because that is the price of extra data",
      "$0 per GB, because the cost has been flat so far",
      "$2 per GB, halfway between the two rates",
      "It does not exist, because the rate is different on each side"
    ],
    "correctAnswer": "It does not exist, because the rate is different on each side",
    "explanation": "The cost has slope 0 just below 5 GB and slope 4 just above it. The corner stays a corner at any zoom, so no single line matches both sides. Each rate is right on its own side only.",
    "difficulty": "hard"
  },
  {
    "id": "cs_graph_1",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "You explore a maze with depth-first search and reach a dead end. Where do you go next?",
    "options": [
      "Back to the entrance to start again",
      "Back to the most recent junction with an untried path",
      "Back to the first junction you passed, even if newer ones have untried paths",
      "To the untried path closest to the exit"
    ],
    "correctAnswer": "Back to the most recent junction with an untried path",
    "explanation": "Depth-first search always takes the newest untried option, so it backs up only as far as it must. Taking the oldest option first would be breadth-first search. Neither method knows which path is closer to the exit.",
    "difficulty": "easy"
  },
  {
    "id": "cs_graph_2",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A network has these two-way links: P–Q, P–R, Q–S, R–S, S–T. Breadth-first search starts at P. How many links are on the route it finds to T?",
    "options": [
      "2",
      "3",
      "4",
      "5"
    ],
    "correctAnswer": "3",
    "explanation": "Q and R are one link from P, S is two, and T is three. The route goes through Q or R, but not both, for example P–Q–S–T. The number 5 counts every link in the network.",
    "difficulty": "medium"
  },
  {
    "id": "cs_graph_3",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "Pages X, Y, and Z link in a circle: X to Y, Y to Z, and Z back to X. A program follows every link it finds but keeps no record of the pages it has visited. What happens?",
    "options": [
      "It stops after three pages, because there are only three",
      "It stops at Z, because Z has no new links",
      "It keeps circling through the same pages forever",
      "It visits X and Y but never finds Z"
    ],
    "correctAnswer": "It keeps circling through the same pages forever",
    "explanation": "Z puts X back on the waiting list, and the circle begins again. Without a record, the program cannot tell that X is old. Skipping pages it has already seen would leave the list empty after three pages.",
    "difficulty": "medium"
  },
  {
    "id": "cs_graph_4",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "Two-way roads take these times: A–B 4 minutes, A–C 1 minute, C–B 2 minutes. Dijkstra’s search starts at A. What time does it settle on for B, and why?",
    "options": [
      "4 minutes, because B was first found at that time",
      "2 minutes, because that is the shortest road into B",
      "3 minutes, because C is taken first and gives B a smaller total",
      "7 minutes, because every road must be checked"
    ],
    "correctAnswer": "3 minutes, because C is taken first and gives B a smaller total",
    "explanation": "After A, the waiting totals are C at 1 and B at 4. The search takes C, which lowers B to 1 + 2 = 3. A total can fall while a place is waiting. The answer 2 counts only the last road, not the whole trip from A.",
    "difficulty": "hard"
  },
  {
    "id": "stats_causal_1",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "City records show that fires with more firefighters present end with more damage. What is the best explanation?",
    "options": [
      "Firefighters cause most of the damage",
      "Bigger fires bring more firefighters and also cause more damage",
      "Damage makes the city send more firefighters the next day",
      "The city needs more records before the link can be real"
    ],
    "correctAnswer": "Bigger fires bring more firefighters and also cause more damage",
    "explanation": "The size of the fire affects both the number of firefighters and the damage, so it is a confounder. The link in the records is real, but it does not mean that sending fewer firefighters would reduce damage. More records of the same kind would show the same link.",
    "difficulty": "easy"
  },
  {
    "id": "stats_causal_2",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "Courier A delivers 90 of 100 nearby parcels and 180 of 300 distant parcels on time. Courier B delivers 240 of 300 nearby parcels and 50 of 100 distant parcels on time. Nothing else about the parcels differs. Which courier is the better choice for a distant parcel?",
    "options": [
      "B, because it is on time for 290 of 400 parcels and A for only 270 of 400",
      "A, because it is on time for 60% of distant parcels and B for only 50%",
      "B, because it has more experience with nearby parcels",
      "Neither, because the totals and the split disagree"
    ],
    "correctAnswer": "A, because it is on time for 60% of distant parcels and B for only 50%",
    "explanation": "Compare like with like. A is better for distant parcels (60% against 50%) and for nearby ones (90% against 80%). B has the better total only because most of its parcels are nearby, and those are easier to deliver on time.",
    "difficulty": "medium"
  },
  {
    "id": "stats_causal_3",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "In a language app, people who turn on reminders practice twice as often as people who do not. Which test would best show whether reminders cause more practice?",
    "options": [
      "Check whether the same pattern appears among a million more users",
      "Ask people who turned reminders on whether they helped",
      "Turn reminders on for a randomly chosen half of new users, then compare the halves",
      "Compare the most active users with the least active users"
    ],
    "correctAnswer": "Turn reminders on for a randomly chosen half of new users, then compare the halves",
    "explanation": "Keen learners may be the ones who turn reminders on. Random choice breaks that link, so the half without reminders shows what the other half would have done without them. A million more users who choose for themselves would repeat the same problem on a larger scale.",
    "difficulty": "medium"
  },
  {
    "id": "stats_causal_4",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "A gardener gives fertilizer to randomly chosen tomato plants. Fertilizer works by helping plants grow more leaves, and more leaves lead to more tomatoes. She then compares only plants with the same number of leaves and finds no difference in tomatoes. What went wrong?",
    "options": [
      "Nothing. Fertilizer has no effect on tomatoes",
      "Leaf count is a confounder, so she should have chosen plants by their leaves",
      "Leaf count is how the fertilizer works, so holding it equal hid the effect",
      "Random choice does not work for plants"
    ],
    "correctAnswer": "Leaf count is how the fertilizer works, so holding it equal hid the effect",
    "explanation": "Fertilizer changes the leaves, and the leaves change the tomatoes. Leaf count is a step in between, not a confounder: it did not affect which plants got fertilizer. To see the full effect, she should compare all the treated plants with all the untreated ones.",
    "difficulty": "hard"
  },
  {
    "id": "math_fourier_1",
    "type": "multiple-choice",
    "category": "Signal Processing",
    "question": "A steady hum reaches your ear. Headphones play a second wave that is always the exact opposite: when the hum is at 0.5, the second wave is at −0.5. What reaches your ear?",
    "options": [
      "A hum twice as loud",
      "The same hum, because the louder wave wins",
      "Close to silence, because the heights add to 0",
      "A hum at twice the frequency"
    ],
    "correctAnswer": "Close to silence, because the heights add to 0",
    "explanation": "Waves combine by adding their heights at each moment, and 0.5 + (−0.5) = 0. This is the idea behind noise-cancelling headphones. Real ones cannot match the hum perfectly, so a little sound remains.",
    "difficulty": "easy"
  },
  {
    "id": "math_fourier_2",
    "type": "multiple-choice",
    "category": "Signal Processing",
    "question": "A signal’s spectrum has a tall bar at 50 Hz and a short bar at 1,000 Hz. A filter removes the 1,000 Hz bar and leaves the other unchanged. How does the wave change?",
    "options": [
      "The small, fast ripples disappear and the large, slow wave stays",
      "The last part of the wave is cut off",
      "The large, slow wave disappears and the small ripples stay",
      "The whole wave slows from 1,000 Hz to 50 Hz"
    ],
    "correctAnswer": "The small, fast ripples disappear and the large, slow wave stays",
    "explanation": "Each bar is one sine wave in the mix. The short bar at 1,000 Hz is a small, fast wave riding on the large, slow one, so removing it leaves a smooth 50 Hz wave. The horizontal axis of a spectrum is frequency, not time, so nothing is cut off at the end.",
    "difficulty": "medium"
  },
  {
    "id": "math_fourier_3",
    "type": "multiple-choice",
    "category": "Signal Processing",
    "question": "You are copying a sawtooth wave whose best strengths are 0.64, 0.32, and 0.21 for harmonics 1, 2, and 3. Harmonics 2 and 3 are already right, but harmonic 1 is still at 0. You now raise harmonic 1 to 0.64. What should you do with harmonics 2 and 3?",
    "options": [
      "Lower both, to make room for harmonic 1",
      "Raise both, to keep up with harmonic 1",
      "Set them to 0 and tune them again in order",
      "Leave them alone"
    ],
    "correctAnswer": "Leave them alone",
    "explanation": "Each harmonic has its own best strength for the shape, whatever the others are doing. Over a full cycle, different harmonics agree exactly as much as they disagree, so one cannot replace or disturb another.",
    "difficulty": "medium"
  },
  {
    "id": "math_fourier_4",
    "type": "multiple-choice",
    "category": "Signal Processing",
    "question": "Two repeating waves use only odd harmonics. Ignoring signs, wave A has strengths 1, 1/9, and 1/25 for harmonics 1, 3, and 5. Wave B has strengths 1, 1/3, and 1/5. Both patterns continue. One of the waves has sudden jumps. Which one?",
    "options": [
      "A, because its strengths change more from one harmonic to the next",
      "B, because its fast harmonics stay strong enough to make a jump",
      "A, because weak harmonics leave gaps in the wave",
      "Neither, because sine waves are smooth and cannot add up to a jump"
    ],
    "correctAnswer": "B, because its fast harmonics stay strong enough to make a jump",
    "explanation": "A sudden jump needs strong, fast harmonics. B fades slowly, as 1/n, like a square wave. A fades as 1/n², like a triangle wave, which has corners but no jumps. Any finite sum of sines is smooth, but the full endless pattern can have a jump.",
    "difficulty": "hard"
  },
  {
    "id": "cs_index_1",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A library’s book table has one index, on the author’s last name. Which search can use it to skip most of the table?",
    "options": [
      "Books with more than 300 pages",
      "Books by authors named Morrison",
      "Books with “river” in the title",
      "Books published in 1987"
    ],
    "correctAnswer": "Books by authors named Morrison",
    "explanation": "The index is sorted by last name, so all the Morrisons sit together and can be reached in a few page reads. It says nothing about page counts, titles, or years, so those searches need another index or a scan.",
    "difficulty": "easy"
  },
  {
    "id": "cs_index_2",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "Each page of a B-tree index holds 50 links. The table has 125,000 rows, and the index pages are full. How many pages are read to fetch one row, counting the index pages and the table page?",
    "options": ["3", "4", "17", "2,500"],
    "correctAnswer": "4",
    "explanation": "50 × 50 × 50 = 125,000, so the index has 3 levels. That is 3 index pages, plus 1 table page for the row itself. Halving the rows one check at a time would take about 17 checks, but each page here splits them 50 ways.",
    "difficulty": "medium"
  },
  {
    "id": "cs_index_3",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A bookings table has a B-tree index on date. You ask for all bookings from March 1 to March 7. How does the database use the index to find them?",
    "options": [
      "It starts at the root again for each booking it finds",
      "It reads every leaf and keeps the dates that match",
      "It goes down once to March 1, then reads along the leaves until it passes March 7",
      "It cannot use the index, because an index finds only exact values"
    ],
    "correctAnswer": "It goes down once to March 1, then reads along the leaves until it passes March 7",
    "explanation": "The leaves are in date order and linked to their neighbors. Once the search reaches March 1, the other matches come right after it. The first date after March 7 tells the database to stop.",
    "difficulty": "medium"
  },
  {
    "id": "cs_index_4",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A weather table receives thousands of new readings every second and has six indexes. Its only query is a nightly report that reads nearly every row. Inserts are falling behind. What is the best first step?",
    "options": [
      "Add a seventh index to speed up the inserts",
      "Keep the indexes, because they cost nothing until a query uses them",
      "Remove indexes that neither the report nor a data rule needs",
      "Run the report more often, so the indexes are used more"
    ],
    "correctAnswer": "Remove indexes that neither the report nor a data rule needs",
    "explanation": "Each insert must update all six indexes, and some updates split pages. The report reads nearly every row, so a full scan suits it and the indexes save little. Check first for indexes that enforce a rule, such as no duplicate readings.",
    "difficulty": "hard"
  },
  {
    "id": "physics_thermo_1",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "In each cycle, an engine takes in 500 J of energy from a flame, turns a shaft with 150 J, and passes the rest to cooling water. Which description is correct?",
    "options": [
      "500 J of heat in, 150 J of work out, 350 J of heat out",
      "500 J of work in, 150 J of heat out, 350 J of work out",
      "500 J of heat in, 150 J of work out, 350 J destroyed",
      "500 J of heat in, 150 J of work out, 650 J of heat out"
    ],
    "correctAnswer": "500 J of heat in, 150 J of work out, 350 J of heat out",
    "explanation": "The flame and the water exchange energy with the engine because of temperature differences, so those transfers are heat. Turning a shaft is work. The engine ends each cycle as it started, so 500 J in must equal 150 J + 350 J out.",
    "difficulty": "easy"
  },
  {
    "id": "physics_thermo_2",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "A large tank at 400 K passes 1,200 J of heat straight to a large room at 300 K. No engine is involved, and both temperatures stay steady. What happens to the total entropy?",
    "options": [
      "It falls by 1 J/K",
      "It stays the same, because the energy is conserved",
      "It rises by 1 J/K",
      "It rises by 7 J/K"
    ],
    "correctAnswer": "It rises by 1 J/K",
    "explanation": "The tank loses 1,200 ÷ 400 = 3 J/K and the room gains 1,200 ÷ 300 = 4 J/K, so the total rises by 1 J/K. Energy is conserved, but a chance to get work from that heat has been lost.",
    "difficulty": "medium"
  },
  {
    "id": "physics_thermo_3",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "An engine runs between a boiler at 227 °C and a river at 27 °C. What is the highest efficiency it could have? (Add 273 to change °C to kelvin.)",
    "options": ["12%", "40%", "60%", "88%"],
    "correctAnswer": "40%",
    "explanation": "In kelvin, the temperatures are 500 K and 300 K, so the limit is 1 − 300 ÷ 500 = 40%. Using Celsius gives 1 − 27 ÷ 227 = 88%, which is wrong because 0 °C is not zero temperature. 60% is the share of heat that must go to the river.",
    "difficulty": "medium"
  },
  {
    "id": "physics_thermo_4",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "A heat pump uses 1 kJ of electricity and delivers 4 kJ of heat to a house. On a much colder day, it delivers only 2.5 kJ for each 1 kJ. Which explanation fits both facts?",
    "options": [
      "It creates 3 kJ of energy on the mild day, and creates less in the cold",
      "It moves heat in from outdoors, and a larger temperature gap means more work for each joule delivered",
      "It turns electricity into heat with 400% efficiency, and the cold slows the electricity down",
      "It stores heat on mild days and releases it on cold days"
    ],
    "correctAnswer": "It moves heat in from outdoors, and a larger temperature gap means more work for each joule delivered",
    "explanation": "On the mild day, 3 kJ comes from the outdoor air and 1 kJ from electricity, so the energy balances. The least work needed is 1 − cold ÷ hot for each joule delivered. That share grows as the outdoor air gets colder.",
    "difficulty": "hard"
  },
  {
    "id": "bio_evo_1",
    "type": "multiple-choice",
    "category": "Biology",
    "question": "A sample of 50 beetles has 20 with genotype GG, 20 with Gg, and 10 with gg. What is the frequency of allele G?",
    "options": ["40%", "50%", "60%", "80%"],
    "correctAnswer": "60%",
    "explanation": "The 50 beetles carry 100 copies of the gene. G makes up 20 × 2 + 20 = 60 of them, so its frequency is 60%. 40% is the share of beetles that are GG, and 80% is the share with at least one G.",
    "difficulty": "easy"
  },
  {
    "id": "bio_evo_2",
    "type": "multiple-choice",
    "category": "Biology",
    "question": "Two types of a plant each live for one summer. Type X stays healthy until autumn and leaves 30 surviving offspring on average. Type Y dies in July but leaves 60. What is the relative fitness of X compared with Y?",
    "options": [
      "0.5, because X leaves half as many offspring",
      "2, because X lives longer",
      "1, because both types reproduce",
      "It cannot be found without knowing which type is stronger"
    ],
    "correctAnswer": "0.5, because X leaves half as many offspring",
    "explanation": "Fitness counts surviving offspring, so X compared with Y is 30 ÷ 60 = 0.5. A longer or healthier life raises fitness only if it leads to more offspring.",
    "difficulty": "medium"
  },
  {
    "id": "bio_evo_3",
    "type": "multiple-choice",
    "category": "Biology",
    "question": "A harmful recessive allele has a frequency of 20% in a large population with random mating. In 1,000 births, about 40 have two copies and 320 have one copy. What share of the harmful copies are in carriers with no symptoms?",
    "options": ["20%", "32%", "80%", "89%"],
    "correctAnswer": "80%",
    "explanation": "The carriers hold 320 copies, and the 40 affected individuals hold 80, so carriers have 320 ÷ 400 = 80%. Selection cannot act on those copies. 89% comes from counting individuals (320 ÷ 360) instead of copies.",
    "difficulty": "medium"
  },
  {
    "id": "bio_evo_4",
    "type": "multiple-choice",
    "category": "Biology",
    "question": "Ten large, separate populations of a fish started with very different frequencies of allele M, from 10% to 90%. They live in similar environments. Many generations later, M is close to 70% in all ten and stays there. Which explanation fits best?",
    "options": [
      "Genetic drift moved every population to the same frequency",
      "Fish with one copy of each allele leave the most offspring",
      "M is dominant, so it settles at about 70%",
      "Fish with two copies of M leave the most offspring"
    ],
    "correctAnswer": "Fish with one copy of each allele leave the most offspring",
    "explanation": "When fish with both alleles do best, selection raises M when it is rare and lowers it when it is common, so every population moves to the same balance. Drift is random and would not bring ten populations together. If MM did best, M would keep rising toward 100%.",
    "difficulty": "hard"
  },
  {
    "id": "stats_montecarlo_1",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "A garden is a rectangle of 4 m by 5 m with an oddly shaped pond inside. A computer picks 1,000 random points in the garden, and 300 of them land in the pond. What is the best estimate of the pond's area?",
    "options": ["3 m²", "6 m²", "14 m²", "It cannot be estimated without a formula for the shape"],
    "correctAnswer": "6 m²",
    "explanation": "The points land evenly over the garden, so the share in the pond estimates the pond's share of the area. That is 300 ÷ 1,000 = 30% of 20 m², or 6 m². No formula for the shape is needed. 14 m² is the area outside the pond.",
    "difficulty": "easy"
  },
  {
    "id": "stats_montecarlo_2",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "Ana and Ben simulate the same board game with the same correct rules. Ana uses 100 runs and estimates a 62% chance that the first player wins. Ben uses 10,000 runs and estimates 55%. What should they conclude?",
    "options": [
      "One of them made a mistake, because the same rules must give the same estimate",
      "The best estimate is 58.5%, halfway between the two",
      "Ana's estimate is better, because fewer runs leave less room for error",
      "Ben's estimate is more reliable, and a 7-point gap is normal with only 100 runs"
    ],
    "correctAnswer": "Ben's estimate is more reliable, and a 7-point gap is normal with only 100 runs",
    "explanation": "The error is usually less than 1 ÷ √runs. That is 10 points for Ana and 1 point for Ben, so the two results fit together. A simple average would give Ana's 100 runs as much weight as Ben's 10,000.",
    "difficulty": "medium"
  },
  {
    "id": "stats_montecarlo_3",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "A toy robot moves 10 cm left or right with equal chance at every step. After 100 steps, it is typically about 1 m from its start. After how many steps in total is it typically about 3 m away?",
    "options": ["300", "900", "3,000", "Never, because left and right cancel"],
    "correctAnswer": "900",
    "explanation": "Typical distance grows with the square root of the steps, so 3 times the distance needs 3 × 3 = 9 times the steps. Check: √900 = 30 steps of 10 cm, which is 3 m. Left and right cancel in the average over many robots, but a single robot still wanders away.",
    "difficulty": "medium"
  },
  {
    "id": "stats_montecarlo_4",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "In a game, you gain 1 point in 52% of rounds and lose 1 point in the rest. A simulation with independent rounds and one million runs gives a 2% chance of being below zero after 2,500 rounds. You then learn that wins and losses come in streaks, although 52% of rounds are still wins overall. What does this mean for the 2%?",
    "options": [
      "It is probably too low, because streaks widen the spread but leave the average gain the same",
      "It is still right, because the overall win rate has not changed",
      "It is probably too high, because winning streaks add to the average gain",
      "It is uncertain only because one million runs are too few"
    ],
    "correctAnswer": "It is probably too low, because streaks widen the spread but leave the average gain the same",
    "explanation": "The average gain is 2,500 × (0.52 − 0.48) = 100 points either way. With independent rounds, the typical spread is about 50 points, so zero is two spreads below the average. Streaks make steps cancel less, so the spread grows and more games end below zero. The independence rule was wrong, and more runs would not fix it.",
    "difficulty": "hard"
  },
  {
    "id": "stats_clt_1",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "A bakery weighs 25 random rolls every day and writes down only their average weight. After 300 days, it makes a chart of the 300 averages. What does the chart show?",
    "options": [
      "How much single rolls differ in weight",
      "How much the average of 25 rolls varies from sample to sample",
      "How much the average of 300 rolls varies from sample to sample",
      "The exact true average weight of all rolls"
    ],
    "correctAnswer": "How much the average of 25 rolls varies from sample to sample",
    "explanation": "Each point on the chart is the average of one sample of 25 rolls, so the chart approximates the sampling distribution for samples of 25. Single rolls vary more than these averages. The number 300 is how many samples there are, not the size of each one.",
    "difficulty": "easy"
  },
  {
    "id": "stats_clt_2",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "The averages of 36 random delivery times typically land about 2 minutes from the true average. A company wants this distance to be about 1 minute. How many deliveries should each sample contain?",
    "options": ["18", "72", "144", "1,296"],
    "correctAnswer": "144",
    "explanation": "The standard error shrinks with the square root of the sample size, so half the distance needs 4 times the deliveries: 4 × 36 = 144. Doubling to 72 would only reduce the distance to about 1.4 minutes.",
    "difficulty": "medium"
  },
  {
    "id": "stats_clt_3",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "Most repairs at a phone shop take about 20 minutes, but some take several hours. Which chart should look most like a bell curve?",
    "options": [
      "The times of 100,000 single repairs",
      "The times of the 200 repairs in one random sample",
      "The longest repair in each of 5,000 random samples of 200",
      "The average repair time in each of 5,000 random samples of 200"
    ],
    "correctAnswer": "The average repair time in each of 5,000 random samples of 200",
    "explanation": "The central limit theorem is about averages of large samples. Charts of single repairs keep the long tail, however many repairs you record. The longest repair is one extreme value, not an average, so high and low values do not balance out.",
    "difficulty": "medium"
  },
  {
    "id": "stats_clt_4",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "A cycling website asks its visitors how long they travel to work. The 10,000 answers have an average of 24 minutes and a standard deviation of 10 minutes. The website reports: “The average for all workers in the city is very likely between 23.8 and 24.2 minutes.” What is the main problem?",
    "options": [
      "The range should be 4 to 44 minutes, because the standard deviation is 10 minutes",
      "The range covers only chance error, and the visitors may differ from other workers",
      "The range is too narrow, because 10,000 answers are too few for a large city",
      "The range is not valid, because travel times do not follow a bell curve"
    ],
    "correctAnswer": "The range covers only chance error, and the visitors may differ from other workers",
    "explanation": "The calculation is correct: 10 ÷ √10,000 = 0.1, and two standard errors are 0.2 minutes. But it describes people who visit a cycling website and choose to answer. The range 4 to 44 is about single travel times, not the average. With 10,000 answers, averages are close to a bell curve even if single times are not.",
    "difficulty": "hard"
  },
  {
    "id": "cs_descent_1",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A model is trained with gradient descent and no momentum. The learning rate never changes, but the steps get shorter as the model gets close to a low point. Why?",
    "options": [
      "The slope gets flatter near the low point",
      "The learning rate falls on its own",
      "The loss becomes negative",
      "The model uses less data for each step"
    ],
    "correctAnswer": "The slope gets flatter near the low point",
    "explanation": "Each step is the learning rate times the slope. Near the bottom of a smooth valley the slope approaches 0, so the steps shrink even though the learning rate is fixed.",
    "difficulty": "easy"
  },
  {
    "id": "cs_descent_2",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "The last step moved w by +0.4. Now the slope is +3, the learning rate is 0.1, and momentum is 0.5. How does w move next?",
    "options": [
      "It moves by −0.3",
      "It moves by −0.1",
      "It moves by +0.2",
      "It moves by +0.5"
    ],
    "correctAnswer": "It moves by −0.1",
    "explanation": "The push is −0.1 × 3 = −0.3, and the carry is 0.5 × 0.4 = +0.2. Together they give −0.1. The slope now pushes left, but the carry cancels part of that push. An answer of −0.3 ignores momentum, and +0.2 ignores the slope.",
    "difficulty": "medium"
  },
  {
    "id": "cs_descent_3",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "You train the same model from 10 random starting points. Seven runs settle at a loss of 0.8 and three settle at 0.3. Which conclusion is justified?",
    "options": [
      "The lowest possible loss is 0.8, because most runs ended there",
      "The lowest possible loss is 0.3, because no run went lower",
      "The best loss found is 0.3, but a lower one may exist",
      "The seven runs at 0.8 only needed more steps"
    ],
    "correctAnswer": "The best loss found is 0.3, but a lower one may exist",
    "explanation": "The starting point decides which valley a run reaches. Seven runs show only that many starts lead to 0.8, not that it is the best. Ten starts may also have missed a lower valley. Runs that have settled have a slope of about 0, so more steps with the same settings would not move them.",
    "difficulty": "medium"
  },
  {
    "id": "cs_descent_4",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "Two runs use the same loss curve, starting point, and learning rate. Run A has no momentum and settles at a loss of 0.2. Run B has momentum 0.9 and settles at a loss of 1.55. What is the best explanation?",
    "options": [
      "Run B stopped too early and would reach 0.2 with more steps",
      "Momentum changed the loss curve and raised its lowest point",
      "Run B rolled past the lower valley and settled in a higher one",
      "Momentum made run B follow the slope uphill"
    ],
    "correctAnswer": "Run B rolled past the lower valley and settled in a higher one",
    "explanation": "Momentum keeps part of each step, so run B still had speed when it reached the lower valley. It rolled through, crossed a hill, and lost its speed in a higher valley. Momentum changes how w moves, not the curve, and the push from the slope always points downhill. Once run B has settled, more steps do not help.",
    "difficulty": "hard"
  },
  {
    "id": "info_huffman_1",
    "type": "multiple-choice",
    "category": "Information Theory",
    "question": "A message contains E 9 times, T 6 times, A 5 times, X twice, and Q once. Which two letters does Huffman’s method join first?",
    "options": [
      "E and T",
      "X and Q",
      "A and X",
      "E and Q"
    ],
    "correctAnswer": "X and Q",
    "explanation": "Huffman’s method joins the two smallest counts, here 2 and 1. This join adds one bit to only 3 letters of the message. The rarest letters end up deepest in the tree, where long codes cost the least.",
    "difficulty": "easy"
  },
  {
    "id": "info_huffman_2",
    "type": "multiple-choice",
    "category": "Information Theory",
    "question": "A prefix code uses A = 0, B = 10, C = 110, and D = 111. You receive 1100100. What is the message?",
    "options": [
      "CABA",
      "CAAB",
      "DABA",
      "CBAA"
    ],
    "correctAnswer": "CABA",
    "explanation": "Follow the bits until you reach a letter, then start again: 110 is C, 0 is A, 10 is B, and 0 is A. You never have to look ahead, because no code is the start of another.",
    "difficulty": "medium"
  },
  {
    "id": "info_huffman_3",
    "type": "multiple-choice",
    "category": "Information Theory",
    "question": "You want to read each letter as soon as its last bit arrives, with no separators. Which set of codes allows this?",
    "options": [
      "0, 01, 10, 11",
      "1, 10, 100, 000",
      "00, 11, 110, 01",
      "1, 01, 001, 000"
    ],
    "correctAnswer": "1, 01, 001, 000",
    "explanation": "No code in this set is the start of another. In the other sets, 0 is the start of 01, 1 is the start of 10, and 11 is the start of 110. After reading those shorter codes, you could not yet tell whether the letter was finished.",
    "difficulty": "medium"
  },
  {
    "id": "info_huffman_4",
    "type": "multiple-choice",
    "category": "Information Theory",
    "question": "Huffman coding shrinks a large text file by 40%. You run Huffman coding again on the bytes of the compressed file, and it hardly gets any smaller. What is the best explanation?",
    "options": [
      "The prefix rule allows each file to be compressed only once",
      "In the compressed file, all byte values are about equally common",
      "The second run removes information that the first run needs",
      "The second tree joined the largest groups first"
    ],
    "correctAnswer": "In the compressed file, all byte values are about equally common",
    "explanation": "Huffman coding saves space by giving common symbols shorter codes. The first run already used up most of the difference between common and rare bytes. With nearly equal counts, almost every byte gets a code of about 8 bits, and the second code table takes extra space.",
    "difficulty": "hard"
  },
  {
    "id": "cs_dp_1",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "In a number sequence, F(0) = 0, F(1) = 1, and every later term is the sum of the two before it. Plain recursion does 7 additions to find F(5). How many additions are needed if each answer is saved the first time?",
    "options": [
      "1",
      "4",
      "7",
      "10"
    ],
    "correctAnswer": "4",
    "explanation": "F(2), F(3), F(4), and F(5) each need one addition, and F(0) and F(1) are given. Plain recursion does more because it works out F(3) twice and F(2) three times.",
    "difficulty": "easy"
  },
  {
    "id": "cs_dp_2",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "Your coins are worth 1, 4, and 5. The fewest coins for 3 is 3, for 4 is 1, and for 7 is 3. What is the fewest coins for 8?",
    "options": [
      "2",
      "3",
      "4",
      "8"
    ],
    "correctAnswer": "2",
    "explanation": "Coin 1 leaves 7, for a total of 4. Coin 4 leaves 4, for a total of 2. Coin 5 leaves 3, for a total of 4. The best is 4 + 4. Taking the largest coin first gives 5 + 1 + 1 + 1, which uses four coins.",
    "difficulty": "medium"
  },
  {
    "id": "cs_dp_3",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "You are filling a table called best, with cells 0 to 50. Cell 50 is known. Every other cell i is worked out from cells i + 1 and i + 5, ignoring any cell past 50. Which order works?",
    "options": [
      "From cell 0 up to cell 49",
      "From cell 49 down to cell 0",
      "Even cells first, then odd cells",
      "Any order, because the table has a cell for every answer"
    ],
    "correctAnswer": "From cell 49 down to cell 0",
    "explanation": "Each cell needs cells with higher numbers, so those must be filled first. Tabulation starts from the known case, which is not always cell 0. In any other order, some cell would be worked out before the answers it needs exist.",
    "difficulty": "medium"
  },
  {
    "id": "cs_dp_4",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "You want the fewest coins that pay 1,000, using coins worth 50 and 100. One program uses memoization. Another fills a table with a cell for every amount from 0 to 1,000. How do they compare?",
    "options": [
      "Both work out 1,001 amounts",
      "Memoization works out 21 amounts, and the table works out 1,001",
      "Memoization works out 1,001 amounts, and the table works out 21",
      "The table is exact, but memoization may miss the best answer"
    ],
    "correctAnswer": "Memoization works out 21 amounts, and the table works out 1,001",
    "explanation": "Starting from 1,000, subtracting 50 or 100 reaches only multiples of 50: 0, 50, 100, and so on up to 1,000. That is 21 amounts. The table fills every cell, including amounts like 37 that are never needed. Both programs find the same answer, 10 coins.",
    "difficulty": "hard"
  },
  {
    "id": "cs_tcp_1",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A new TCP connection starts with a congestion window of 3 packets. It is in slow start and no packets are lost. What is the window after 4 round trips?",
    "options": [
      "7 packets",
      "12 packets",
      "48 packets",
      "81 packets"
    ],
    "correctAnswer": "48 packets",
    "explanation": "In slow start the window doubles every round trip: 3, 6, 12, 24, 48. You get 7 if you add 1 each time, which is the rule after slow start. The name is misleading: slow start begins small but grows fast.",
    "difficulty": "easy"
  },
  {
    "id": "cs_tcp_2",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A sender has finished slow start. At a window of 40 packets, it learns about a loss from three duplicate ACKs. How many round trips without another loss does it need to reach a window of 40 again?",
    "options": [
      "1",
      "2",
      "20",
      "40"
    ],
    "correctAnswer": "20",
    "explanation": "The loss halves the window to 20. It then grows by 1 packet per round trip, so it needs 20 round trips. It would need only 1 if it doubled, but the new threshold is 20, so slow start does not run again.",
    "difficulty": "medium"
  },
  {
    "id": "cs_tcp_3",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "Two downloads each lose a packet. Download X gets three duplicate ACKs and halves its window. Download Y gets no useful reply until its timer runs out, and restarts with a window of 1. Why is the reaction of Y stronger?",
    "options": [
      "Y lost a larger packet",
      "Duplicate ACKs show that later packets still arrive, but a timeout gives no such sign",
      "A timeout proves that the receiver has shut down",
      "Duplicate ACKs show that X did not lose a packet"
    ],
    "correctAnswer": "Duplicate ACKs show that later packets still arrive, but a timeout gives no such sign",
    "explanation": "Each duplicate ACK is sent because a later packet reached the receiver, so the path still works. After a timeout, the sender does not know how much the network can carry, so it starts again carefully. A timeout is not proof that the receiver is gone.",
    "difficulty": "medium"
  },
  {
    "id": "cs_tcp_4",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "During a large upload, your video call starts to lag. The round-trip time has risen from 20 ms to 400 ms, but almost no packets are lost. The upload slows down only when it notices a loss. What is the most likely cause?",
    "options": [
      "The upload window is too small to fill the link",
      "The router has a very long queue, and the upload keeps it nearly full",
      "The upload is in slow start, so it sends too slowly",
      "The router drops the packets of the call to protect the upload"
    ],
    "correctAnswer": "The router has a very long queue, and the upload keeps it nearly full",
    "explanation": "Packets of the call wait behind packets of the upload, so they arrive late but are not lost. The upload gets no warning until the queue overflows, so it keeps the queue long. A bigger queue would make the delay worse. This problem is called bufferbloat.",
    "difficulty": "hard"
  },
  {
    "id": "cs_float_1",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "In most programming languages, 0.5 + 0.25 is exactly equal to 0.75, but 0.1 + 0.2 is not exactly equal to 0.3. What explains the difference?",
    "options": [
      "0.5, 0.25, and 0.75 are sums of halves and quarters, so binary stores them exactly",
      "0.1 and 0.2 are too small for a computer to add",
      "0.1 + 0.2 has fewer digits after the point, so it is rounded more",
      "The computer adds larger numbers more carefully"
    ],
    "correctAnswer": "0.5, 0.25, and 0.75 are sums of halves and quarters, so binary stores them exactly",
    "explanation": "Binary can store a fraction exactly if its bottom number is a power of two: 1/2, 1/4, and 3/4 fit. 0.1, 0.2, and 0.3 have a factor of 5 in the bottom number (1/10, 1/5, 3/10), so all three are rounded before you start. Size is not the reason: 0.125 is smaller than 0.2 and is exact.",
    "difficulty": "easy"
  },
  {
    "id": "cs_float_2",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A web page receives the order number 9007199254740993 and stores it as a double-precision number. The page shows 9007199254740992. What happened?",
    "options": [
      "The number is too large to store, so the computer picked a random one",
      "At this size the gap between stored numbers is 2, so this odd number does not exist in the format",
      "The last digit was cut off to save space on the screen",
      "Whole numbers are always rounded down to an even number"
    ],
    "correctAnswer": "At this size the gap between stored numbers is 2, so this odd number does not exist in the format",
    "explanation": "Double precision has 53 significant bits, so every whole number up to 2⁵³ = 9007199254740992 fits. Above that the gap is 2, and odd numbers are rounded to an even neighbor. Smaller whole numbers are stored exactly, whether odd or even. Long ID numbers are safer as text.",
    "difficulty": "medium"
  },
  {
    "id": "cs_float_3",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A test adds 0.1 ten times in double precision and checks whether the total is exactly 1. The test fails, because the total is 0.9999999999999999. What is the best way to fix the test?",
    "options": [
      "Add 0.1 one more time",
      "Check whether the difference from 1 is smaller than a small limit, such as 0.000000001",
      "Run the test again until it passes",
      "Check whether the total is less than 1"
    ],
    "correctAnswer": "Check whether the difference from 1 is smaller than a small limit, such as 0.000000001",
    "explanation": "The total has a normal rounding error of about 0.0000000000000001. A small limit accepts this error but still finds real mistakes. Running the test again gives the same total. Checking for “less than 1” would also accept a very wrong total, such as 0.2.",
    "difficulty": "medium"
  },
  {
    "id": "cs_float_4",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A program in double precision adds 10¹⁶ and ten 1s. Near 10¹⁶, the gap between stored numbers is 2, and a tie between 10¹⁶ and the next number is rounded to 10¹⁶. Order A starts with 10¹⁶ and adds the 1s one at a time. Order B adds the ten 1s first and then adds 10¹⁶. What are the results?",
    "options": [
      "Both give 10¹⁶ + 10",
      "A gives 10¹⁶, and B gives 10¹⁶ + 10",
      "A gives 10¹⁶ + 10, and B gives 10¹⁶",
      "Both give 10¹⁶"
    ],
    "correctAnswer": "A gives 10¹⁶, and B gives 10¹⁶ + 10",
    "explanation": "In order A, each sum 10¹⁶ + 1 is halfway between two stored numbers and is rounded back to 10¹⁶. All ten 1s are lost. In order B, the 1s first make 10. This is a multiple of the gap, so 10¹⁶ + 10 is stored exactly. Adding small numbers first protects them.",
    "difficulty": "hard"
  },
  {
    "id": "finance_option_1",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "You own a put option with a strike of $60. On its last day, the share costs $75. What should you do, and what is the put worth?",
    "options": [
      "Use it, because it is worth $15",
      "You must use it, so it costs you $15",
      "Let it expire, because it is worth $0",
      "Let it expire, and pay the seller $15"
    ],
    "correctAnswer": "Let it expire, because it is worth $0",
    "explanation": "A put is a right to sell for $60, and you would not sell for $60 what the market buys for $75. You never have to use an option, so its payoff is $0, not −$15. A call with the same strike would be worth $15.",
    "difficulty": "easy"
  },
  {
    "id": "finance_option_2",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "You do not own the share. You pay $4 for a put option with a strike of $50. At which share price on the last day do you break even?",
    "options": [
      "$46",
      "$50",
      "$54",
      "$4"
    ],
    "correctAnswer": "$46",
    "explanation": "A put gains when the share falls below the strike. At $46 it pays $50 − $46 = $4, which exactly covers the premium. At $50 it pays nothing, so you have lost the $4. The answer $54 is the break-even price of a call with the same strike and premium.",
    "difficulty": "medium"
  },
  {
    "id": "finance_option_3",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "Someone sells a put option with a strike of $80 and receives a premium of $5. The share ends at $60. What is the seller’s result?",
    "options": [
      "A gain of $5",
      "A loss of $5",
      "A gain of $15",
      "A loss of $15"
    ],
    "correctAnswer": "A loss of $15",
    "explanation": "The buyer uses the put, so the seller must pay $80 for a share worth $60. That costs $20, and the $5 premium reduces the loss to $15. The seller would keep the full $5 only if the share ended at $80 or more. The buyer’s result is the opposite: a gain of $15.",
    "difficulty": "medium"
  },
  {
    "id": "finance_option_4",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "A farmer will sell wheat at the market price after the harvest. To protect against a low price, she buys put options with a strike of $5.00 a bushel for $0.30 a bushel. They cover her whole harvest. What will she receive per bushel, after the premium?",
    "options": [
      "At least $5.00, and $7.00 if the market price is $7.00",
      "Exactly $4.70, whatever the market price is",
      "At least $4.70, and $6.70 if the market price is $7.00",
      "At least $5.30, and $7.30 if the market price is $7.00"
    ],
    "correctAnswer": "At least $4.70, and $6.70 if the market price is $7.00",
    "explanation": "Below $5.00 she uses the puts and sells for $5.00, so she never gets less than $5.00 − $0.30 = $4.70. At $7.00 she ignores the puts, sells at the market price, and is down only the premium. Receiving the same amount at every price would need an agreement to sell at a fixed price, which also removes the gain.",
    "difficulty": "hard"
  },
  {
    "id": "game_auction_1",
    "type": "multiple-choice",
    "category": "Game Theory",
    "question": "In a secret auction, the highest bid wins and the winner pays the second-highest bid. A guitar is worth $200 to you. You bid $250, and the next bid is $230. What is your result?",
    "options": [
      "You gain $20, because you paid less than your bid",
      "You lose $30, because you paid $230",
      "You lose $50, because you paid $250",
      "You gain $0, because you won"
    ],
    "correctAnswer": "You lose $30, because you paid $230",
    "explanation": "You pay the second-highest bid, $230, for a guitar worth $200 to you. Compare the price with your value, not with your bid. An honest bid of $200 would have lost, and you would have ended with $0. Bidding above your value adds only wins like this one.",
    "difficulty": "easy"
  },
  {
    "id": "game_auction_2",
    "type": "multiple-choice",
    "category": "Game Theory",
    "question": "The winner of a secret auction pays their own bid. A desk is worth $100 to you. You think that a bid of $60 wins half the time, $80 wins 70% of the time, and $100 always wins. Which bid gives you the highest average gain?",
    "options": [
      "$60",
      "$80",
      "$100",
      "All three give the same average gain"
    ],
    "correctAnswer": "$60",
    "explanation": "Multiply what you keep by the chance to win. A bid of $60 gives $40 × 50% = $20, $80 gives $20 × 70% = $14, and $100 gives $0 × 100% = $0. The bid that wins most often is the worst one here, because it leaves you nothing.",
    "difficulty": "medium"
  },
  {
    "id": "game_auction_3",
    "type": "multiple-choice",
    "category": "Game Theory",
    "question": "A seller uses second-price auctions with honest bidders and tries a reserve price of $50. Four auctions have these pairs of values: $90 and $70, $80 and $20, $60 and $40, $30 and $10. How does the total income compare with having no reserve?",
    "options": [
      "It falls by $10, because one item is not sold",
      "It stays the same, because the bids are the same",
      "It rises by $40, because two prices go up",
      "It rises by $30, because the gains are bigger than the lost sale"
    ],
    "correctAnswer": "It rises by $30, because the gains are bigger than the lost sale",
    "explanation": "Without a reserve, the seller earns 70 + 20 + 40 + 10 = $140. With it, the prices are $70, $50, and $50, and the last item is not sold, so the total is $170. Two prices rise by $30 and $10, and one $10 sale is lost. Honest bidding stays best here, so the bids do not change.",
    "difficulty": "medium"
  },
  {
    "id": "game_auction_4",
    "type": "multiple-choice",
    "category": "Game Theory",
    "question": "A city has one free market stall and wants to give it to the trader who values it most. Only the traders know their own values, and they do not work together. Which rule fits this goal best?",
    "options": [
      "Ask each trader for their value, and give the stall free to the highest number",
      "Take secret bids. The highest bid wins and pays the second-highest bid",
      "Take secret bids. The highest bid wins, and every trader pays the average bid",
      "Give the stall to the trader who asks first"
    ],
    "correctAnswer": "Take secret bids. The highest bid wins and pays the second-highest bid",
    "explanation": "Under this rule, each trader’s best choice is to bid their true value, so the highest bid shows who values the stall most. If the stall is free, everyone has a reason to exaggerate. If everyone pays the average bid, your own bid changes what you pay even when you lose, so honesty is not safe. Asking first shows speed, not value.",
    "difficulty": "hard"
  },
  {
    "id": "bio_sir_1",
    "type": "multiple-choice",
    "category": "Biology",
    "question": "In a new outbreak, each case infects 0.4 people per day and stays infectious for 5 days. A medicine cuts the infectious time to 2 days. It does not change how many people a case infects per day. What does the SIR model predict if every case gets the medicine from the start?",
    "options": [
      "The outbreak grows as before, because the daily spread is the same",
      "The outbreak grows, but only half as fast",
      "The outbreak fades, because each case infects 0.8 people on average",
      "Nobody else is infected, because the medicine makes people immune"
    ],
    "correctAnswer": "The outbreak fades, because each case infects 0.8 people on average",
    "explanation": "R₀ is the daily spread multiplied by the infectious time. It falls from 0.4 × 5 = 2 to 0.4 × 2 = 0.8. People move from infectious to recovered faster, so each case has less time to infect others. A few more people may still be infected, but each group of cases is smaller than the one before.",
    "difficulty": "easy"
  },
  {
    "id": "bio_sir_2",
    "type": "multiple-choice",
    "category": "Biology",
    "question": "A disease has an R₀ of 4. In a town where everyone mixes evenly, 60% of people are already immune. One infectious visitor arrives. What does the SIR model predict?",
    "options": [
      "Cases grow at first, because each case infects 1.6 people on average",
      "Cases fade, because more than half of the town is immune",
      "Cases grow at first, because each case infects 2.4 people on average",
      "Cases grow as fast as with no immunity, because R₀ is still 4"
    ],
    "correctAnswer": "Cases grow at first, because each case infects 1.6 people on average",
    "explanation": "Only 40% of the people that a case meets can be infected, so each case infects 4 × 0.4 = 1.6 others. That is above 1, so cases grow, but more slowly than with no immunity. The number 2.4 comes from multiplying by the immune share instead of the susceptible share. For this disease, half is not enough: the threshold is 75%.",
    "difficulty": "medium"
  },
  {
    "id": "bio_sir_3",
    "type": "multiple-choice",
    "category": "Biology",
    "question": "A disease has an R₀ of 5. A vaccine makes 90 of every 100 vaccinated people fully immune and does nothing for the other 10. Nobody is immune yet, and everyone mixes evenly. About what share of people must be vaccinated to reach the herd immunity threshold?",
    "options": [
      "72%",
      "80%",
      "89%",
      "It cannot be reached with this vaccine"
    ],
    "correctAnswer": "89%",
    "explanation": "The threshold is 1 − 1/5 = 80% immune. Only 90% of vaccinated people become immune, so the vaccinated share must be 80% ÷ 90%, or about 89%. Vaccinating 80% would make only 72% immune, which is too few.",
    "difficulty": "medium"
  },
  {
    "id": "bio_sir_4",
    "type": "multiple-choice",
    "category": "Biology",
    "question": "A disease with an R₀ of 2 reaches a town of 1,000 people. Nobody is immune, and nobody changes their behavior. Cases start to fall when about 500 people have been infected. A reporter writes: “The threshold is reached, so the total will stay near 500.” What does the SIR model say?",
    "options": [
      "The reporter is right, because nobody can be infected after the threshold",
      "The total will be about 500, but only if the infectious people recover quickly",
      "Everyone will be infected, because there is no vaccine",
      "The total will be about 800, because the many current cases still infect others"
    ],
    "correctAnswer": "The total will be about 800, because the many current cases still infect others",
    "explanation": "At the threshold, each case infects about one other person, and about 150 people are infectious at that moment. New infections continue while the wave shrinks, and they add about 300 people. Not everyone is infected, because each case meets fewer and fewer susceptible people.",
    "difficulty": "hard"
  },
  {
    "id": "physics_optics_1",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "A ray of light crosses a flat boundary from clear material X into clear material Y. It bends away from the normal. What can you conclude?",
    "options": [
      "Light is slower in Y, so Y has the higher refractive index",
      "Light is faster in Y, so Y has the lower refractive index",
      "Light has the same speed in both, and only its direction changed",
      "Nothing, because the direction of the bend depends only on the angle"
    ],
    "correctAnswer": "Light is faster in Y, so Y has the lower refractive index",
    "explanation": "A ray bends away from the normal when it speeds up. A lower refractive index means faster light, so Y has the lower one. The angle affects how far the ray bends, but the two materials decide which way.",
    "difficulty": "easy"
  },
  {
    "id": "physics_optics_2",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "A ray in air meets a flat glass window at 40° from the normal. The two faces of the window are parallel. At what angle from the normal does the ray leave into the air on the other side?",
    "options": [
      "About 25°, the same as its angle inside the glass",
      "Less than 25°, because it bends toward the normal twice",
      "40°, because the second bend undoes the first",
      "More than 40°, because it speeds up as it leaves"
    ],
    "correctAnswer": "40°, because the second bend undoes the first",
    "explanation": "n × sin(angle) stays the same at each boundary: 1 × sin 40° = 1.5 × sin 25.4° = 1 × sin 40°. The ray leaves in its original direction, shifted slightly to one side. This is why a flat window does not distort the view as a lens does.",
    "difficulty": "medium"
  },
  {
    "id": "physics_optics_3",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "Light travels inside a bare glass rod (n = 1.5) and hits the wall at 50° from the normal. In air (n = 1), the critical angle is about 42°, so the light stays in. The rod is then placed in water (n = 1.33). What happens at the wall now?",
    "options": [
      "Some light escapes, because the critical angle rises to about 62°",
      "All the light stays in, because 50° is still above 42°",
      "All the light stays in, because water has a higher n than air",
      "Some light escapes, because the critical angle falls to about 28°"
    ],
    "correctAnswer": "Some light escapes, because the critical angle rises to about 62°",
    "explanation": "The sine of the critical angle is n outside ÷ n inside. In water it is 1.33 ÷ 1.5 = 0.887, which gives about 62°. The ray hits at only 50°, so part of it now passes into the water. The critical angle belongs to a pair of materials, not to the glass alone.",
    "difficulty": "medium"
  },
  {
    "id": "physics_optics_4",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "In air, a glass lens has a focal length of 10 cm. A bright slide 15 cm in front of it makes a sharp image on a screen. The slide, lens, and screen are then placed in water without changing the distances. The focal length becomes about 39 cm. Where must the screen go to show a sharp image?",
    "options": [
      "Closer to the lens, because water slows the light down",
      "Farther from the lens, because the focal length is longer",
      "In the same place, because the shape of the lens is the same",
      "Nowhere, because the slide is now inside the focal length"
    ],
    "correctAnswer": "Nowhere, because the slide is now inside the focal length",
    "explanation": "The focal length grows because glass and water have similar refractive indexes, so the rays bend less. The slide is now 15 cm from a lens with a 39 cm focal length. The rays still spread apart after the lens, so the image is virtual and no screen can show it. Moving the screen farther away would work only if the slide were beyond the focus.",
    "difficulty": "hard"
  },
  {
    "id": "astronomy_kepler_1",
    "type": "multiple-choice",
    "category": "Astronomy",
    "question": "Earth is closest to the Sun in early January and farthest away in early July. What follows from this?",
    "options": [
      "Earth moves fastest along its orbit in January",
      "Earth moves slowest along its orbit in January",
      "The line from the Sun to Earth sweeps more area each day in January",
      "Earth moves at the same speed all year, because its period is fixed"
    ],
    "correctAnswer": "Earth moves fastest along its orbit in January",
    "explanation": "The line to the Sun sweeps equal areas in equal times. In January the line is shorter, so Earth must move faster to sweep the same area. The difference is small, about 3%, because Earth’s orbit is almost a circle.",
    "difficulty": "easy"
  },
  {
    "id": "astronomy_kepler_2",
    "type": "multiple-choice",
    "category": "Astronomy",
    "question": "A comet orbits the Sun. Its nearest point is 1 AU from the Sun and its farthest point is 7 AU from the Sun. How long does one orbit take?",
    "options": [
      "1 year",
      "8 years",
      "About 18.5 years",
      "About 22.6 years"
    ],
    "correctAnswer": "8 years",
    "explanation": "The longest width of the ellipse is 1 + 7 = 8 AU, so the semi-major axis is 4 AU. Then 4³ = 64 = 8², which gives 8 years. Using the farthest distance, 7 AU, gives about 18.5 years. Using the full width, 8 AU, gives about 22.6 years.",
    "difficulty": "medium"
  },
  {
    "id": "astronomy_kepler_3",
    "type": "multiple-choice",
    "category": "Astronomy",
    "question": "Climbing from 1 AU to 2 AU from the Sun takes a probe an amount of energy E against gravity. How much more energy does it need to climb from 2 AU to a place extremely far away?",
    "options": [
      "Far more than E, because the distance is so much greater",
      "About half of E, because gravity is weaker there",
      "About E, the same again",
      "Almost none, because gravity ends soon after 2 AU"
    ],
    "correctAnswer": "About E, the same again",
    "explanation": "The depth of the well is proportional to 1 ÷ distance. From 1 AU to 2 AU, it changes from 1 to 1/2. From 2 AU to extremely far away, it changes from 1/2 to almost 0. Both changes are 1/2, so the first 1 AU costs as much as all the rest.",
    "difficulty": "medium"
  },
  {
    "id": "astronomy_kepler_4",
    "type": "multiple-choice",
    "category": "Astronomy",
    "question": "A spacecraft moves in a circular orbit around the Sun. It fires its engine briefly to gain speed in its direction of motion, but not enough to escape. Half an orbit later, how does it compare with its original circular orbit?",
    "options": [
      "It is farther from the Sun and moving faster than before the burn",
      "It is at the same distance from the Sun and moving faster than before the burn",
      "It is closer to the Sun and moving faster than before the burn",
      "It is farther from the Sun and moving slower than before the burn"
    ],
    "correctAnswer": "It is farther from the Sun and moving slower than before the burn",
    "explanation": "The burn raises the total energy, so the semi-major axis grows. The burn point becomes the nearest point, and half an orbit later the spacecraft is at its farthest point. During the climb it trades motion energy for height, and it arrives there slower than its original circular speed.",
    "difficulty": "hard"
  },
  {
    "id": "physics_circuits_1",
    "type": "multiple-choice",
    "category": "Electricity",
    "question": "An LED needs 2 V across it and a current of 10 mA. You connect it in series with a resistor to a 5 V supply. Which resistance gives the right current?",
    "options": [
      "200 ohms",
      "300 ohms",
      "500 ohms",
      "700 ohms"
    ],
    "correctAnswer": "300 ohms",
    "explanation": "The LED takes 2 V, so 3 V is left across the resistor. Then 3 V ÷ 0.010 A = 300 ohms. Using the full 5 V gives 500 ohms, but Ohm’s law needs the voltage across the resistor itself.",
    "difficulty": "easy"
  },
  {
    "id": "physics_circuits_2",
    "type": "multiple-choice",
    "category": "Electricity",
    "question": "Two 10 kΩ resistors in series divide 10 V, and the output is taken across the lower one. You then connect a device with a resistance of 10 kΩ to the output. What is the output voltage?",
    "options": [
      "5 V",
      "2.5 V",
      "About 6.7 V",
      "About 3.3 V"
    ],
    "correctAnswer": "About 3.3 V",
    "explanation": "The device is in parallel with the lower resistor, and two equal 10 kΩ paths act like 5 kΩ. The lower part now has 5 of the 15 kΩ in the path, so it gets one third of 10 V. Without the device, the output would be 5 V.",
    "difficulty": "medium"
  },
  {
    "id": "physics_circuits_3",
    "type": "multiple-choice",
    "category": "Electricity",
    "question": "A capacitor charges through a resistor and completes 63% of the change in 20 ms. You replace the resistor with one that has twice the resistance, and the capacitor with one that has half the capacitance. How long does 63% of the change take now?",
    "options": [
      "5 ms",
      "20 ms",
      "40 ms",
      "80 ms"
    ],
    "correctAnswer": "20 ms",
    "explanation": "The time constant is R × C. Twice the resistance and half the capacitance give the same product, so the time does not change. The current is smaller, but the capacitor also needs less charge.",
    "difficulty": "medium"
  },
  {
    "id": "physics_circuits_4",
    "type": "multiple-choice",
    "category": "Electricity",
    "question": "A resistor and a capacitor are in series, and the output is taken across the capacitor. The input is a constant 2 V plus a 1 V sine wave at 100 times the cutoff frequency. What is the output, after it settles?",
    "options": [
      "Almost 0 V, because the filter blocks the input",
      "A constant 2 V plus a sine wave of about 0.7 V",
      "Almost a constant 2 V, with a ripple of about 0.01 V",
      "A sine wave of about 1 V, with the constant part removed"
    ],
    "correctAnswer": "Almost a constant 2 V, with a ripple of about 0.01 V",
    "explanation": "Treat the two parts of the input separately. A constant voltage has a frequency of zero, so the capacitor charges to the full 2 V. At 100 times the cutoff, only about 1/100 of the wave gets through. Taking the output across the resistor would do the opposite and remove the constant part.",
    "difficulty": "hard"
  },
  {
    "id": "game_voting_1",
    "type": "multiple-choice",
    "category": "Game Theory",
    "question": "A team of 21 people orders food. Nine rank pizza, tacos, curry. Seven rank curry, tacos, pizza. Five rank tacos, curry, pizza. Which statement is true?",
    "options": [
      "Pizza has the most first choices, and it also beats tacos one against one",
      "Tacos have the fewest first choices, but they beat each other option one against one",
      "Curry has the most first choices, but it loses to pizza one against one",
      "No option beats both of the others one against one"
    ],
    "correctAnswer": "Tacos have the fewest first choices, but they beat each other option one against one",
    "explanation": "Tacos beat pizza 12 to 9, because the last two groups rank them higher. They beat curry 14 to 7, because the first and last groups do. Pizza has the most first choices, 9, but it loses both of its pairs. The choice of rule decides which of these facts counts.",
    "difficulty": "easy"
  },
  {
    "id": "game_voting_2",
    "type": "multiple-choice",
    "category": "Game Theory",
    "question": "In a committee, a majority prefers plan A to plan B, a majority prefers B to C, and a majority prefers C to A. The chair holds two votes: first between two plans, then between the winner and the third plan. Everyone votes honestly. Which plans can the chair make win by choosing the first pair?",
    "options": [
      "Only A, because it wins the first comparison",
      "Only the plan with the most first choices",
      "Any of the three plans",
      "None, because a cycle always ends in a tie"
    ],
    "correctAnswer": "Any of the three plans",
    "explanation": "The plan that joins last wins if it beats the winner of the first vote. Start with B against C: B wins and then loses to A. Start with A against C: C wins and then loses to B. Start with A against B: A wins and then loses to C. In a cycle, the agenda decides.",
    "difficulty": "medium"
  },
  {
    "id": "game_voting_3",
    "type": "multiple-choice",
    "category": "Game Theory",
    "question": "Voters give 2 points to their first choice and 1 point to their second. Three voters rank A, B, C, and two rank B, C, A. B wins with 7 points, and A has 6. Then the two voters move C to last place, so they rank B, A, C. Now A has 8 points and B has 7. What does this show?",
    "options": [
      "The two voters changed their minds about A and B",
      "The points were added incorrectly, because A cannot gain support",
      "A majority preferred B to A before the change",
      "The order of A and B changed only because C moved"
    ],
    "correctAnswer": "The order of A and B changed only because C moved",
    "explanation": "The two voters prefer B to A in both cases, and the three voters prefer A to B in both cases. Only the place of C is different, but that gives A two more points. So the points rule does not meet the independence condition. A majority of 3 to 2 preferred A to B all the time.",
    "difficulty": "medium"
  },
  {
    "id": "game_voting_4",
    "type": "multiple-choice",
    "category": "Game Theory",
    "question": "A company sells a voting rule for ranked ballots with four options. It says that the rule always gives a full group ranking, always follows a unanimous preference, and never lets one voter decide everything. Suppose all of this is true. What does Arrow’s theorem tell you?",
    "options": [
      "For some ballots, the group’s order of two options depends on where voters place another option",
      "The rule must produce a majority cycle for some ballots",
      "The company must be wrong, because no rule can have these three properties",
      "The rule gives an unfair result in every election"
    ],
    "correctAnswer": "For some ballots, the group’s order of two options depends on where voters place another option",
    "explanation": "The three properties are possible together. A points rule has all of them. The theorem says that they cannot be combined with independence, so independence must fail for some ballots. It does not say how often this happens, and it does not say that every result is unfair.",
    "difficulty": "hard"
  },
  {
    "id": "cs_queue_1",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A warehouse receives 200 parcels per day and sends out 200 per day. On average, 600 parcels are in the building. How long does a parcel stay there on average?",
    "options": [
      "A third of a day",
      "1 day, because as many leave as arrive",
      "3 days",
      "It cannot be known without tracking single parcels"
    ],
    "correctAnswer": "3 days",
    "explanation": "Little’s law says that the number inside is the rate times the time. So the time is the number divided by the rate: 600 ÷ 200 per day = 3 days. You do not need to follow any single parcel.",
    "difficulty": "easy"
  },
  {
    "id": "cs_queue_2",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "One agent answers a help line. Calls arrive at random, and their length is random with an average of 5 minutes. The wait follows the rule: service time × load ÷ (1 − load). At 80% load, callers wait 20 minutes on average. The manager wants a load of 90%. What will the average wait be?",
    "options": [
      "45 minutes",
      "22.5 minutes",
      "25 minutes",
      "20 minutes, because the load is still below 100%"
    ],
    "correctAnswer": "45 minutes",
    "explanation": "5 × 0.9 ÷ 0.1 = 45 minutes. The load rises only a little, but the agent’s free time falls by half, from 20% to 10%. Because the calls are random, that free time is needed to clear the line after a busy moment.",
    "difficulty": "medium"
  },
  {
    "id": "cs_queue_3",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A hotel laundry can wash 30 loads per hour, dry 20, and fold 25. There are always more loads waiting to be washed. The hotel buys new dryers and can now dry 40 loads per hour. How many loads per hour are finished now?",
    "options": [
      "40, the new speed of the dryers",
      "30, the speed of the washers",
      "20, because the washers did not change",
      "25, because folding is now the slowest step"
    ],
    "correctAnswer": "25, because folding is now the slowest step",
    "explanation": "Before, drying was the bottleneck and 20 loads per hour came out. Now the lowest capacity is folding, with 25. The output rises by 5, not by 20, because the bottleneck moved. More dryers would not help any further.",
    "difficulty": "medium"
  },
  {
    "id": "cs_queue_4",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A software team finishes 5 tasks per week and has 20 tasks in progress on average. Code review is the slowest step. The team decides to have only 10 tasks in progress. The reviewers still always have something to review. What happens after a few weeks?",
    "options": [
      "The team finishes 2.5 tasks per week, and each takes 4 weeks",
      "The team finishes 5 tasks per week, and each takes 2 weeks",
      "The team finishes 10 tasks per week, and each takes 1 week",
      "Nothing changes, because the reviewers are not faster"
    ],
    "correctAnswer": "The team finishes 5 tasks per week, and each takes 2 weeks",
    "explanation": "Review sets the output, and it never runs out of work, so the team still finishes 5 tasks per week. The time for each task is 10 ÷ 5 = 2 weeks instead of 20 ÷ 5 = 4 weeks. The tasks that were removed had only been waiting. With a much lower limit, the reviewers could run out of work and the output would fall.",
    "difficulty": "hard"
  },
  {
    "id": "cs_attention_1",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "In an attention step, a word has the query (2, 1). Four words have these keys: “cup” (1, 0), “hot” (1, 2), “the” (0, 0), “table” (0, 3). From which word does it take the most?",
    "options": [
      "“cup”",
      "“the”",
      "“hot”",
      "“table”"
    ],
    "correctAnswer": "“hot”",
    "explanation": "Multiply the query and each key number by number, then add. “cup”: 2 × 1 + 1 × 0 = 2. “hot”: 2 × 1 + 1 × 2 = 4. “the”: 0. “table”: 2 × 0 + 1 × 3 = 3. The highest score gets the largest weight, so most of the mix comes from “hot”.",
    "difficulty": "easy"
  },
  {
    "id": "cs_attention_2",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A word looks at only two words. Both have a score of 3. Their values are 10 and 2, so the mix is 6. Then both scores rise to 7, and the values stay the same. What is the mix now?",
    "options": [
      "6",
      "14, because the scores rose by 4 each",
      "10, because high scores choose the larger value",
      "12, because both words now count fully"
    ],
    "correctAnswer": "6",
    "explanation": "The weights depend only on the difference between the scores, and that is still 0. Each word keeps a weight of 50%, so the mix is 0.5 × 10 + 0.5 × 2 = 6. A score decides how much of a value is used. It is not added to the value.",
    "difficulty": "medium"
  },
  {
    "id": "cs_attention_3",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A team trains a model to predict the next word at every place in a text. They forget the mask, so every word can look at all the others. The training results are almost perfect, but the model writes nonsense. What is the best explanation?",
    "options": [
      "The model had too few words to look at during training",
      "Without a mask, all attention weights are equal",
      "Without a mask, the model cannot use a position signal",
      "In training, the model could look at the next word instead of predicting it"
    ],
    "correctAnswer": "In training, the model could look at the next word instead of predicting it",
    "explanation": "The word to predict was visible, so the model could learn to copy it. When it writes a new text, the next word does not exist yet, and copying no longer works. A mask hides later words in training, so the model has to learn from the earlier ones.",
    "difficulty": "medium"
  },
  {
    "id": "cs_attention_4",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A transformer has six blocks, but no mask and no position signal. It reads “Anna pays Ben” and then “Ben pays Anna”. What can you say about the final numbers for “pays”?",
    "options": [
      "They differ, because six blocks are enough to work out the order",
      "They are the same, because no step in any block uses the order",
      "They differ, because the small network compares each word with its neighbors",
      "They are the same after the first block, but differ after the sixth"
    ],
    "correctAnswer": "They are the same, because no step in any block uses the order",
    "explanation": "Attention compares queries with keys and does not know where the words stand. The small network works on each word separately, so it cannot see neighbors. If each word has the same numbers after one block, the same is true after the next one, and so on. More blocks do not help. A position signal does.",
    "difficulty": "hard"
  },
  {
    "id": "stats_markov_1",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "A coffee machine works today. After a working day, it works the next day with 90% and is broken with 10%. After a broken day, it works the next day with 50%. What is the chance that it works in two days?",
    "options": [
      "81%",
      "86%",
      "90%",
      "95%"
    ],
    "correctAnswer": "86%",
    "explanation": "There are two paths. Works, then works: 90% × 90% = 81%. Broken, then works: 10% × 50% = 5%. Together that is 86%. The answer 81% forgets that the machine can break and be repaired.",
    "difficulty": "easy"
  },
  {
    "id": "stats_markov_2",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "A city has 200 taxis. Each hour, 10% of the taxis in the center drive to the airport, and 40% of the taxis at the airport drive to the center. What do you expect after many hours?",
    "options": [
      "100 in the center and 100 at the airport, because taxis go both ways",
      "All 200 in the center, because the chance of going there is higher",
      "40 in the center and 160 at the airport, and taxis stop moving",
      "160 in the center and 40 at the airport, with about 16 going each way per hour"
    ],
    "correctAnswer": "160 in the center and 40 at the airport, with about 16 going each way per hour",
    "explanation": "Balance the flows: the share in the center is 40 ÷ (10 + 40) = 80%, so 160 taxis. Check: 10% of 160 = 16, and 40% of 40 = 16. The taxis keep moving, but the numbers stay about the same.",
    "difficulty": "medium"
  },
  {
    "id": "stats_markov_3",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "A café uses a Markov chain with the states “busy today” and “quiet today”. The data show that a third busy day in a row is much less likely than a second one. How can the café repair the model?",
    "options": [
      "Use states that describe the last two days, such as “busy, then busy”",
      "Keep the states and collect more data for the same chances",
      "Use the steady state as the forecast for every day",
      "Make both chances 50%, so that the past does not matter"
    ],
    "correctAnswer": "Use states that describe the last two days, such as “busy, then busy”",
    "explanation": "“Busy today” does not say whether yesterday was busy too, and that changes the chances for tomorrow. If the state includes both days, it holds this information. More data would only measure an average over two different situations more precisely.",
    "difficulty": "medium"
  },
  {
    "id": "stats_markov_4",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "Four squares form a circle and are numbered 1 to 4 in order. A token starts on square 1. Each turn, it moves to one of its two neighbors, with 50% each. What can you say about its position after a very large number of turns?",
    "options": [
      "The chance is 25% for each square, whatever the number of turns",
      "It is most likely on square 1, because it started there",
      "It depends on whether the number of turns is even or odd",
      "Nothing, because each move is random"
    ],
    "correctAnswer": "It depends on whether the number of turns is even or odd",
    "explanation": "Each move goes from an odd square to an even one, or back. After an even number of turns, the token is on 1 or 3, with 50% each. After an odd number, it is on 2 or 4. Shares of 25% each would stay the same, but this start never settles there. A small chance to stay in place would break the rhythm.",
    "difficulty": "hard"
  },
  {
    "id": "cs_hash_1",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "An archive has 10 shelves, numbered 0 to 9. Each folder goes on the shelf that matches the last digit of its number. Which two folders collide?",
    "options": [
      "370 and 37",
      "4837 and 4838",
      "4837 and 127",
      "12 and 21"
    ],
    "correctAnswer": "4837 and 127",
    "explanation": "The last digit is the remainder after dividing by 10. Both 4837 and 127 end in 7, so both belong on shelf 7. Numbers that look alike, such as 4837 and 4838, can still go to different shelves.",
    "difficulty": "easy"
  },
  {
    "id": "cs_hash_2",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A table has 10 slots, numbered 0 to 9, and uses linear probing. The slot for a number is its last digit. You add 23, 44, 33, and 54, in this order. Where does 54 end up?",
    "options": [
      "Slot 4",
      "Slot 5",
      "Slot 6",
      "Slot 7"
    ],
    "correctAnswer": "Slot 6",
    "explanation": "23 takes slot 3 and 44 takes slot 4. 33 finds slots 3 and 4 full, so it takes slot 5. 54 starts at slot 4, finds 4 and 5 full, and takes slot 6. Slot 5 was blocked by 33, a number that does not even belong to slot 4.",
    "difficulty": "medium"
  },
  {
    "id": "cs_hash_3",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "An app keeps 900 contacts in a hash table with 100 slots and chains. The contacts are spread evenly, but searches are slower than they should be. Which change helps most?",
    "options": [
      "Move the contacts to a table with 1,200 slots",
      "Add the contacts again in alphabetical order",
      "Use a hash function with larger numbers, but keep the 100 slots",
      "Remove the 10 longest names"
    ],
    "correctAnswer": "Move the contacts to a table with 1,200 slots",
    "explanation": "With 900 keys in 100 slots, the load factor is 9, so an average chain holds 9 contacts. With 1,200 slots, it falls to 0.75. A new hash function cannot help here: the keys are already spread evenly, and 900 keys in 100 slots always average 9 per slot.",
    "difficulty": "medium"
  },
  {
    "id": "cs_hash_4",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A game keeps its players in a hash table that doubles its slots whenever it is full. Adding a player is almost always instant. But when the table was full with 1 million players, one add took 80 ms. Players keep joining. What should you expect next?",
    "options": [
      "Every add takes about 80 ms from now on",
      "No more slow adds, because the table is now large enough",
      "About 1 million fast adds, then one that takes about 80 ms",
      "About 1 million fast adds, then one that takes about 160 ms"
    ],
    "correctAnswer": "About 1 million fast adds, then one that takes about 160 ms",
    "explanation": "The slow add moved all 1 million players to a table with 2 million slots. That leaves room for 1 million more. The next move must place 2 million players, so it takes about twice as long. Slow adds get longer but also rarer, so the average cost per add stays low.",
    "difficulty": "hard"
  },
  {
    "id": "physics_fluids_1",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "A canal is 20 m wide and 2 m deep, and its water moves at 0.5 m/s. It then passes through a section that is 10 m wide and 1 m deep. No water is added or lost, and the flow is steady. How fast does the water move there?",
    "options": [
      "0.5 m/s",
      "1 m/s",
      "2 m/s",
      "4 m/s"
    ],
    "correctAnswer": "2 m/s",
    "explanation": "The flow rate is 20 × 2 × 0.5 = 20 m³/s in both sections. The second section has an area of 10 m², so the speed is 20 ÷ 10 = 2 m/s. Both width and depth are halved, so the area falls to a quarter and the speed is 4 times as high.",
    "difficulty": "easy"
  },
  {
    "id": "physics_fluids_2",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "Water flows steadily up a full pipe to a point 2 m higher. The pipe has the same diameter everywhere, and friction is small. How do the speed and pressure at the upper point compare with the lower point? (Climbing 1 m costs about 10 kPa.)",
    "options": [
      "Slower, with the same pressure",
      "Slower, with a pressure about 20 kPa lower",
      "The same speed, with the same pressure",
      "The same speed, with a pressure about 20 kPa lower"
    ],
    "correctAnswer": "The same speed, with a pressure about 20 kPa lower",
    "explanation": "The area is the same, so continuity keeps the speed the same. The water cannot slow down as a thrown ball does, because the pipe stays full. The height energy must then come from pressure: 2 × 10 = 20 kPa.",
    "difficulty": "medium"
  },
  {
    "id": "physics_fluids_3",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "Water flows steadily through a level pipe whose width changes. Friction is small. Three gauges along the pipe show 30 kPa at X, 22 kPa at Y, and 27 kPa at Z. What can you conclude about the width of the pipe?",
    "options": [
      "It is narrowest at X, because squeezed water presses hardest",
      "It is narrowest at Y, because the water is fastest where the pressure is lowest",
      "It is narrowest at Z, because it is the last point in the flow",
      "Nothing, because pressure does not depend on the width"
    ],
    "correctAnswer": "It is narrowest at Y, because the water is fastest where the pressure is lowest",
    "explanation": "In a level pipe, pressure and motion energy share a fixed total. The lowest pressure means the highest speed, and continuity puts the highest speed in the narrowest part. From X to Y the pressure pushes the water forward and it speeds up. From Y to Z the pressure ahead is higher, so it slows down again.",
    "difficulty": "medium"
  },
  {
    "id": "physics_fluids_4",
    "type": "multiple-choice",
    "category": "Physics",
    "question": "Two large open tanks each have a small round hole in the side. Tank P has a 1 cm² hole 80 cm below the surface. Tank Q has a 2 cm² hole 20 cm below the surface. Friction is small. Which tank loses more water per second at first?",
    "options": [
      "Tank P, because its hole is 4 times as deep",
      "Tank Q, because its hole is twice as large",
      "Neither: P’s jet is twice as fast, but its hole has half the area",
      "Neither: the speed of a jet does not depend on depth"
    ],
    "correctAnswer": "Neither: P’s jet is twice as fast, but its hole has half the area",
    "explanation": "The speed of a jet grows with the square root of the depth, so 4 times the depth gives twice the speed: about 4 m/s for P and 2 m/s for Q. Flow rate is area × speed, and 1 × 4 equals 2 × 2. The jets look very different, but both tanks lose the same volume each second.",
    "difficulty": "hard"
  },
  {
    "id": "finance_inflation_1",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "A price index was 120 last year and is 126 this year. What was the inflation rate over the year?",
    "options": [
      "5%",
      "6%",
      "20%",
      "26%"
    ],
    "correctAnswer": "5%",
    "explanation": "The index rose by 6 points from a level of 120, and 6 ÷ 120 = 5%. The 6 points equal 6% only when the index starts at 100. The number 126 means that prices are 26% higher than in the base year, not than last year.",
    "difficulty": "easy"
  },
  {
    "id": "finance_inflation_2",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "A movie ticket cost $5 when the price index was 80. Now it costs $12, and the index is 200. How did the real price of a ticket change?",
    "options": [
      "It rose by $7",
      "It more than doubled",
      "It did not change, because all prices rose",
      "It fell slightly, because $5 then equals $12.50 now"
    ],
    "correctAnswer": "It fell slightly, because $5 then equals $12.50 now",
    "explanation": "Prices overall are 200 ÷ 80 = 2.5 times as high, so $5 then equals 5 × 2.5 = $12.50 in today’s dollars. A ticket now costs $12, which is a little less. The nominal price rose by $7, but the ticket became slightly cheaper compared with other things.",
    "difficulty": "medium"
  },
  {
    "id": "finance_inflation_3",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "Inflation was 8% in the first year and 3% in the second. You kept $1,000 in cash the whole time. What is true after the two years?",
    "options": [
      "Prices fell in the second year, so the cash regained some purchasing power",
      "Prices are about 11% higher, and the cash buys about 10% less than at the start",
      "Prices are about 3% higher, and the cash buys about 3% less than at the start",
      "Prices are about 11% higher, but the cash buys the same because it is still $1,000"
    ],
    "correctAnswer": "Prices are about 11% higher, and the cash buys about 10% less than at the start",
    "explanation": "1.08 × 1.03 = 1.1124, so prices are about 11% higher. The cash buys 1 ÷ 1.1124, or about 90% of what it bought before. Inflation of 3% is slower than 8%, but prices still rose in the second year.",
    "difficulty": "medium"
  },
  {
    "id": "finance_inflation_4",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "A bank lends money for one year at a fixed rate of 5%. Both sides expect 2% inflation, but prices rise by 8%. Who gains from the surprise?",
    "options": [
      "The borrower, because the repayment buys less than the money that was lent",
      "The bank, because it receives 5% more dollars than it lent",
      "The bank, because higher inflation raises the fixed rate",
      "Neither, because the number of dollars to repay did not change"
    ],
    "correctAnswer": "The borrower, because the repayment buys less than the money that was lent",
    "explanation": "The expected real rate was 1.05 ÷ 1.02 − 1, or about 2.9%. The actual real rate is 1.05 ÷ 1.08 − 1, or about −2.8%. The bank gets back more dollars, but they buy less than the dollars it lent. The unexpected inflation moved value from the lender to the borrower.",
    "difficulty": "hard"
  },
  {
    "id": "info_ecc_1",
    "type": "multiple-choice",
    "category": "Information Theory",
    "question": "Words are sent with one parity bit, so that the number of 1s is even. A received word has an even number of 1s. What can the receiver conclude?",
    "options": [
      "The word is correct",
      "At most one bit flipped",
      "Either nothing flipped or an even number of bits flipped",
      "The data is correct, but the parity bit may be wrong"
    ],
    "correctAnswer": "Either nothing flipped or an even number of bits flipped",
    "explanation": "Each flip changes the number of 1s by one. After two, four, or six flips, the number is even again and the check passes. If only the parity bit had flipped, the number of 1s would be odd and the check would fail.",
    "difficulty": "easy"
  },
  {
    "id": "info_ecc_2",
    "type": "multiple-choice",
    "category": "Information Theory",
    "question": "A space probe cannot send its data again, so its code must repair any 2 flipped bits in a word. What is the smallest minimum distance that works?",
    "options": [
      "2",
      "3",
      "4",
      "5"
    ],
    "correctAnswer": "5",
    "explanation": "After 2 flips, the word must still be closer to the codeword that was sent than to any other. With distance 5, it is 2 flips from the right codeword and at least 3 from the others. With distance 4, it could be exactly halfway between two codewords. Distance 3 is enough to detect 2 flips, but not to repair them.",
    "difficulty": "medium"
  },
  {
    "id": "info_ecc_3",
    "type": "multiple-choice",
    "category": "Information Theory",
    "question": "A code has four codewords: 000000, 111000, 000111, and 111111. The receiver gets 110111. Flips are rare and independent. What should it do?",
    "options": [
      "Read it as 111111, which is one flip away",
      "Read it as 000111, because the last three bits match exactly",
      "Accept 110111 as it is",
      "Ask again, because two codewords are equally close"
    ],
    "correctAnswer": "Read it as 111111, which is one flip away",
    "explanation": "The distances from 110111 are 5 to 000000, 4 to 111000, 2 to 000111, and 1 to 111111. The nearest codeword needs the fewest flips, so it is the most likely one. 110111 is not a codeword, so it cannot be what was sent.",
    "difficulty": "medium"
  },
  {
    "id": "info_ecc_4",
    "type": "multiple-choice",
    "category": "Information Theory",
    "question": "A 7-bit Hamming word arrives as 0100111, with bit 1 on the left. Each check should contain an even number of 1s. Check 1 covers bits 1, 3, 5, 7. Check 2 covers bits 2, 3, 6, 7. Check 4 covers bits 4, 5, 6, 7. The data is in bits 3, 5, 6, 7. At most one bit flipped. Which data was sent?",
    "options": [
      "0111",
      "0101",
      "0110",
      "1111"
    ],
    "correctAnswer": "0101",
    "explanation": "Check 1 has two 1s and passes. Checks 2 and 4 have three 1s each and fail. 2 + 4 = 6, so bit 6 is wrong. The repaired word is 0100101, and its bits 3, 5, 6, 7 are 0101. Reading the data without the repair would give 0111.",
    "difficulty": "hard"
  },
  {
    "id": "stats_abtest_1",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "An online shop tests a new checkout page against the old one. The test was planned well and ends with p = 0.02. What does this number mean?",
    "options": [
      "If both pages worked equally well, a gap at least this large would appear in about 2% of tests",
      "There is a 2% chance that both pages work equally well",
      "There is a 98% chance that the result will repeat in a new test",
      "The new page increases sales by 2%"
    ],
    "correctAnswer": "If both pages worked equally well, a gap at least this large would appear in about 2% of tests",
    "explanation": "A p-value describes how unusual the result would be if there were no real difference. It is not the chance that there is no difference, and it does not predict how often a new test will succeed. The size of the improvement is a separate number.",
    "difficulty": "easy"
  },
  {
    "id": "stats_abtest_2",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "To find an increase in sign-ups from 10% to 12% with 80% power, a test needs about 3,840 visitors per page. A team has time for only 1,000 per page, which gives about 30% power. The test ends with p = 0.25. What is the best conclusion?",
    "options": [
      "The new page does not increase sign-ups",
      "The new page increases sign-ups, but only a little",
      "The test cannot rule out this increase, because it would miss it about 70% of the time",
      "There is a 25% chance that the new page is better"
    ],
    "correctAnswer": "The test cannot rule out this increase, because it would miss it about 70% of the time",
    "explanation": "Power of 30% means that 7 out of 10 such tests would miss a real increase from 10% to 12%. A result without a winner is therefore expected in either case. The team needs more visitors, or must look for a larger effect.",
    "difficulty": "medium"
  },
  {
    "id": "stats_abtest_3",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "A test is planned for four weeks. On day 6, the dashboard shows p = 0.03 for the first time. A colleague wants to stop and announce the winner. No early stopping was planned. What should the team do?",
    "options": [
      "Stop, because p is below 0.05",
      "Continue to the planned end and judge the result then",
      "Continue only until p is below 0.01, and then stop",
      "Stop, and report the p-value from day 5 as well"
    ],
    "correctAnswer": "Continue to the planned end and judge the result then",
    "explanation": "The gap moves up and down by luck, so frequent checks often find a moment with a low p-value, even if the pages are identical. The 5% false alarm rate holds for one planned look. Waiting for 0.01 instead still lets luck choose the moment, and that line was not planned either.",
    "difficulty": "medium"
  },
  {
    "id": "stats_abtest_4",
    "type": "multiple-choice",
    "category": "Statistics",
    "question": "A team compares two pages on five measures. They want at most a 5% chance of any false winner, so they divide 0.05 by the number of comparisons. The p-values are 0.030, 0.008, 0.200, 0.045, and 0.012. How many measures show a clear difference?",
    "options": [
      "None",
      "One",
      "Two",
      "Four"
    ],
    "correctAnswer": "One",
    "explanation": "The stricter line is 0.05 ÷ 5 = 0.01. Only 0.008 is below it. The value 0.012 is close, but it does not pass. With the usual line of 0.05, four measures would seem to be winners, but five comparisons give luck five chances.",
    "difficulty": "hard"
  },
  {
    "id": "econ_bullwhip_1",
    "type": "multiple-choice",
    "category": "Economics",
    "question": "Families buy about the same amount of toilet paper every week. The shops' orders vary a little, the wholesaler's orders vary more, and the paper mill swings between overtime and empty machines. What best explains this?",
    "options": [
      "Families secretly change how much they use",
      "Each stage adjusts its stock and passes the change on, so the swings grow",
      "The mill has the worst managers in the chain",
      "The swings are random and equally likely at every stage"
    ],
    "correctAnswer": "Each stage adjusts its stock and passes the change on, so the swings grow",
    "explanation": "This is the bullwhip effect. Every stage orders what it sent out plus a change in its own stock, and the next stage reads the total as demand. No stage has to act foolishly, and customers do not have to change much.",
    "difficulty": "easy"
  },
  {
    "id": "econ_bullwhip_2",
    "type": "multiple-choice",
    "category": "Economics",
    "question": "A shop sells 50 lamps a week. It always wants stock for 2 weeks of sales, on hand or on the way. This week it sells 60 and expects this to continue. How many lamps does it order this week?",
    "options": [
      "60",
      "70",
      "80",
      "120"
    ],
    "correctAnswer": "80",
    "explanation": "It replaces the 60 lamps it sold. Its stock target rises from 2 × 50 = 100 to 2 × 60 = 120, so it also needs 20 more. 60 + 20 = 80. Sales rose by 20%, but the order is 60% higher than the usual 50.",
    "difficulty": "medium"
  },
  {
    "id": "econ_bullwhip_3",
    "type": "multiple-choice",
    "category": "Economics",
    "question": "Six cafés each use 10 bags of coffee a week. Each café orders once every 3 weeks, and all six order in the same week. The supplier asks them to take turns, so that two cafés order each week. How does the supplier's busiest week change?",
    "options": [
      "From 180 bags to 60",
      "From 180 bags to 90",
      "From 60 bags to 20",
      "It stays the same, because the cafés use the same amount"
    ],
    "correctAnswer": "From 180 bags to 60",
    "explanation": "Each order covers 3 weeks: 3 × 10 = 30 bags. When all six order together, that is 180 bags, followed by two weeks without orders. With two cafés per week, it is 2 × 30 = 60 bags every week, which is exactly what the cafés use.",
    "difficulty": "medium"
  },
  {
    "id": "econ_bullwhip_4",
    "type": "multiple-choice",
    "category": "Economics",
    "question": "Computer chips are scarce, and a chip maker fills the same share of every order. Its customers now order twice what they need. The maker wants to divide the chips fairly and learn the real demand. Which plan works best?",
    "options": [
      "Build new factories for the doubled orders",
      "Fill the largest orders first",
      "Divide the chips by each customer's past sales, and ask for their current sales data",
      "Fill the same share of every order, but announce it earlier"
    ],
    "correctAnswer": "Divide the chips by each customer's past sales, and ask for their current sales data",
    "explanation": "If a larger order no longer brings more chips, there is no reason to order too much. Sales data shows what is really needed. Filling the largest orders first rewards exaggeration, and an earlier announcement gives customers more time to exaggerate. New factories would be planned for demand that disappears after the shortage.",
    "difficulty": "hard"
  },
  {
    "id": "vision_cones_1",
    "type": "multiple-choice",
    "category": "Visual Perception",
    "question": "A web page on your phone has a white background. Which lights in the pixels are on?",
    "options": [
      "Only a special white light",
      "None, because white means no color",
      "Red, green, and blue, all at full power",
      "Only red and green"
    ],
    "correctAnswer": "Red, green, and blue, all at full power",
    "explanation": "Light adds up, and all three lights together look white: rgb(255, 255, 255). If no light is on, the pixel is black. Red and green alone make yellow.",
    "difficulty": "easy"
  },
  {
    "id": "vision_cones_2",
    "type": "multiple-choice",
    "category": "Visual Perception",
    "question": "A button has the color hsl(210, 80%, 40%). When the mouse is over it, the button should show a lighter version of the same blue. Which color fits best?",
    "options": [
      "hsl(210, 80%, 55%)",
      "hsl(250, 80%, 40%)",
      "hsl(210, 30%, 40%)",
      "hsl(210, 80%, 25%)"
    ],
    "correctAnswer": "hsl(210, 80%, 55%)",
    "explanation": "Keep the hue and the saturation, and raise the lightness from 40% to 55%. A hue of 250° moves toward purple. A saturation of 30% makes the blue grayer. A lightness of 25% makes it darker.",
    "difficulty": "medium"
  },
  {
    "id": "vision_cones_3",
    "type": "multiple-choice",
    "category": "Visual Perception",
    "question": "White text is easy to read on a button with the color hsl(240, 100%, 50%), a pure blue. A designer changes only the hue to 60°, a pure yellow. What happens to the text?",
    "options": [
      "It stays easy to read, because the lightness is still 50%",
      "It gets easier to read, because yellow is a warm color",
      "It stays easy to read, because the saturation is still 100%",
      "It becomes very hard to read, because this yellow is almost as bright as white"
    ],
    "correctAnswer": "It becomes very hard to read, because this yellow is almost as bright as white",
    "explanation": "Text needs a difference in brightness. For the eye, pure blue has about 7% of the brightness of white, and pure yellow about 93%. HSL lightness is 50% for both, so it does not warn you.",
    "difficulty": "medium"
  },
  {
    "id": "vision_cones_4",
    "type": "multiple-choice",
    "category": "Visual Perception",
    "question": "A jacket and a pair of trousers look like the same gray under the lamps in a shop. Outside in daylight, the trousers look slightly brown. Neither of them has changed. What best explains this?",
    "options": [
      "Daylight changes the dye in the trousers within seconds",
      "They reflect different mixes of wavelengths, which caused the same cone signals only under the shop lamps",
      "The cones in your eye cannot see gray in daylight",
      "They reflect exactly the same light, and the difference is only imagined"
    ],
    "correctAnswer": "They reflect different mixes of wavelengths, which caused the same cone signals only under the shop lamps",
    "explanation": "The two dyes reflect light differently. With the shop lamps, both happened to give the same three cone signals, so they looked equal. Daylight contains a different mix of wavelengths, and the signals are no longer the same. This is why it helps to compare colors in the light where you will use them.",
    "difficulty": "hard"
  },
  {
    "id": "cs_cache_1",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A cache line holds 8 numbers. A program reads a list of 800 numbers from start to end. The list begins at the start of a line, the cache is empty, and nothing is loaded early. How many reads are misses?",
    "options": [
      "1",
      "8",
      "100",
      "800"
    ],
    "correctAnswer": "100",
    "explanation": "The list fills 800 ÷ 8 = 100 cache lines. The first number of each line is a miss, and it brings the next seven along. So 100 reads are misses and 700 are hits.",
    "difficulty": "easy"
  },
  {
    "id": "cs_cache_2",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "In a program, 96% of the reads are answered by L1 in 1 ns. The other 4% go to main memory and take 100 ns. You can make one improvement. Which one saves more time?",
    "options": [
      "Make L1 twice as fast",
      "Halve the number of reads that go to main memory",
      "Both save the same, because both halve something",
      "Neither, because 96% is already close to perfect"
    ],
    "correctAnswer": "Halve the number of reads that go to main memory",
    "explanation": "Today, 100 reads take 96 + 400 = 496 ns. With an L1 that is twice as fast, they take 48 + 400 = 448 ns. With half as many trips to memory, they take 98 + 200 = 298 ns. Most of the time is spent on the few slow reads.",
    "difficulty": "medium"
  },
  {
    "id": "cs_cache_3",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A program changes the brightness and then the contrast of a photo that is much larger than the cache. Version A changes the brightness of the whole photo, then starts again for the contrast. Version B does both steps on one small block, then moves to the next block. The result is the same. Why does B cause fewer misses?",
    "options": [
      "B does fewer calculations",
      "B uses each block again while it is still in the cache",
      "B makes the photo smaller",
      "B reads the photo in a random order"
    ],
    "correctAnswer": "B uses each block again while it is still in the cache",
    "explanation": "In version A, the start of the photo has been dropped from the cache long before the second step begins, so everything is loaded twice. In version B, the second step finds its block still in the cache. This is temporal locality, and it works because each block is small enough to fit.",
    "difficulty": "medium"
  },
  {
    "id": "cs_cache_4",
    "type": "multiple-choice",
    "category": "Computer Science",
    "question": "A game stores 1 million players. The record of each player has a name, a position, a health value, and more, and it fills one cache line of 64 bytes. Many times per second, the game reads only the health value of every player, which takes 8 bytes. Which change reduces the misses most?",
    "options": [
      "Sort the players by health",
      "Read the health value of each player twice, so that the second read is a hit",
      "Add empty space to each record, so that it fills two cache lines",
      "Store all health values next to each other in a separate list"
    ],
    "correctAnswer": "Store all health values next to each other in a separate list",
    "explanation": "Now each miss brings one useful value and 56 bytes that are not needed. In a separate list, one line holds 8 health values, so about 125,000 lines are enough instead of 1 million. Sorting the records does not change how many lines are needed. Reading a value twice adds hits, but it does not remove a single miss.",
    "difficulty": "hard"
  },
  {
    "id": "finance_portfolio_1",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "A stock returns either +25% or −5% in a year, and both are equally likely. What is the standard deviation of its return?",
    "options": [
      "10%",
      "15%",
      "30%",
      "225%"
    ],
    "correctAnswer": "15%",
    "explanation": "The average is (25 − 5) ÷ 2 = 10%. Both results are 15 points away from it. The variance is 15² = 225, and the standard deviation is its square root, 15%. The value 30 is the distance between the two results.",
    "difficulty": "easy"
  },
  {
    "id": "finance_portfolio_2",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "Two funds each have a standard deviation of 20%, and their correlation is +0.5. You put half of your money in each. What is the standard deviation of the mix?",
    "options": [
      "10%",
      "About 14%",
      "About 17%",
      "20%"
    ],
    "correctAnswer": "About 17%",
    "explanation": "Each half swings by 10%. The variance is 10² + 10² + 2 × 0.5 × 10 × 10 = 300, and √300 is about 17%. The risk falls although the correlation is positive. It would be about 14% at correlation 0, and 20% at correlation +1.",
    "difficulty": "medium"
  },
  {
    "id": "finance_portfolio_3",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "Fund A has an average return of 4% and a standard deviation of 10%. Fund B has an average of 8% and a standard deviation of 16%. Their correlation is 0. You put 75% in A and 25% in B. How does this mix compare with A alone?",
    "options": [
      "Higher average, higher risk",
      "Higher average, lower risk",
      "Same average, lower risk",
      "Lower average, lower risk"
    ],
    "correctAnswer": "Higher average, lower risk",
    "explanation": "The average is 0.75 × 4 + 0.25 × 8 = 5%. The swings of the two parts are 0.75 × 10 = 7.5% and 0.25 × 16 = 4%. At correlation 0, the variance is 7.5² + 4² = 72.25, so the risk is 8.5%, less than the 10% of A alone.",
    "difficulty": "medium"
  },
  {
    "id": "finance_portfolio_4",
    "type": "multiple-choice",
    "category": "Finance",
    "question": "You can buy as many stocks as you like. Each has a standard deviation of 40%, each pair has a correlation of 0.25, and you put the same amount in each. What is the lowest standard deviation that you can get close to?",
    "options": [
      "0%, because all swings cancel in the end",
      "4%, because the risk of 100 stocks is 40% ÷ √100",
      "10%, because 40% × 0.25 = 10%",
      "20%, because 40% × √0.25 = 20%"
    ],
    "correctAnswer": "20%, because 40% × √0.25 = 20%",
    "explanation": "The swings of single companies cancel, but the shared part stays. In the variance, a share of 0.25 remains: 0.25 × 40² = 400, and √400 = 20%. Dividing by √100 would be right only if the stocks had a correlation of 0. Multiplying 40% by 0.25 forgets that the correlation applies to the variance, not to the standard deviation.",
    "difficulty": "hard"
  }
];
