export const unlit = {
  vertexShader: /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}
`,

  fragmentShader: /* glsl */ `
uniform vec3 uBaseColor;
uniform sampler2D uTexture;
uniform bool uHasTexture;

varying vec2 vUv;

void main() {
  vec3 baseColor = uHasTexture ? texture2D(uTexture, vUv).rgb : uBaseColor;
  gl_FragColor = vec4(baseColor, 1.0);
}
`,
};
