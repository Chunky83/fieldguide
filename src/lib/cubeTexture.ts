import { hexToRgb } from "@/lib/color";
import { fbmAt, hash } from "@/lib/noise";

type Triple = readonly [number, number, number];

interface Sky {
  top: string;
  bottom: string;
  water: string;
  // A cloud has the first color where the light reaches it and the second where it doesn't.
  cloud: readonly [string, string];
  // How much of the sky stays free of clouds, from 0 to 1.
  open: number;
  light: string;
  lightFrom: Triple;
  // How far the light spreads into the air around it, from 0 to 1.
  haze: number;
  stars: number;
}

export const SKIES = {
  Day: {
    top: "#3a6fa8",
    bottom: "#dbe5e8",
    water: "#3d5163",
    cloud: ["#ffffff", "#8995a3"],
    open: 0.42,
    light: "#fff7e6",
    lightFrom: [0.66, 0.56, 0.5],
    haze: 1,
    stars: 0,
  },
  Dusk: {
    top: "#2b2a63",
    bottom: "#f08a5d",
    water: "#2a2148",
    cloud: ["#ffb489", "#6d4a7c"],
    open: 0.48,
    light: "#ffe0ad",
    lightFrom: [0.55, 0.12, -0.83],
    haze: 1,
    stars: 0,
  },
  Night: {
    top: "#05070f",
    bottom: "#1b2f5c",
    water: "#060a16",
    cloud: ["#22376b", "#0b1226"],
    open: 0.56,
    light: "#dbe4ff",
    lightFrom: [0.38, 0.4, -0.83],
    haze: 0.3,
    stars: 160,
  },
} as const satisfies Record<string, Sky>;

export type SkyMood = keyof typeof SKIES;

const SIZE = 256;

// The way each pixel looks, side by side in the order that a cubemap wants them.
export const SIDES = {
  "+X": (u: number, v: number) => [1, -v, -u],
  "-X": (u: number, v: number) => [-1, -v, u],
  "+Y": (u: number, v: number) => [u, 1, v],
  "-Y": (u: number, v: number) => [u, -1, -v],
  "+Z": (u: number, v: number) => [u, -v, 1],
  "-Z": (u: number, v: number) => [-u, -v, -1],
} as const satisfies Record<string, (u: number, v: number) => Triple>;

export type Side = keyof typeof SIDES;
export type SkySides = Record<Side, HTMLCanvasElement>;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function smoothstep(from: number, to: number, value: number) {
  const part = clamp((value - from) / (to - from));
  return part * part * (3 - 2 * part);
}

function mix(a: Triple, b: Triple, part: number): Triple {
  return [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part, a[2] + (b[2] - a[2]) * part];
}

// Colors a direction, not a pixel, so the picture runs on from one side of the box to the next.
export function skyPainter(mood: SkyMood) {
  const { open, lightFrom, haze, ...colors } = SKIES[mood];
  const [top, bottom, water, light] = [colors.top, colors.bottom, colors.water, colors.light].map(hexToRgb);
  const [lit, shaded] = colors.cloud.map(hexToRgb);
  const [sunX, sunY, sunZ] = lightFrom.map((part) => part / Math.hypot(...lightFrom));

  return ([right, height, back]: Triple): Triple => {
    const length = Math.sqrt(right * right + height * height + back * back);
    const [x, y, z] = [right / length, height / length, back / length];
    const up = Math.abs(y);
    const toSun = clamp(x * sunX + up * sunY + z * sunZ);
    const glow = haze * (0.35 * toSun ** 6 + 0.6 * toSun ** 60);
    const air = mix(bottom, top, up ** 0.55);
    if (y < 0) return mix(mix(air, water, smoothstep(0, 0.5, up)), light, glow * 0.45);

    const sky = mix(air, light, clamp(glow + smoothstep(0.9982, 0.999, toSun)));
    // The clouds lie on a flat sheet overhead, so they get smaller toward the horizon.
    const [across, along] = [(x / (up + 0.28)) * 1.7 + 40, (z / (up + 0.28)) * 1.7 + 40];
    const thickness = fbmAt(across, along, 5);
    const cover = smoothstep(open, open + 0.13, thickness) * smoothstep(0, 0.16, up);
    if (cover === 0) return sky;
    // Where the cloud is thinner toward the sun, the light gets in.
    const sunSide = fbmAt(across + sunX * 0.2, along + sunZ * 0.2, 4);
    const bright = 0.62 + (thickness - sunSide) * 4 - smoothstep(0.6, 0.85, thickness) * 0.35 + glow;
    return mix(sky, mix(shaded, lit, clamp(bright)), cover);
  };
}

function paintSide(side: Side, mood: SkyMood) {
  const canvas = Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE });
  const pen = canvas.getContext("2d");
  if (!pen) return canvas;
  const image = pen.createImageData(SIZE, SIZE);
  const colorOf = skyPainter(mood);
  const middle = (pixel: number) => (2 * (pixel + 0.5)) / SIZE - 1;
  for (let i = 0; i < SIZE * SIZE; i++) {
    const color = colorOf(SIDES[side](middle(i % SIZE), middle(Math.floor(i / SIZE))));
    image.data.set(color, i * 4);
    image.data[i * 4 + 3] = 255;
  }
  pen.putImageData(image, 0, 0);

  pen.fillStyle = "#f4f4f5";
  // Below the horizon there is water, so the stars end above it.
  const lowest = { "+Y": SIZE, "-Y": 0 }[side as string] ?? SIZE / 2 - 14;
  const place = 3 * Object.keys(SIDES).indexOf(side);
  for (let i = 0; i < (SKIES[mood].stars * lowest) / SIZE; i++) {
    const size = hash(i, place + 2) ** 3;
    pen.globalAlpha = 0.35 + 0.65 * size;
    pen.beginPath();
    pen.arc(hash(i, place) * SIZE, hash(i, place + 1) * lowest, 0.45 + 0.65 * size, 0, 2 * Math.PI);
    pen.fill();
  }
  return canvas;
}

const painted = new Map<SkyMood, SkySides>();

export function paintSky(mood: SkyMood): SkySides {
  const box =
    painted.get(mood) ??
    (Object.fromEntries((Object.keys(SIDES) as Side[]).map((side) => [side, paintSide(side, mood)])) as SkySides);
  painted.set(mood, box);
  return box;
}

// The same pictures with a frame and a name on each, to see where one side ends and the next begins.
export function nameSides(sides: SkySides): SkySides {
  // Larger than the pictures, because soft clouds look fine but soft letters don't.
  const size = SIZE * 2;
  const named = Object.entries(sides).map(([side, picture]) => {
    const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
    const pen = canvas.getContext("2d");
    if (!pen) return [side, canvas];
    pen.drawImage(picture, 0, 0, size, size);
    pen.strokeStyle = "rgba(255,255,255,0.45)";
    pen.lineWidth = 1.5;
    pen.strokeRect(14, 14, size - 28, size - 28);
    pen.fillStyle = "rgba(255,255,255,0.95)";
    pen.font = "72px JetBrains Mono, ui-monospace, monospace";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.translate(size / 2, size / 2);
    // From inside the box, a cubemap shows its pictures mirrored.
    pen.scale(-1, 1);
    if (side.endsWith("Y")) pen.rotate(Math.PI);
    pen.fillText(side, 0, 0);
    return [side, canvas];
  });
  return Object.fromEntries(named) as SkySides;
}
