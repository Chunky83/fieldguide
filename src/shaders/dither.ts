export const ditherVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const ditherFragment = /* glsl */ `
uniform float uLevels;
uniform float uMode;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uPixel;
varying vec2 vUv;

float bayer4(vec2 p) {
  int x = int(mod(p.x, 4.0));
  int y = int(mod(p.y, 4.0));
  int index = x + y * 4;
  float value = 0.0;
  if (index == 0) value = 0.0;
  else if (index == 1) value = 8.0;
  else if (index == 2) value = 2.0;
  else if (index == 3) value = 10.0;
  else if (index == 4) value = 12.0;
  else if (index == 5) value = 4.0;
  else if (index == 6) value = 14.0;
  else if (index == 7) value = 6.0;
  else if (index == 8) value = 3.0;
  else if (index == 9) value = 11.0;
  else if (index == 10) value = 1.0;
  else if (index == 11) value = 9.0;
  else if (index == 12) value = 15.0;
  else if (index == 13) value = 7.0;
  else if (index == 14) value = 13.0;
  else value = 5.0;
  return (value + 0.5) / 16.0;
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy / max(uPixel, 1.0));
  float v = vUv.x;
  float t = 0.5;
  if (uMode > 1.5) {
    t = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
  } else if (uMode > 0.5) {
    t = bayer4(cell);
  }
  float q = clamp(floor(v * (uLevels - 1.0) + t) / (uLevels - 1.0), 0.0, 1.0);
  vec3 color = vec3(q * 0.55, q * 0.9, q);
  float dist = distance(vUv, uPointer);
  if (dist < 0.045) {
    color = mix(color, vec3(1.0), 0.35);
  }
  gl_FragColor = vec4(color, 1.0);
}
`;
