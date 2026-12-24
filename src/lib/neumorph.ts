import { blend, contrast, hexToRgb, hslToHex, rgbToHex, type Rgb } from "@/lib/color";

export type Shape = "Flat" | "Convex" | "Concave" | "Pressed";

export interface Depth {
  distance: number;
  blur: number;
}

export interface Shades {
  light: string;
  dark: string;
}

function toHsl(hex: string): [hue: number, saturation: number, lightness: number] {
  const [r, g, b] = hexToRgb(hex).map((channel) => channel / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const spread = max - min;
  const lightness = (max + min) / 2;
  if (spread === 0) return [0, 0, lightness * 100];
  const sextant =
    max === r ? (g - b) / spread : max === g ? (b - r) / spread + 2 : (r - g) / spread + 4;
  const saturation = spread / (1 - Math.abs(2 * lightness - 1));
  return [(sextant * 60 + 360) % 360, saturation * 100, lightness * 100];
}

// `strength` is in points of lightness, so both shadows keep the surface's hue.
export function shades(surface: string, strength: number): Shades {
  const [hue, saturation, lightness] = toHsl(surface);
  return {
    light: hslToHex(hue, saturation, Math.min(100, lightness + strength)),
    dark: hslToHex(hue, saturation, Math.max(0, lightness - strength)),
  };
}

// Close to the normal curve's running total, within 0.01.
const bell = (x: number) => 1 / (1 + Math.exp(-1.702 * x));

// How much of a blurred disc's color is left `from` its center. A CSS blur is a Gaussian of half its size.
function discCover(radius: number, from: number, blur: number): number {
  const sigma = blur / 2;
  let cover = 0;
  let total = 0;
  for (let step = -3; step <= 3; step += 0.25) {
    const weight = Math.exp((-step * step) / 2);
    const half = Math.sqrt(Math.max(0, radius ** 2 - (step * sigma) ** 2));
    cover += weight * (bell((half - from) / sigma) - bell((-half - from) / sigma));
    total += weight;
  }
  return cover / total;
}

export interface Button {
  radius: number;
  depth: Depth;
  inset: boolean;
}

// The color drawn on the diagonal, `from` the button's center: positive is toward the bottom right.
function drawnAt(from: number, surface: string, pair: Shades, { radius, depth, inset }: Button): Rgb {
  const shift = depth.distance * Math.SQRT2;
  const [dark, light] = [from - shift, from + shift].map((at) => {
    const cover = discCover(radius, Math.abs(at), depth.blur);
    // An inset shadow fills what the disc leaves open.
    return inset ? 1 - cover : cover;
  });
  return blend(hexToRgb(pair.dark), blend(hexToRgb(pair.light), hexToRgb(surface), light), dark);
}

// The stronger side of the button's edge as drawn. On a dark surface that is the light shadow.
export function edgeContrast(surface: string, pair: Shades, button: Button): number {
  // The first whole pixel past the edge, because the edge itself is smoothed.
  const rim = button.radius + (button.inset ? -1.5 : 1.5);
  const against = (from: number) => contrast(drawnAt(from, surface, pair, button), hexToRgb(surface));
  return Math.max(against(rim), against(-rim));
}

// What the shadows leave under the two ends of an icon in the middle of the button.
export function shadesUnderIcon(surface: string, pair: Shades, button: Button, iconRadius: number): string[] {
  return [-iconRadius, iconRadius].map((from) => rgbToHex(drawnAt(from, surface, pair, button)));
}

const weakest = (color: string, faces: string[]) =>
  Math.min(...faces.map((face) => contrast(hexToRgb(color), hexToRgb(face))));

// Pure black or white, whichever reads better on the worst of the faces.
export function inkOn(...faces: string[]): "#000000" | "#ffffff" {
  return weakest("#000000", faces) >= weakest("#ffffff", faces) ? "#000000" : "#ffffff";
}

const BLUES = ["#1d4ed8", "#1e40af", "#93c5fd"];

// A blue that reads as text on every face, or the ink where none does.
export function accentOn(...faces: string[]): string {
  return BLUES.find((blue) => weakest(blue, faces) >= 4.5) ?? inkOn(...faces);
}

export function softShadow({ distance, blur }: Depth, { light, dark }: Shades, inset: boolean): string {
  const side = (offset: number, color: string) =>
    `${inset ? "inset " : ""}${offset}px ${offset}px ${blur}px ${color}`;
  return `${side(distance, dark)}, ${side(-distance, light)}`;
}

// Small parts take smaller shadows, or a switch would drown in them.
export function smallDepth({ distance, blur }: Depth): Depth {
  return { distance: Math.max(1, Math.round(distance * 0.4)), blur: Math.round(blur * 0.4) };
}

// The two ends of the face, top left first. The gradient stays faint enough for text to reach 4.5 to 1.
export function faceEnds(shape: Shape, surface: string, strength: number): [from: string, to: string] {
  if (shape !== "Convex" && shape !== "Concave") return [surface, surface];
  let shift = strength * 0.3;
  let { light, dark } = shades(surface, shift);
  while (shift > 0 && weakest(inkOn(light, dark), [light, dark]) < 4.5) {
    shift = Math.max(0, shift - 0.5);
    ({ light, dark } = shades(surface, shift));
  }
  return shape === "Convex" ? [light, dark] : [dark, light];
}

export function faceFill([from, to]: [from: string, to: string]): string {
  return from === to ? from : `linear-gradient(135deg, ${from}, ${to})`;
}
