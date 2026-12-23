export const fresnel = {
  vertexShader: /* glsl */ `
varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vWorldPos = vec3(modelMatrix * vec4(position, 1.0));
  vNormal = mat3(transpose(inverse(modelMatrix))) * normal;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}
`,

  fragmentShader: /* glsl */ `
uniform vec3 uViewPosition;
uniform float uPower;
uniform vec3 uBaseColor;
uniform vec3 uRimColor;

varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vec3 normal = normalize(vNormal);
  vec3 viewDir = normalize(uViewPosition - vWorldPos);
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), uPower);
  vec3 lightDir = normalize(vec3(0.4, 0.8, 0.5));
  float diff = max(dot(normal, lightDir), 0.0);
  vec3 color = uBaseColor * (0.18 + 0.7 * diff) + uRimColor * fresnel;
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`,
};
