export const VALUE_NOISE = /* glsl */ `
// Which land you get. Any other number makes another one.
#ifndef SEED
#define SEED 143968u
#endif

// PCG hash. Whole numbers come out the same on every graphics card, fract(sin(n) * 43758.5) does not.
uint scramble(uint n) {
  n = n * 747796405u + 2891336453u;
  n = ((n >> ((n >> 28u) + 4u)) ^ n) * 277803737u;
  return (n >> 22u) ^ n;
}

float hash(vec2 cell) {
  uvec2 at = uvec2(ivec2(cell));
  return float(scramble(at.x + scramble(at.y + SEED))) / 4294967295.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p, float octaves) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 6; i++) {
    if (float(i) >= octaves) break;
    value += amplitude * noise(p);
    // Without the shift every octave has a corner at the origin, and the land shows it.
    p = p * 2.0 + 17.3;
    amplitude *= 0.5;
  }
  return value;
}
`;
