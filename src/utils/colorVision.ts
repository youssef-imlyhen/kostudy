// Screen color (sRGB), HSL, and a model of the three cone types in the human eye.

export type Triple = [number, number, number];

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

// Hue in degrees, saturation and lightness in percent. Returns red, green, and blue from 0 to 255.
export const hslToRgb = (hue: number, saturation: number, lightness: number): Triple => {
  const light = lightness / 100;
  const reach = (saturation / 100) * Math.min(light, 1 - light);
  const channel = (offset: number) => {
    const position = (offset + hue / 30) % 12;
    return Math.round(255 * (light - reach * clamp(Math.min(position - 3, 9 - position), -1, 1)));
  };
  return [channel(0), channel(8), channel(4)];
};

export const rgbToHsl = ([red, green, blue]: Triple): Triple => {
  const [r, g, b] = [red / 255, green / 255, blue / 255];
  const high = Math.max(r, g, b);
  const low = Math.min(r, g, b);
  const range = high - low;
  const lightness = (high + low) / 2;
  if (range === 0) return [0, 0, Math.round(lightness * 100)];
  const saturation = range / (1 - Math.abs(2 * lightness - 1));
  let sector = (r - g) / range + 4;
  if (high === r) sector = ((g - b) / range + 6) % 6;
  else if (high === g) sector = (b - r) / range + 2;
  return [Math.round(sector * 60) % 360, Math.round(saturation * 100), Math.round(lightness * 100)];
};

export const toCss = ([red, green, blue]: Triple) => `rgb(${red} ${green} ${blue})`;

// Screen values are not proportional to light. This is the standard sRGB curve, from 0–255 to 0–1.
const toLight = (value: number) => {
  const share = value / 255;
  return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
};
const fromLight = (light: number) => {
  const share = clamp(light, 0, 1);
  return Math.round(255 * (share <= 0.0031308 ? share * 12.92 : 1.055 * share ** (1 / 2.4) - 0.055));
};

const multiply = (matrix: Triple[], [a, b, c]: Triple): Triple =>
  matrix.map((row) => row[0] * a + row[1] * b + row[2] * c) as Triple;

const LIGHT_TO_XYZ: Triple[] = [[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]];
const XYZ_TO_LIGHT: Triple[] = [[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.204, 1.057]];
// Hunt–Pointer–Estévez: from the standard observer to long, medium, and short cones.
const XYZ_TO_CONES: Triple[] = [[0.38971, 0.68898, -0.07868], [-0.22981, 1.1834, 0.04641], [0, 0, 1]];

// Relative luminance: how much the light counts for brightness, in percent of screen white.
export const eyeBrightness = (rgb: Triple): number => multiply(LIGHT_TO_XYZ, rgb.map(toLight) as Triple)[1] * 100;

const conesFromXyz = (xyz: Triple): Triple => multiply(XYZ_TO_CONES, xyz).map((value) => Math.max(0, value)) as Triple;
const whiteCones = conesFromXyz(multiply(LIGHT_TO_XYZ, [1, 1, 1]));

// Long, medium, and short cone signals for a screen color, in percent of the signal for screen white.
export const screenCones = (rgb: Triple): Triple =>
  conesFromXyz(multiply(LIGHT_TO_XYZ, rgb.map(toLight) as Triple)).map((value, index) => value / whiteCones[index] * 100) as Triple;

// The standard observer for light of one wavelength (nm): the fit by Wyman, Sloan, and Shirley (2013).
const lobe = (wavelength: number, center: number, below: number, above: number) =>
  Math.exp(-0.5 * ((wavelength - center) * (wavelength < center ? below : above)) ** 2);
const wavelengthToXyz = (nm: number): Triple => [
  0.362 * lobe(nm, 442, 0.0624, 0.0374) + 1.056 * lobe(nm, 599.8, 0.0264, 0.0323) - 0.065 * lobe(nm, 501.1, 0.049, 0.0382),
  0.821 * lobe(nm, 568.8, 0.0213, 0.0247) + 0.286 * lobe(nm, 530.9, 0.0613, 0.0322),
  1.217 * lobe(nm, 437, 0.0845, 0.0278) + 0.681 * lobe(nm, 459, 0.0385, 0.0725),
];

export const WAVELENGTHS = Array.from({ length: 301 }, (_, index) => 400 + index);
const rawCurves = WAVELENGTHS.map((nm) => conesFromXyz(wavelengthToXyz(nm)));
const conePeaks = [0, 1, 2].map((cone) => Math.max(...rawCurves.map((curve) => curve[cone])));

// Sensitivity of each cone type to one wavelength, in percent of its own peak.
export const coneSensitivity = (nm: number): Triple =>
  conesFromXyz(wavelengthToXyz(nm)).map((value, index) => value / conePeaks[index] * 100) as Triple;

export interface Lamp {
  nm: number;
  power: number;
}

// Cones add up all the light they catch. They do not record which wavelength it came from.
export const lampCones = (lamps: Lamp[]): Triple => lamps.reduce<Triple>((total, { nm, power }) => {
  const curve = coneSensitivity(nm);
  return total.map((value, index) => value + curve[index] * power) as Triple;
}, [0, 0, 0]);

// The nearest color a screen can show. Pure wavelengths lie outside its range, so this is only a stand-in.
export const lampsToRgb = (lamps: Lamp[], exposure = 1): Triple => {
  const xyz = lamps.reduce<Triple>((total, { nm, power }) => {
    const part = wavelengthToXyz(nm);
    return total.map((value, index) => value + part[index] * power * exposure) as Triple;
  }, [0, 0, 0]);
  return multiply(XYZ_TO_LIGHT, xyz).map(fromLight) as Triple;
};
