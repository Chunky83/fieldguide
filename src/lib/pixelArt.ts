import { hexToRgb, type Rgb } from "@/lib/color";

export const PALETTES = {
  "4 greens": ["#0f2419", "#2a4d33", "#74a24c", "#d8e89c"],
  "8 sunset": ["#1c1430", "#4a2559", "#93335c", "#d9483b", "#f0893a", "#f9c86b", "#fdf0c8", "#3f7a5a"],
  "16 arcade": [
    "#14101f", "#3a2f4f", "#6d6a80", "#b9b6c6", "#fbfaf5", "#8a2442", "#e23c3c", "#f58b32",
    "#f7d44a", "#2f6b45", "#76c64a", "#2b4a8c", "#3aa0e0", "#93e0f0", "#9b4fa8", "#f2b98f",
  ],
};

export type PaletteName = keyof typeof PALETTES;

// The scene is 64 by 48 units, so every grid width keeps the same 4 to 3 shape.
export const SCENE = { width: 64, height: 48 };

export const gridHeight = (width: number) => (width * SCENE.height) / SCENE.width;

type Inside = (x: number, y: number) => boolean;
type Ramp = (t: number) => Rgb;

interface Shape {
  // Shapes of one group share an outline. A higher group lies in front, and group 0 is backdrop.
  group: number;
  inside: Inside;
  // How far along its shades a point lies. A shape without it is one flat color.
  shade?: (x: number, y: number) => number;
  color: Ramp;
  // Hues that differ can still be equally bright, so the four greens get shades of their own.
  green: Ramp;
}

const STEPS = 255;

function ramp(...stops: [at: number, hex: string][]): Ramp {
  const colors = stops.map(([at, hex]) => ({ at, rgb: hexToRgb(hex) }));
  const table = Array.from({ length: STEPS + 1 }, (_, step): Rgb => {
    const t = step / STEPS;
    const next = colors.findIndex((stop) => stop.at >= t);
    if (next === 0) return colors[0].rgb;
    if (next < 0) return colors[colors.length - 1].rgb;
    const [a, b] = [colors[next - 1], colors[next]];
    const part = (t - a.at) / (b.at - a.at);
    return [0, 1, 2].map((i) => a.rgb[i] + (b.rgb[i] - a.rgb[i]) * part) as unknown as Rgb;
  });
  return (t) => table[Math.round(Math.min(1, Math.max(0, t)) * STEPS)];
}

const flat = (hex: string) => ramp([0, hex]);
const [BLACK, DARK, MID, LIGHT] = PALETTES["4 greens"];

const disc = (cx: number, cy: number, rx: number, ry = rx): Inside => (x, y) =>
  ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

const either = (...parts: Inside[]): Inside => (x, y) => parts.some((inside) => inside(x, y));

const cap = (cx: number, base: number, rx: number, ry: number): Inside => {
  const [dome, rim] = [disc(cx, base, rx, ry), disc(cx, base, rx, ry * 0.22)];
  return (x, y) => (y <= base ? dome(x, y) : rim(x, y));
};

const stem = (cx: number, top: number, bottom: number, narrow: number, wide: number): Inside => (x, y) => {
  if (y < top || y > bottom) return false;
  const t = (y - top) / (bottom - top);
  return Math.abs(x - cx) <= narrow + (wide - narrow) * t * t;
};

const red = ramp([0, "#f7794a"], [0.4, "#d93c3c"], [1, "#7c2350"]);
const redGreen = ramp([0.45, DARK], [1, BLACK]);
const cream = ramp([0, "#fdf3d2"], [0.6, "#f3cf9c"], [1, "#b97a6c"]);
const creamGreen = ramp([0.2, MID], [0.38, LIGHT], [0.6, LIGHT], [0.8, MID]);
const spots = { color: flat("#fdf0c8"), green: flat(LIGHT) };

