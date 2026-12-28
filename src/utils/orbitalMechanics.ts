// Two-body orbits around a fixed star. Distances are in AU, times in years, and star masses in Suns.
// Energies are per kilogram, in units of (circular speed at 1 AU around the Sun)².
export const EARTH_SPEED = 29.78; // km/s
export const ENERGY_UNIT = EARTH_SPEED ** 2; // MJ/kg, because 1 (km/s)² is 1 MJ/kg

export type Point = [x: number, y: number];

// Kepler's third law: period² = distance³ ÷ mass.
export const orbitalPeriod = (semiMajorAxis: number, starMass = 1): number =>
  Math.sqrt(semiMajorAxis ** 3 / starMass);

export const semiMinorAxis = (semiMajorAxis: number, eccentricity: number): number =>
  semiMajorAxis * Math.sqrt(1 - eccentricity ** 2);

// Solves Kepler's equation, M = E − e × sin(E), with Newton's method.
export const eccentricAnomaly = (meanAnomaly: number, eccentricity: number): number => {
  const turns = Math.floor(meanAnomaly / (2 * Math.PI));
  const mean = meanAnomaly - turns * 2 * Math.PI;
  let anomaly = eccentricity > 0.7 ? Math.PI : mean;
  for (let step = 0; step < 30; step += 1) {
    const change = (anomaly - eccentricity * Math.sin(anomaly) - mean) / (1 - eccentricity * Math.cos(anomaly));
    anomaly -= change;
    if (Math.abs(change) < 1e-12) break;
  }
  return anomaly + turns * 2 * Math.PI;
};

// Position measured from the star. The closest point is on the positive x side.
// The fraction is the share of one period since the closest point.
export const orbitPosition = (semiMajorAxis: number, eccentricity: number, fraction: number): Point => {
  const anomaly = eccentricAnomaly(fraction * 2 * Math.PI, eccentricity);
  return [
    semiMajorAxis * (Math.cos(anomaly) - eccentricity),
    semiMinorAxis(semiMajorAxis, eccentricity) * Math.sin(anomaly),
  ];
};

export const orbitArc = (semiMajorAxis: number, eccentricity: number, from: number, to: number, segments = 60): Point[] =>
  Array.from({ length: segments + 1 }, (_, index) => orbitPosition(semiMajorAxis, eccentricity, from + (to - from) * index / segments));

// Adds up the thin triangles between the star and each piece of the arc.
export const sweptArea = (arc: Point[]): number => arc.slice(1)
  .reduce((total, [x, y], index) => total + Math.abs(arc[index][0] * y - x * arc[index][1]) / 2, 0);

export const arcLength = (arc: Point[]): number => arc.slice(1)
  .reduce((total, [x, y], index) => total + Math.hypot(x - arc[index][0], y - arc[index][1]), 0);

// Speed in km/s at a given distance from the Sun.
export const orbitalSpeed = (distance: number, semiMajorAxis: number): number =>
  EARTH_SPEED * Math.sqrt(2 / distance - 1 / semiMajorAxis);

export const wellDepth = (distance: number): number => -1 / distance;

export interface Launch {
  kinetic: number;
  potential: number;
  total: number;
  // Null when the object never returns.
  semiMajorAxis: number | null;
  nearest: number;
  // Infinity when the object never returns.
  farthest: number;
}

// Launch from 1 AU. Speed is relative to circular speed. The angle is in degrees, from sideways (0) to straight out (90).
export const launchFromOneAu = (speed: number, angle: number): Launch => {
  const kinetic = speed ** 2 / 2;
  const potential = wellDepth(1);
  const total = kinetic + potential;
  const sideways = angle === 90 ? 0 : speed * Math.cos(angle * Math.PI / 180);
  const eccentricity = Math.sqrt(Math.max(0, 1 + 2 * total * sideways ** 2));
  const semiMajorAxis = total < 0 ? -1 / (2 * total) : null;
  return {
    kinetic,
    potential,
    total,
    semiMajorAxis,
    nearest: sideways ** 2 / (1 + eccentricity),
    farthest: semiMajorAxis === null ? Infinity : semiMajorAxis * (1 + eccentricity),
  };
};
