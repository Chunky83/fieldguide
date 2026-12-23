// The same noise as `noise.glsl.ts`, so a page can draw a cut through the shader's hills.
function hash(column: number, row: number) {
  const value = Math.sin(column * 127.1 + row * 311.7) * 43758.5453;
  return value - Math.floor(value);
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
  return noise(x * 2 ** octave, y * 2 ** octave) * 0.5 ** (octave + 1);
}

export function fbmAt(x: number, y: number, octaves: number): number {
  let sum = 0;
  for (let i = 0; i < octaves; i++) sum += octaveAt(x, y, i);
  return sum;
}