// Each scene is painted in this order, so a later shape covers an earlier one.
// Centers sit on multiples of 4, which fall on a pixel edge or a pixel middle at every grid width.
const LANDSCAPE: Shape[] = [
  {
    group: 0,
    inside: () => true,
    shade: (_, y) => y / SCENE.height,
    color: ramp([0, "#321e55"], [0.34, "#6d2b60"], [0.56, "#d24a44"], [0.72, "#f39440"], [0.84, "#f9cf76"]),
    green: ramp([0.25, MID], [0.7, LIGHT]),
  },
  { group: 0, inside: disc(56, 12, 5.5), color: flat("#fbe29a"), green: flat(LIGHT) },
  {
    group: 0,
    inside: either(disc(3, 49, 27, 17), disc(64, 50, 25, 20)),
    color: flat("#562a5c"),
    green: flat(DARK),
  },
  {
    group: 1,
    inside: disc(31, 57, 37, 20),
    shade: (x, y) => (y - 37) / 12 + (x - 31) / 110,
    color: ramp([0, "#74b356"], [0.4, "#3f8456"], [1, "#2f6b4c"]),
    green: flat(MID),
  },
  {
    group: 2,
    inside: stem(28, 22, 40, 4.6, 7.2),
    shade: (x) => (x - 21) / 14,
    color: cream,
    green: creamGreen,
  },
  {
    group: 3,
    inside: cap(28, 24, 19, 17),
    shade: (x, y) => Math.hypot(x - 19, y - 9) / 36,
    color: red,
    green: redGreen,
  },
  { group: 3, inside: either(disc(20, 16, 3.3), disc(32, 12, 2.6), disc(40, 20, 2.6), disc(28, 20, 1.5)), ...spots },
  { group: 4, inside: stem(52, 34, 42, 1.9, 2.7), color: flat("#f6dcae"), green: flat(LIGHT) },
  { group: 5, inside: cap(52, 36, 7, 6.5), color: flat("#f0893a"), green: flat(MID) },
  {
    group: 1,
    inside: either(...[[8, 44], [44, 44], [56, 44]].map(([x, y]) => disc(x, y, 1.2))),
    color: flat("#f9c86b"),
    green: flat(LIGHT),
  },
];

const ICON: Shape[] = [
  {
    group: 0,
    inside: () => true,
    shade: (_, y) => y / SCENE.height,
    color: ramp([0.2, "#f0893a"], [0.75, "#f8ce5c"]),
    green: ramp([0.2, MID], [0.75, LIGHT]),
  },
  { group: 0, inside: (_, y) => y >= 44, color: flat("#3f8456"), green: flat(DARK) },
  { group: 1, inside: stem(32, 24, 48, 8, 8), shade: (x) => (x - 23) / 18, color: cream, green: creamGreen },
  {
    group: 2,
    inside: cap(32, 24, 24, 20),
    shade: (x, y) => Math.hypot(x - 20, y - 6) / 44,
    color: red,
    green: redGreen,
  },
  { group: 2, inside: either(disc(20, 20, 4.4), disc(32, 12, 4.4), disc(44, 20, 4.4)), ...spots },
];

// A landscape does not survive on so few pixels, so the smallest grids hold one mushroom.
export const isIcon = (width: number) => width <= 24;

function topShape(shapes: Shape[], x: number, y: number) {
  for (let i = shapes.length - 1; i > 0; i--) if (shapes[i].inside(x, y)) return i;
  return 0;
}

const shadeOf = (shape: Shape, x: number, y: number) => shape.shade?.(x, y) ?? 0;

const WEIGHTS = [2, 4, 3];

function distance(a: Rgb, b: Rgb) {
  return WEIGHTS[0] * (a[0] - b[0]) ** 2 + WEIGHTS[1] * (a[1] - b[1]) ** 2 + WEIGHTS[2] * (a[2] - b[2]) ** 2;
}

export function nearest(color: Rgb, palette: readonly Rgb[]) {
  let best = 0;
  for (let i = 1; i < palette.length; i++) {
    if (distance(color, palette[i]) < distance(color, palette[best])) best = i;
  }
  return best;
}

// Where a 2 by 2 block gives in to the later color. Halfway between two colors it is a checker.
const THRESHOLDS = [0.34, 0.6, 0.66, 0.4];
const STRAY = 0.06;

