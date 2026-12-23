export const phong = {
  vertexShader: /* glsl */ `
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec2 vUv;

void main() {
  vWorldPos = vec3(modelMatrix * vec4(position, 1.0));
  vNormal = mat3(transpose(inverse(modelMatrix))) * normal;
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}
`,

  fragmentShader: /* glsl */ `
uniform vec3 uViewPosition;
uniform vec3 uLightPosition;
uniform vec3 uBaseColor;
uniform sampler2D uTexture;
uniform bool uHasTexture;
uniform float uShininess;
uniform float uConstant;
uniform float uLinear;
uniform float uQuadratic;
uniform vec3 uLightAmbient;
uniform vec3 uLightDiffuse;
uniform vec3 uLightSpecular;
uniform float uSpecularStrength;

varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec2 vUv;

void main() {
  vec3 baseColor = uHasTexture ? texture2D(uTexture, vUv).rgb : uBaseColor;
  vec3 normal = normalize(vNormal);
  vec3 lightDir = normalize(uLightPosition - vWorldPos);
  vec3 viewDir = normalize(uViewPosition - vWorldPos);
  vec3 reflectDir = reflect(-lightDir, normal);

  vec3 ambient = uLightAmbient * baseColor;
  float diff = max(dot(normal, lightDir), 0.0);
  vec3 diffuse = uLightDiffuse * (diff * baseColor);
  // Scaled by the light that arrives, or the side that faces away from the lamp would shine too.
  float spec = diff * pow(max(dot(viewDir, reflectDir), 0.0), uShininess);
  vec3 specular = uLightSpecular * (spec * uSpecularStrength);

  float dist = length(uLightPosition - vWorldPos);
  float attenuation = 1.0 / (uConstant + uLinear * dist + uQuadratic * dist * dist);
  vec3 result = (ambient + diffuse + specular) * attenuation;
  gl_FragColor = vec4(result, 1.0);
}
`,
};
