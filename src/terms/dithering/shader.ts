export const dither = {
  vertexShader: /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,

  fragmentShader: /* glsl */ `
uniform float uLevels;
uniform float uMode;
uniform float uScene;
uniform float uPixel;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform vec3 uInk;

float brightness(vec2 uv) {
  vec2 stretch = vec2(uResolution.x / uResolution.y, 1.0) * 2.5;
  vec2 p = (uv - 0.5) * stretch;
  vec2 light = (uPointer - 0.5) * stretch;
  float reach = distance(p, light);
  if (uScene > 0.5) {
    return clamp(1.0 - reach * 0.42, 0.0, 1.0);
  }
  float r2 = dot(p, p);
  if (r2 > 1.0) {
    return clamp(0.36 - reach * 0.13, 0.0, 1.0);
  }
  vec3 normal = vec3(p, sqrt(1.0 - r2));
  vec3 toLight = normalize(vec3(light, 1.4) - normal * 0.4);
  float diffuse = max(dot(normal, toLight), 0.0);
  float shine = pow(max(reflect(-toLight, normal).z, 0.0), 18.0);
  return clamp(0.03 + 0.78 * diffuse + 0.4 * shine, 0.0, 1.0);
}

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
  vec2 cell = floor(gl_FragCoord.xy / uPixel);
  float v = brightness((cell + 0.5) * uPixel / uResolution);
  float t = 0.5;
  if (uMode > 1.5) {
    t = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
  } else if (uMode > 0.5) {
    t = bayer4(cell);
  }
  float q = clamp(floor(v * (uLevels - 1.0) + t) / (uLevels - 1.0), 0.0, 1.0);
  gl_FragColor = vec4(uInk * q, 1.0);
}
`,
};
