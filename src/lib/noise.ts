// The same noise as `noise.glsl.ts`, so a page can draw a cut through the shader's hills.
const SEED = 143968;

function scramble(n: number) {
  n = (Math.imul(n, 747796405) + 2891336453) | 0;
  n = Math.imul((n >>> ((n >>> 28) + 4)) ^ n, 277803737);
  return ((n >>> 22) ^ n) >>> 0;
}

// Looks random, from 0 to 1, but is always the same for the same place.
export function hash(column: number, row: number) {
  return scramble(column + scramble(row + SEED)) / 4294967295;
}

function noise(x: number, y: number) {
  const [column, row] = [Math.floor(x), Math.floor(y)];
  const smooth = (f: number) => f * f * (3 - 2 * f);
  const mix = (a: number, b: number, part: number) => a + (b - a) * part;
  const across = smooth(x - column);
  return mix(
    mix(hash(column, row), hash(column + 1, row), across),
    mix(hash(column, row + 1), hash(column + 1, row + 1), across),
    smooth(y - row),
  );
}

export function octaveAt(x: number, y: number, octave: number): number {
  const frequency = 2 ** octave;
  const shift = 17.3 * (frequency - 1);
  return noise(x * frequency + shift, y * frequency + shift) * 0.5 ** (octave + 1);
}

export function fbmAt(x: number, y: number, octaves: number): number {
  let sum = 0;
  for (let i = 0; i < octaves; i++) sum += octaveAt(x, y, i);
  return sum;
}
