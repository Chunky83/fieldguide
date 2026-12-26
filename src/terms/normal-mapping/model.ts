export type Relief = "Bricks" | "Dimples" | "Weave";

export type Vector = readonly [number, number, number];

// A height over one tile. It repeats every 1 in u and in v.
export type Height = (u: number, v: number) => number;

export const MAP_SIZE = 256;

const wrap = (value: number) => value - Math.floor(value);

function smoothstep(from: number, to: number, value: number) {
  const part = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return part * part * (3 - 2 * part);
}

// Four rows of two bricks, every other row shifted by half a brick, with grooves for the mortar.
function bricks(u: number, v: number) {
  const row = Math.floor(wrap(v) * 4);
  const across = wrap(u * 2 + (row % 2) * 0.5);
  const up = wrap(v * 4);
  return smoothstep(0.008, 0.04, Math.min(Math.min(across, 1 - across) / 2, Math.min(up, 1 - up) / 4));
}

function dimples(u: number, v: number) {
  const row = Math.floor(wrap(v) * 4);
  const x = wrap(u * 4 + (row % 2) * 0.5) - 0.5;
  const y = wrap(v * 4) - 0.5;
  const out = Math.hypot(x, y) / 0.4;
  return out < 1 ? out * out : 1;
}

// Bands cross, and each one is high and low by turns, so it goes over and under.
function weave(u: number, v: number) {
  const x = wrap(u) * 4;
  const y = wrap(v) * 4;
  const round = (at: number) => Math.max(0, 1 - ((wrap(at) - 0.5) / 0.46) ** 2);
  const flat = round(y) * (0.6 + 0.4 * Math.sin(Math.PI * (x + Math.floor(y))));
  const upright = round(x) * (0.6 - 0.4 * Math.sin(Math.PI * (y + Math.floor(x))));
  return Math.max(flat, upright);
}

// The depth is how tall the relief is, measured against the width of one tile.
export const RELIEFS: Record<Relief, { height: Height; depth: number }> = {
  Bricks: { height: bricks, depth: 0.03 },
  Dimples: { height: dimples, depth: 0.05 },
  Weave: { height: weave, depth: 0.045 },
};

function unit(x: number, y: number, z: number): Vector {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}

export function normalAt(height: Height, depth: number, u: number, v: number, step = 1 / MAP_SIZE): Vector {
  const du = (height(u + step, v) - height(u - step, v)) / (2 * step);
  const dv = (height(u, v + step) - height(u, v - step)) / (2 * step);
  return unit(-du * depth, -dv * depth, 1);
}

export const encodeNormal = (normal: Vector) => normal.map((part) => Math.round((part * 0.5 + 0.5) * 255));

// Row 0 is at v = 0, the way a data texture is read, so green points up.
export function bakeNormalMap(height: Height, depth: number, size = MAP_SIZE) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const normal = normalAt(height, depth, (x + 0.5) / size, (y + 0.5) / size, 1 / size);
      data.set([...encodeNormal(normal), 255], (y * size + x) * 4);
    }
  }
  return data;
}

// As three.js applies normalScale: the lean grows with the strength, then the length is 1 again.
export const scaleNormal = ([x, y, z]: Vector, strength: number) => unit(x * strength, y * strength, z);

// Toward the light, as you look at the picture. 0 degrees is from the right, 90 from above.
export function lightVector(degrees: number): Vector {
  const turn = (degrees * Math.PI) / 180;
  return unit(Math.cos(turn) * 0.83, Math.sin(turn) * 0.83, 0.56);
}

export const brightness = (normal: Vector, light: Vector) =>
  Math.max(0, normal[0] * light[0] + normal[1] * light[1] + normal[2] * light[2]);
