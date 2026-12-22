export const toonVertex = /* glsl */ `
varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;

void main() {
  vWorldPos = vec3(modelMatrix * vec4(position, 1.0));
  vNormal = mat3(modelMatrix) * normal;
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}
`;

export const toonFragment = /* glsl */ `
uniform vec3 uViewPosition;
uniform float uNumLayers;
uniform float uRimThreshold;
uniform vec3 uLightPosition;
uniform vec3 uBaseColor;
uniform float uShininess;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;

float getSteppedLight(float value, float layers) {
  if (layers <= 2.0) {
    return step(0.5, value);
  }
  float steps = layers - 1.0;
  float stepSize = 1.0 / steps;
  for (float i = 0.0; i <= 1.0; i += stepSize) {
    if (value <= i + stepSize) {
      return i;
    }
  }
  return 1.0;
}

void main() {
  vec3 baseColor = uBaseColor;
  vec3 normal = normalize(vNormal);
  vec3 lightDir = normalize(uLightPosition - vWorldPos);
  vec3 viewDir = normalize(uViewPosition - vWorldPos);

  float dp = max(0.0, dot(lightDir, normal));
  dp = getSteppedLight(dp, uNumLayers);

  vec3 reflectDir = reflect(-lightDir, normal);
  float spec = max(0.0, dot(viewDir, reflectDir));
  spec = pow(spec, uShininess);
  spec = step(0.5, spec);

  float rim = 1.0 - max(0.0, dot(viewDir, normal));
  rim = step(uRimThreshold, rim);

  vec3 lightAmbient = vec3(1.0);
  vec3 lightDiffuse = vec3(1.0);
  vec3 lightSpecular = vec3(1.0);
  vec3 lightColor = vec3(1.0);
  vec3 materialSpecular = vec3(0.6);

  vec3 ambient = lightAmbient * baseColor * 0.3;
  vec3 diffuse = lightDiffuse * dp * baseColor;
  vec3 specular = lightSpecular * spec * materialSpecular * 0.5;
  vec3 rimLight = rim * lightColor * 0.2 * baseColor;

  vec3 result = ambient + diffuse + specular + rimLight;
  result = pow(result, vec3(1.0 / 2.2));
  gl_FragColor = vec4(result, 1.0);
}
`;