export function dithered(color: Rgb, palette: readonly Rgb[], column: number, row: number) {
  const first = nearest(color, palette);
  const others = palette.map((_, i) => i).filter((i) => i !== first);
  const second = others[nearest(color, others.map((i) => palette[i]))];
  // In palette order, not nearest first, so the pattern keeps its phase across the halfway point.
  const [low, high] = first < second ? [first, second] : [second, first];
  const [a, b] = [palette[low], palette[high]];
  const length = distance(a, b);
  const along = WEIGHTS.reduce((sum, weight, i) => sum + weight * (color[i] - a[i]) * (b[i] - a[i]), 0);
  // A pair whose mixes all miss the wanted color would only add a stray hue.
  if (distance(color, a) - along ** 2 / length > STRAY * length) return first;
  return along / length > THRESHOLDS[(row % 2) * 2 + (column % 2)] ? high : low;
}

interface Cell {
  shape: Shape;
  shade: number;
}

export interface Sampled {
  width: number;
  height: number;
  cells: Cell[];
}

const SAMPLES = 4;

export function sampleScene(width: number): Sampled {
  const height = gridHeight(width);
  const unit = SCENE.width / width;
  const shapes = isIcon(width) ? ICON : LANDSCAPE;
  const cells = Array.from({ length: width * height }, (_, index) => {
    const count = shapes.map(() => 0);
    const shade = shapes.map(() => 0);
    for (let i = 0; i < SAMPLES * SAMPLES; i++) {
      const x = ((index % width) + ((i % SAMPLES) + 0.5) / SAMPLES) * unit;
      const y = (Math.floor(index / width) + (Math.floor(i / SAMPLES) + 0.5) / SAMPLES) * unit;
      const id = topShape(shapes, x, y);
      count[id]++;
      shade[id] += shadeOf(shapes[id], x, y);
    }
    // The shape that fills most of the pixel wins it, so edges never turn into in-between colors.
    const id = count.indexOf(Math.max(...count));
    return { shape: shapes[id], shade: shade[id] / count[id] };
  });
  return { width, height, cells };
}

interface Options {
  colors: PaletteName;
  outline: boolean;
  dither: boolean;
}

export function pixelArt({ width, height, cells }: Sampled, { colors, outline, dither }: Options): Rgb[] {
  const palette = PALETTES[colors].map(hexToRgb);
  const darkest = palette[nearest([0, 0, 0], palette)];
  return cells.map(({ shape, shade }, index) => {
    const [column, row] = [index % width, Math.floor(index / width)];
    const edge =
      outline &&
      [
        column > 0 && cells[index - 1],
        column < width - 1 && cells[index + 1],
        row > 0 && cells[index - width],
        row < height - 1 && cells[index + width],
      ].some((other) => other && other.shape.group > shape.group);
    if (edge) return darkest;
    const wanted = (colors === "4 greens" ? shape.green : shape.color)(shade);
    return palette[dither && shape.shade ? dithered(wanted, palette, column, row) : nearest(wanted, palette)];
  });
}

export function smoothScene(width: number, icon: boolean) {
  const height = gridHeight(width);
  const unit = SCENE.width / width;
  const shapes = icon ? ICON : LANDSCAPE;
  const data = new Uint8ClampedArray(width * height * 4).fill(255);
  const ids = new Uint8Array(width * height);
  for (let i = 0; i < ids.length; i++) {
    ids[i] = topShape(shapes, ((i % width) + 0.5) * unit, (Math.floor(i / width) + 0.5) * unit);
  }
  for (let i = 0; i < ids.length; i++) {
    const [column, row] = [i % width, Math.floor(i / width)];
    // Only a pixel on the edge of a shape needs more than one sample.
    const edge = [i - 1, i + 1, i - width, i + width].some((other) => (ids[other] ?? ids[i]) !== ids[i]);
    const side = edge ? 3 : 1;
    let [r, g, b] = [0, 0, 0];
    for (let k = 0; k < side * side; k++) {
      const x = (column + ((k % side) + 0.5) / side) * unit;
      const y = (row + (Math.floor(k / side) + 0.5) / side) * unit;
      const shape = shapes[edge ? topShape(shapes, x, y) : ids[i]];
      const color = shape.color(shadeOf(shape, x, y));
      r += color[0];
      g += color[1];
      b += color[2];
    }
    data[i * 4] = r / side ** 2;
    data[i * 4 + 1] = g / side ** 2;
    data[i * 4 + 2] = b / side ** 2;
  }
  return data;
}

export function wholeScale(width: number, height: number, boxWidth: number, boxHeight: number) {
  return Math.max(1, Math.floor(Math.min(boxWidth / width, boxHeight / height)));
}
