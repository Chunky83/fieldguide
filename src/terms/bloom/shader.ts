// All three draw one triangle that covers the screen.
const vertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const brightPass = {
  vertexShader,
  fragmentShader: /* glsl */ `
uniform sampler2D uScene;
uniform float uThreshold;
uniform float uKnee;

varying vec2 vUv;

void main() {
  vec3 color = texture2D(uScene, vUv).rgb;
  // In scene light, where 1 is white. Lamps go far beyond it.
  float l = max(color.r, max(color.g, color.b));
  float w = smoothstep(uThreshold, uThreshold + uKnee, l);
  gl_FragColor = vec4(color * w, 1.0);
}
`,
};

export const blur = {
  vertexShader,
  fragmentShader: /* glsl */ `
uniform sampler2D uImage;
// One texel times the gap between taps: across on one pass, down on the next.
uniform vec2 uStep;
uniform float uWeights[9];

varying vec2 vUv;

void main() {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 9; i++) {
    sum += texture2D(uImage, vUv + uStep * float(i - 4)).rgb * uWeights[i];
  }
  gl_FragColor = vec4(sum, 1.0);
}
`,
};

export const add = {
  vertexShader,
  fragmentShader: /* glsl */ `
uniform sampler2D uScene;
uniform sampler2D uGlow;
// 1 for the finished picture, 0 to look at the glow by itself.
uniform float uSceneAmount;
uniform float uStrength;

varying vec2 vUv;

void main() {
  vec3 scene = texture2D(uScene, vUv).rgb * uSceneAmount;
  vec3 glow = texture2D(uGlow, vUv).rgb * uStrength;
  gl_FragColor = vec4(scene + glow, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,
};
