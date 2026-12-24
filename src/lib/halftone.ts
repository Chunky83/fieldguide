import type { Rgb } from "@/lib/color";

export type Shape = "Dots" | "Lines";
export type InkSet = "Black" | "Two colors" | "Four colors";
export interface Halftone {
  cell: number;
  angle: number;
  shape: Shape;
  ink: InkSet;
}

export const PAPER = "#f6f1e4";

interface Ink {
  name: string;
  color: string;
  // How far this ink's grid is turned from the screen angle.
  offset: number;
  // How much of this ink a color of the picture needs, from 0 to 1.
  need: (rgb: Rgb) => number;
}

export function darkness([r, g, b]: Rgb): number {
  return 1 - (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function toCmyk([r, g, b]: Rgb) {
  const k = 1 - Math.max(r, g, b) / 255;
  const part = (channel: number) => (k >= 1 ? 0 : (1 - channel / 255 - k) / (1 - k));
  return { c: part(r), m: part(g), y: part(b), k };
}

export const INKS: Record<InkSet, Ink[]> = {
  Black: [{ name: "black", color: "#18181b", offset: 0, need: darkness }],
  "Two colors": [
    { name: "blue", color: "#1d4fa8", offset: 0, need: ([r]) => 1 - r / 255 },
    { name: "red", color: "#e8382f", offset: 30, need: ([, , b]) => 1 - b / 255 },
  ],
  "Four colors": [
    { name: "cyan", color: "#00a9e8", offset: -30, need: (rgb) => toCmyk(rgb).c },
    { name: "magenta", color: "#ec108c", offset: 30, need: (rgb) => toCmyk(rgb).m },
    { name: "yellow", color: "#ffe000", offset: -45, need: (rgb) => toCmyk(rgb).y },
    { name: "black", color: "#18181b", offset: 0, need: (rgb) => toCmyk(rgb).k },
  ],
};

export function screenAngle(angle: number, offset: number): number {
  return (angle + offset + 180) % 180;
}

export function screenAngles(ink: InkSet, angle: number): number[] {
  return INKS[ink].map(({ offset }) => screenAngle(angle, offset));
}

const share = (dark: number) => Math.min(1, Math.max(0, dark));

// The dot's area, not its width, follows the darkness of its cell.
export function dotRadius(spacing: number, dark: number): number {
  return spacing * Math.sqrt(share(dark) / Math.PI);
}

// Half the thickness of a line, measured from its middle to either side.
export function lineHalf(spacing: number, dark: number): number {
  return (spacing * share(dark)) / 2;
}

// A turned grid around the middle of the picture: along its rows, across them, and far enough to cover.
function turned(width: number, height: number, spacing: number, degrees: number) {
  const turn = (degrees * Math.PI) / 180;
  const along = [Math.cos(turn), -Math.sin(turn)];
  const across = [Math.sin(turn), Math.cos(turn)];
  const reach = Math.ceil(Math.hypot(width, height) / 2 / spacing) + 1;
  const at = (u: number, v: number) => ({
    x: width / 2 + along[0] * u + across[0] * v,
    y: height / 2 + along[1] * u + across[1] * v,
  });
  return { along, across, reach, at };
}

export function gridPoints(width: number, height: number, spacing: number, degrees: number) {
  const { reach, at } = turned(width, height, spacing, degrees);
  const points: { x: number; y: number }[] = [];
  for (let row = -reach; row <= reach; row++) {
    for (let column = -reach; column <= reach; column++) {
      const point = at(column * spacing, row * spacing);
      const inside =
        point.x > -spacing && point.x < width + spacing && point.y > -spacing && point.y < height + spacing;
      if (inside) points.push(point);
    }
  }
  return points;
}

const mix = (a: Rgb, b: Rgb, t: number): Rgb => {
  const part = share(t);
  return [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part, a[2] + (b[2] - a[2]) * part];
};

const SKY_TOP: Rgb = [112, 158, 204];
const SKY_LOW: Rgb = [253, 250, 240];
const FLOOR_FAR: Rgb = [222, 190, 146];
const FLOOR_NEAR: Rgb = [252, 240, 208];
const SHADOW: Rgb = [42, 24, 36];
const BALL: Rgb = [232, 86, 30];
const LIGHT = [-0.55, -0.6, 0.58];
const HORIZON = 0.2;
const RADIUS = 0.37;

function ballColor(x: number, y: number): Rgb {
  const out = Math.max(1, Math.hypot(x, y));
  const px = x / out;
  const py = y / out;
  const pz = Math.sqrt(Math.max(0, 1 - px * px - py * py));
  const facing = px * LIGHT[0] + py * LIGHT[1] + pz * LIGHT[2];
  const shine = Math.max(0, 2 * facing * pz - LIGHT[2]) ** 22;
  const lit = mix(SHADOW, BALL, Math.max(0, facing) * 1.15);
  const bounce = mix(lit, FLOOR_FAR, Math.max(0, py) * (1 - pz) * 0.55);
  return mix(bounce, [255, 255, 255], shine * 1.1);
}

function backdropColor(u: number, v: number): Rgb {
  if (v < HORIZON) return mix(SKY_TOP, SKY_LOW, (v + 0.5) / (HORIZON + 0.5) - u * 0.12);
  const floor = mix(FLOOR_FAR, FLOOR_NEAR, (v - HORIZON) / (0.5 - HORIZON));
  const spread = Math.hypot((u - 0.02) / 0.48, (v - 0.32) / 0.085);
  return mix(floor, SHADOW, (1.25 - spread) * 0.95);
}

// The source picture: a lit ball on a floor, before a sky that pales toward the horizon.
export function sourceColor(x: number, y: number, width: number, height: number): Rgb {
  // A narrow frame shrinks the scene, so the ball keeps some sky around it.
  const unit = Math.min(height, width * 0.75);
  const u = (x - width / 2) / unit;
  const v = (y - height / 2) / unit;
  const px = (u + 0.12) / RADIUS;
  const py = (v + 0.04) / RADIUS;
  // The ball's edge blends over one pixel, so it has no stairs.
  const cover = (1 - Math.hypot(px, py)) * RADIUS * unit + 0.5;
  if (cover >= 1) return ballColor(px, py);
  if (cover <= 0) return backdropColor(u, v);
  return mix(backdropColor(u, v), ballColor(px, py), cover);
}

// Four looks into the cell, so an edge through it gives an in-between dot.
function cellNeed(ink: Ink, x: number, y: number, spacing: number, width: number, height: number) {
  const step = spacing / 4;
  let sum = 0;
  for (const dx of [-step, step]) {
    for (const dy of [-step, step]) sum += ink.need(sourceColor(x + dx, y + dy, width, height));
  }
  return sum / 4;
}

export function paintHalftone(
  pen: CanvasRenderingContext2D,
  width: number,
  height: number,
  { cell, angle, shape, ink }: Halftone,
) {
  pen.globalCompositeOperation = "source-over";
  pen.fillStyle = PAPER;
  pen.fillRect(0, 0, width, height);
  pen.globalCompositeOperation = "multiply";
  for (const one of INKS[ink]) {
    const degrees = screenAngle(angle, one.offset);
    pen.fillStyle = one.color;
    pen.beginPath();
    if (shape === "Dots") {
      for (const { x, y } of gridPoints(width, height, cell, degrees)) {
        const radius = dotRadius(cell, cellNeed(one, x, y, cell, width, height));
        if (radius < 0.2) continue;
        pen.moveTo(x + radius, y);
        pen.arc(x, y, radius, 0, Math.PI * 2);
      }
    } else {
      const { across, reach, at } = turned(width, height, cell, degrees);
      const step = Math.min(3, cell / 2);
      for (let row = -reach; row <= reach; row++) {
        const sides: [number, number][][] = [[], []];
        for (let u = -reach * cell; u <= reach * cell; u += step) {
          const { x, y } = at(u, row * cell);
          const half = lineHalf(cell, one.need(sourceColor(x, y, width, height)));
          sides[0].push([x + across[0] * half, y + across[1] * half]);
          sides[1].push([x - across[0] * half, y - across[1] * half]);
        }
        const [first, ...rest] = [...sides[0], ...sides[1].reverse()];
        pen.moveTo(...first);
        for (const point of rest) pen.lineTo(...point);
        pen.closePath();
      }
    }
    pen.fill();
  }
  pen.globalCompositeOperation = "source-over";
}

// Sizes the canvas for the screen, up to twice its size on the page. That also clears it.
export function fitCanvas(node: HTMLCanvasElement | null, { width, height }: { width: number; height: number }) {
  const pen = node?.getContext("2d");
  if (!node || !pen || !width || !height) return null;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  node.width = Math.round(width * ratio);
  node.height = Math.round(height * ratio);
  return pen;
}

// The smooth picture, in gray when one black ink is all it will be printed with.
export function paintSource(pen: CanvasRenderingContext2D, width: number, height: number, gray: boolean) {
  const image = pen.createImageData(width, height);
  let at = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const rgb = sourceColor(x + 0.5, y + 0.5, width, height);
      const level = 255 * (1 - darkness(rgb));
      image.data[at++] = gray ? level : rgb[0];
      image.data[at++] = gray ? level : rgb[1];
      image.data[at++] = gray ? level : rgb[2];
      image.data[at++] = 255;
    }
  }
  pen.putImageData(image, 0, 0);
}
