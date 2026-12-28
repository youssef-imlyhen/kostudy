// Ray optics with single-color light. Angles are in degrees, measured from the normal. Lengths are in centimeters.
export const toRadians = (degrees: number): number => degrees * Math.PI / 180;
export const toDegrees = (radians: number): number => radians * 180 / Math.PI;

// Returns null when no refracted ray exists, because all the light is reflected.
export const refractedAngle = (angle: number, fromIndex: number, toIndex: number): number | null => {
  const sine = fromIndex * Math.sin(toRadians(angle)) / toIndex;
  return sine > 1 ? null : toDegrees(Math.asin(sine));
};

// Returns null when light can always pass, because the second material is not faster.
export const criticalAngle = (fromIndex: number, toIndex: number): number | null =>
  (fromIndex > toIndex ? toDegrees(Math.asin(toIndex / fromIndex)) : null);

// Thin lens with two equally curved surfaces. Positive values focus, negative values spread, Infinity does nothing.
export const lensFocalLength = (radius: number, lensIndex: number, outsideIndex: number): number => {
  const bending = lensIndex / outsideIndex - 1;
  return bending === 0 ? Infinity : radius / (2 * bending);
};

// Positive values are behind the lens (real image), negative values are in front of it (virtual image).
export const imageDistance = (focalLength: number, objectDistance: number): number =>
  (objectDistance === focalLength ? Infinity : focalLength * objectDistance / (objectDistance - focalLength));

// Negative values mean that the image is upside down.
export const magnification = (focalLength: number, objectDistance: number): number =>
  -imageDistance(focalLength, objectDistance) / objectDistance;

type Vector = [x: number, y: number];

// Snell's law for any surface direction. The normal must point against the incoming ray.
const refractDirection = ([dx, dy]: Vector, [nx, ny]: Vector, ratio: number): Vector | null => {
  const cosine = -(dx * nx + dy * ny);
  const squared = 1 - ratio ** 2 * (1 - cosine ** 2);
  if (squared < 0) return null;
  const along = ratio * cosine - Math.sqrt(squared);
  return [ratio * dx + along * nx, ratio * dy + along * ny];
};

export const lensHalfThickness = (radius: number, halfHeight: number): number =>
  radius - Math.sqrt(radius ** 2 - halfHeight ** 2);

export interface LensRay {
  entry: Vector;
  exit: Vector;
  // Height gained per centimeter after the lens.
  slope: number;
  // Where the ray crosses the axis, measured from the lens center. Null if it never does.
  crossing: number | null;
}

// Follows a horizontal ray through both curved surfaces of a lens centered at x = 0.
export const traceLensRay = (height: number, radius: number, halfHeight: number, lensIndex: number, outsideIndex: number): LensRay | null => {
  const centerOffset = radius - lensHalfThickness(radius, halfHeight);
  const entry: Vector = [centerOffset - Math.sqrt(radius ** 2 - height ** 2), height];
  const inside = refractDirection([1, 0], [(entry[0] - centerOffset) / radius, height / radius], outsideIndex / lensIndex);
  if (!inside) return null;

  // Second surface: a circle centered at x = -centerOffset.
  const fromCenter: Vector = [entry[0] + centerOffset, entry[1]];
  const half = fromCenter[0] * inside[0] + fromCenter[1] * inside[1];
  const distance = -half + Math.sqrt(half ** 2 - fromCenter[0] ** 2 - fromCenter[1] ** 2 + radius ** 2);
  const exit: Vector = [entry[0] + distance * inside[0], entry[1] + distance * inside[1]];
  const outside = refractDirection(inside, [-(exit[0] + centerOffset) / radius, -exit[1] / radius], lensIndex / outsideIndex);
  if (!outside) return null;

  const slope = outside[1] / outside[0];
  const isBentInward = height !== 0 && slope * height < 0 && Math.abs(slope) > 1e-9;
  return { entry, exit, slope, crossing: isBentInward ? exit[0] - exit[1] / slope : null };
};
