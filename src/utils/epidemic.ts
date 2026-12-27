// A standard SIR model. Everyone mixes evenly, and all shares are fractions of the whole population.
export const TOWN_SIZE = 1000;
export const FIRST_CASES = 1;

const STEPS_PER_DAY = 20;
const SEED_SHARE = FIRST_CASES / TOWN_SIZE;

export interface OutbreakDay {
  susceptible: number;
  infectious: number;
  recovered: number;
}

export interface ContactCut {
  startDay: number;
  length: number;
  // Share of contacts removed, from 0 to 1.
  cut: number;
}

export interface OutbreakSetup {
  spreadPerDay: number;
  infectiousDays: number;
  days: number;
  contactCut?: ContactCut;
}

export const basicReproduction = (spreadPerDay: number, infectiousDays: number): number => spreadPerDay * infectiousDays;

export const herdThreshold = (r0: number): number => (r0 > 1 ? 1 - 1 / r0 : 0);

const contactLevel = (time: number, contactCut?: ContactCut): number => {
  if (!contactCut) return 1;
  const isActive = time >= contactCut.startDay && time < contactCut.startDay + contactCut.length;
  return isActive ? 1 - contactCut.cut : 1;
};

// Returns one entry per day, starting with day 0.
export const simulateOutbreak = ({ spreadPerDay, infectiousDays, days, contactCut }: OutbreakSetup): OutbreakDay[] => {
  let susceptible = 1 - SEED_SHARE;
  let infectious = SEED_SHARE;
  const path: OutbreakDay[] = [{ susceptible, infectious, recovered: 0 }];
  const step = 1 / STEPS_PER_DAY;

  for (let day = 0; day < days; day += 1) {
    for (let index = 0; index < STEPS_PER_DAY; index += 1) {
      const spread = spreadPerDay * contactLevel(day + index * step, contactCut);
      // Midpoint method: estimate the state half a step ahead, then use its rates for the full step.
      const halfInfections = spread * susceptible * infectious * step / 2;
      const middleSusceptible = susceptible - halfInfections;
      const middleInfectious = infectious + halfInfections - infectious / infectiousDays * step / 2;
      const infections = spread * middleSusceptible * middleInfectious * step;
      susceptible -= infections;
      infectious += infections - middleInfectious / infectiousDays * step;
    }
    path.push({ susceptible, infectious, recovered: 1 - susceptible - infectious });
  }
  return path;
};

export const findPeakDay = (path: OutbreakDay[]): number =>
  path.reduce((best, day, index) => (day.infectious > path[best].infectious ? index : best), 0);

// Share of the population infected by the end of an outbreak, when some people are immune at the start.
// It solves the final size equation: infected = susceptible × (1 − e^(−R0 × everyone infected)).
export const finalInfectedShare = (r0: number, immuneShare: number): number => {
  const susceptible = Math.max(0, 1 - immuneShare - SEED_SHARE);
  let infected = susceptible;
  for (let round = 0; round < 2000; round += 1) {
    const next = susceptible * (1 - Math.exp(-r0 * (infected + SEED_SHARE)));
    if (Math.abs(next - infected) < 1e-10) break;
    infected = next;
  }
  return infected + SEED_SHARE;
};

// Chance that a person who is not immune at the start is infected during the outbreak.
export const infectionChance = (r0: number, immuneShare: number): number =>
  1 - Math.exp(-r0 * finalInfectedShare(r0, immuneShare));
