import { hexToRgb, type Rgb } from "@/lib/color";

// A place on the panel, as shares of its width and height.
export type Point = readonly [x: number, y: number];

interface Size {
  width: number;
  height: number;
}

// Staggered on purpose: four points in a square blend into four quarters with a seam between them.
export const MESH_HOME: readonly Point[] = [
  [0.12, 0.24],
  [0.72, 0.12],
  [0.3, 0.86],
  [0.9, 0.7],
];

// The field is computed this small and scaled up by the browser, so a drag stays cheap.
export const MESH_FIELD = { width: 160, height: 76 };

const MESH_INK = { dark: "#111827", white: "#ffffff" } as const;

// Pixels from a point to the panel's edge, so a handle and its focus ring are never cut off.
const EDGE = 22;
// Inside this distance, in panel heights, a point shows only its own color.
const NEAR = 0.01;
const GRAIN_ALPHA = 26;

const inside = (value: number, edge: number) => Math.min(1 - edge, Math.max(edge, value));

export const keepInside = ([x, y]: Point, panel: Size): Point => [
  inside(x, EDGE / panel.width),
  inside(y, EDGE / panel.height),
];

// Softness 100 gives a wide, soft field and 0 gives separate patches.
export const exponentFor = (softness: number) => 6 - (softness / 100) * 4;

// `aspect` is the panel's width over its height, so that near means near on the screen.
export function weightsAt(
  [atX, atY]: Point,
  points: readonly Point[],
  exponent: number,
  aspect: number,
  weights: number[] = [],
): number[] {
  const near = NEAR ** exponent;
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const x = (atX - points[i][0]) * aspect;
    const y = atY - points[i][1];
    weights[i] = 1 / ((x * x + y * y) ** (exponent / 2) + near);
    total += weights[i];
  }
  for (let i = 0; i < points.length; i++) weights[i] /= total;
  return weights;
}

export function toLinear(level: number): number {
  const c = level / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function toSrgb(light: number): number {
  const c = light <= 0.0031308 ? light * 12.92 : 1.055 * light ** (1 / 2.4) - 0.055;
  return Math.round(c * 255);
}

const linearColor = (hex: string) => hexToRgb(hex).map(toLinear);

function mix(linear: number[][], weights: number[]): Rgb {
  let [r, g, b] = [0, 0, 0];
  for (let i = 0; i < weights.length; i++) {
    r += linear[i][0] * weights[i];
    g += linear[i][1] * weights[i];
    b += linear[i][2] * weights[i];
  }
  return [toSrgb(r), toSrgb(g), toSrgb(b)];
}

export function colorAt(
  at: Point,
  points: readonly Point[],
  colors: readonly string[],
  exponent: number,
  aspect: number,
): Rgb {
  return mix(colors.map(linearColor), weightsAt(at, points, exponent, aspect));
}

export function meshPixels(
  points: readonly Point[],
  colors: readonly string[],
  softness: number,
  aspect: number,
) {
  const { width, height } = MESH_FIELD;
  const linear = colors.map(linearColor);
  const exponent = exponentFor(softness);
  const weights: number[] = [];
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let row = 0, i = 0; row < height; row++) {
    for (let column = 0; column < width; column++, i += 4) {
      weightsAt([(column + 0.5) / width, (row + 0.5) / height], points, exponent, aspect, weights);
      const [r, g, b] = mix(linear, weights);
      pixels[i] = r;
      pixels[i + 1] = g;
      pixels[i + 2] = b;
      pixels[i + 3] = 255;
    }
  }
  return pixels;
}

const strength = (rgb: Rgb) => (Math.max(...rgb) - Math.min(...rgb)) / 255;

// Mud is a spot that is both dark and far less colorful than the points it is mixed from.
export function turnsMuddy(
  points: readonly Point[],
  colors: readonly string[],
  softness: number,
  aspect: number,
): boolean {
  const linear = colors.map(linearColor);
  const strengths = colors.map((color) => strength(hexToRgb(color)));
  const exponent = exponentFor(softness);
  for (let y = 0.05; y < 1; y += 0.1) {
    for (let x = 0.025; x < 1; x += 0.05) {
      const weights = weightsAt([x, y], points, exponent, aspect);
      const brought = weights.reduce((sum, weight, i) => sum + weight * strengths[i], 0);
      const spot = mix(linear, weights);
      if (Math.max(...spot) < 190 && brought - strength(spot) > 0.4) return true;
    }
  }
  return false;
}

const luminance = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

// Text may sit anywhere, so each ink is judged by its worst spot, and the better one is used.
export function bestInk(pixels: Uint8ClampedArray, grain = false) {
  // Seen from a distance, the specks average out to a thin veil of middle gray.
  const veil = grain ? GRAIN_ALPHA / 255 : 0;
  const light = Array.from({ length: 256 }, (_, level) => toLinear(128 * veil + level * (1 - veil)));
  let darkest = 1;
  let lightest = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const spot = luminance(light[pixels[i]], light[pixels[i + 1]], light[pixels[i + 2]]);
    if (spot < darkest) darkest = spot;
    if (spot > lightest) lightest = spot;
  }
  const weakest = (hex: string) => {
    const [r, g, b] = linearColor(hex);
    const ink = luminance(r, g, b);
    // Text is hardest to read where the field comes closest to its own lightness.
    const spot = Math.min(lightest, Math.max(darkest, ink));
    return (Math.max(ink, spot) + 0.05) / (Math.min(ink, spot) + 0.05);
  };
  const dark = weakest(MESH_INK.dark);
  const white = weakest(MESH_INK.white);
  return dark >= white
    ? { name: "Dark", color: MESH_INK.dark, ratio: dark }
    : { name: "White", color: MESH_INK.white, ratio: white };
}

export function placeName([x, y]: Point): string {
  const third = (value: number) => (value < 1 / 3 ? 0 : value > 2 / 3 ? 2 : 1);
  const column = ["left", "center", "right"][third(x)];
  const row = ["top", "middle", "bottom"][third(y)];
  return row === "middle" && column === "center" ? "center" : `${row} ${column}`;
}

// Gray specks from a fixed seed, so the grain holds still and looks the same on every visit.
export function grainPixels(size: number) {
  const pixels = new Uint8ClampedArray(size * size * 4);
  let state = 7;
  for (let i = 0; i < pixels.length; i += 4) {
    state = (state * 48271) % 2147483647;
    const level = state % 256;
    pixels.set([level, level, level, GRAIN_ALPHA], i);
  }
  return pixels;
}
