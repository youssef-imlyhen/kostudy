import { Lesson } from '../types/lesson';

export const calculusLessons: Lesson[] = [
  {
    id: 'calculus-derivatives-as-local-linearization',
    title: 'Calculus: Derivatives as Local Linearization',
    subtitle: 'Zoom in until the curve looks straight',
    description: 'Zoom in on a curve, tune a straight line to match it, and discover what makes one slope the derivative.',
    coreQuestion: 'If a curve keeps bending, how can it have one exact slope at a single point?',
    firstPrinciple: 'Up close, a smooth curve looks like a straight line. The derivative is the slope of that line, and it predicts small changes.',
    durationMinutes: 18,
    difficulty: 'intermediate',
    emoji: '🔎',
    field: 'Mathematics',
    relatedCategory: 'Calculus',
    recommendedLessonIds: ['neural-networks-and-backpropagation-intuition', 'a-throw-is-two-motions', 'linear-algebra-eigenvalues-and-geometric-transformations'],
    learningObjectives: [
      'Explain a derivative as the slope a smooth curve shows when you zoom in on a point.',
      'Estimate nearby values with f(a + Δx) ≈ f(a) + f′(a) × Δx.',
      'Explain why the error of the best line shrinks faster than the nudge.',
      'Recognize a corner as a point where no single line works.',
    ],
    concepts: [
      { id: 'derivative-local-slope', label: 'Derivative as local slope', description: 'The slope of the straight line that a smooth curve looks like when you zoom in on one point.' },
      { id: 'linear-approximation', label: 'Linear approximation', description: 'Estimating a nearby value by following the tangent line: f(a + Δx) ≈ f(a) + f′(a) × Δx.' },
      { id: 'linearization-error', label: 'Linearization error', description: 'The gap between the curve and its tangent line. It shrinks faster than the nudge Δx, so error ÷ Δx approaches 0.' },
      { id: 'differentiability', label: 'Differentiability', description: 'A function is differentiable at a point if one line matches it on both sides as you zoom in. A corner fails this test.' },
    ],
    tutorBrief: 'Lead with zooming, not with rules for computing derivatives. The central idea is that the derivative is the only slope for which miss ÷ Δx approaches 0. Any line through the point has a miss that approaches 0 if the curve is continuous, so a shrinking miss alone does not identify the derivative. In the lab the learner tunes a line through (a, f(a)) on x², √x, sin x, or |x|, with nudges from 1 down to 0.01. For x² with the correct slope 2a, the miss is exactly Δx², so miss ÷ Δx equals Δx. With a slope that is wrong by d, miss ÷ Δx approaches the size of d instead of 0. For |x| at 0, the two sides have slopes −1 and 1, so the larger miss ÷ Δx is never below 1. Away from 0, |x| is straight and the line is exact once the nudge no longer crosses the corner. Common errors: treating the derivative as the change itself instead of a rate that must be multiplied by Δx; believing the tangent line may touch the curve only once; thinking the bottom of a V has derivative 0; and trusting the line far from the point. Averaging the two side slopes at a corner does not give a derivative. Not every failure is a corner: a jump or a vertical tangent also has no derivative. For √4.1, the line at 4 gives 2.025 and the true value is about 2.02485.',
    blocks: [
      {
        id: 'zoom-story', type: 'explain', eyebrow: 'First principle', title: 'A round Earth, a flat street',
        body: 'The Earth is round, but your street looks flat. You see such a small piece of the surface that its bend is too slight to notice. A smooth curve behaves the same way. Zoom in on one point and the bend fades until the curve looks like a straight line. A line has one slope, and that slope is the derivative at the point.',
        bullets: ['Slope means how far a line rises for each unit you move right.', 'f′(a), read “f prime of a”, is the derivative of f at the point x = a.', 'Δx, read “delta x”, is a small nudge away from a. The height changes by about f′(a) × Δx.'],
      },
      {
        id: 'nudge-check', type: 'checkpoint', eyebrow: 'Retrieval check', title: 'From slope to change',
        prompt: 'At x = 4, a smooth curve has derivative −2. You move right by 0.01. What happens to the height?',
        options: ['It falls by about 2', 'It falls by about 0.02', 'It rises by about 0.02', 'It falls by about 0.01'],
        correctAnswer: 'It falls by about 0.02',
        explanation: 'The derivative is a rate, so multiply it by the nudge: −2 × 0.01 = −0.02. The height would fall by 2 only if the curve kept that slope for a whole unit.',
        conceptIds: ['derivative-local-slope', 'linear-approximation'],
      },
      {
        id: 'linearization-lab', type: 'interactive', eyebrow: 'Predict → tune → zoom', title: 'Find the line the curve turns into',
        body: 'Your line passes through one point of the curve, and you choose its slope. The red bars show how far the line misses the curve one nudge to each side. As you zoom in, the nudge Δx shrinks. Look for the slope that sends miss ÷ Δx toward 0. Before you start, predict the slope of x² at 0.5.',
        visual: 'local-linearization',
        challenge: 'Start with x² and tune the slope at 10× zoom, then check it at 100×. Next, make the slope wrong by 0.1. The miss still shrinks as you zoom, but what does miss ÷ Δx do? Finally, choose |x| at 0 and look for a slope that works on both sides.',
      },
      {
        id: 'leftover-explained', type: 'explain', eyebrow: 'Why it works', title: 'The leftover fades faster than the nudge',
        body: 'Take f(x) = x² and move from a to a + Δx. The new height is (a + Δx)² = a² + 2a × Δx + Δx². The first part is where you started. The second is a straight line with slope 2a. The last part, Δx², is the bend that the line misses. Divide that miss by the nudge and you get Δx² ÷ Δx = Δx, which approaches 0 as you zoom in. So the derivative of x² at a is 2a.',
        bullets: ['At a = 0.5 the slope is 2 × 0.5 = 1, just as in the lab.', 'When Δx = 0.1, the miss is 0.01. When Δx = 0.01, the miss is only 0.0001.', 'With any other slope, the miss shrinks only as fast as the nudge, so miss ÷ Δx does not approach 0.'],
      },
      {
        id: 'leftover-check', type: 'checkpoint', eyebrow: 'Retrieval check', title: 'How far off is the line?',
        prompt: 'For f(x) = x² at a = 3, the tangent line has slope 6. You move right by 0.1. By how much does the line miss the true height?',
        options: ['0.6', '0.61', '0.1', '0.01'],
        correctAnswer: '0.01',
        explanation: 'The line predicts a rise of 6 × 0.1 = 0.6. The true rise is 3.1² − 3² = 9.61 − 9 = 0.61. The miss is 0.01, which is Δx².',
        conceptIds: ['linearization-error', 'linear-approximation'],
      },
      {
        id: 'estimate-root', type: 'explain', eyebrow: 'Put it to work', title: 'Estimate √4.1 without a calculator',
        body: 'You know that √4 = 2, and 4.1 is close to 4. The derivative of √x at a is 1 ÷ (2√a), so at 4 the slope is 1 ÷ 4 = 0.25. Follow the line for a nudge of 0.1: √4.1 ≈ 2 + 0.25 × 0.1 = 2.025. The true value is about 2.02485, so the estimate is off by less than 0.0002.',
        bullets: ['Pick a nearby point where you know the exact value.', 'Add slope × nudge.', 'Stay close. At x = 9 the same line gives 3.25, but √9 is 3.'],
      },
      {
        id: 'smooth-versus-corner', type: 'compare', eyebrow: 'Know the limit', title: 'A bend or a corner?',
        prompt: 'x² and |x| both reach their lowest point at 0. Zoom in there and they behave very differently.',
        left: { label: 'x² at 0', body: 'The bend flattens out as you zoom. Both sides settle onto the same level line, so the derivative is 0.' },
        right: { label: '|x| at 0', body: 'The V looks the same at every zoom. The slope is −1 on the left and 1 on the right. No single line matches both, so there is no derivative.' },
      },
      {
        id: 'corner-check', type: 'checkpoint', eyebrow: 'Transfer check', title: 'What does zooming tell you?',
        prompt: 'A graph is made of two straight pieces: slope 1 before x = 2 and slope 3 after it, joined at x = 2. What is the derivative at x = 2?',
        options: ['2, the average of the two slopes', '3, because that is where the graph is heading', 'There is none, because the sides have different slopes', 'There is none, because straight pieces have no derivative'],
        correctAnswer: 'There is none, because the sides have different slopes',
        explanation: 'However far you zoom in, the graph still changes slope at x = 2, so no single line matches both sides. The average, 2, matches neither side. On each straight piece, away from the join, the derivative is simply its slope.',
        conceptIds: ['differentiability', 'derivative-local-slope'],
      },
      {
        id: 'linearization-reflection', type: 'reflection', eyebrow: 'Apply it', title: 'Where do you already do this?',
        prompt: 'Think of a time you assumed that a current rate would continue for a while, such as an arrival time, a phone battery, or your savings. What was the rate? How far ahead could you trust it, and what would make it bend?',
        placeholder: 'The rate right now is… I would trust it for… It would stop working when…',
      },
      {
        id: 'linearization-carry', type: 'takeaways', eyebrow: 'Carry forward', title: 'What should survive the lesson',
        items: [
          'Zoom in on a smooth curve and it looks like a straight line. The derivative is the slope of that line.',
          'To estimate a nearby value, use f(a + Δx) ≈ f(a) + f′(a) × Δx.',
          'With the right slope, the miss shrinks faster than the nudge, so miss ÷ Δx approaches 0.',
          'At a corner, no single line matches both sides, so there is no derivative.',
          'The estimate is local. The farther you go, the less you should trust it.',
        ],
      },
    ],
  },
];
