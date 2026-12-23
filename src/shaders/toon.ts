export const toon = {
  vertexShader: /* glsl */ `
varying vec3 vNormal;
varying vec3 vWorldPos;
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
uniform float uNumLayers;
uniform float uRimThreshold;
uniform vec3 uLightPosition;
uniform vec3 uBaseColor;
uniform sampler2D uTexture;
uniform bool uHasTexture;
uniform float uShininess;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;

// N shades have N - 1 steps between them, so dividing by that makes the brightest one full light.
float getSteppedLight(float value, float layers) {
  float brightest = layers - 1.0;
  return min(floor(value * layers), brightest) / brightest;
}

void main() {
  vec3 baseColor = uHasTexture ? texture2D(uTexture, vUv).rgb : uBaseColor;
  vec3 normal = normalize(vNormal);
  vec3 lightDir = normalize(uLightPosition - vWorldPos);
  vec3 viewDir = normalize(uViewPosition - vWorldPos);

  float facing = max(0.0, dot(lightDir, normal));
  float dp = getSteppedLight(facing, uNumLayers);

  // Without the check, the side that faces away from the light would shine too.
  vec3 reflectDir = reflect(-lightDir, normal);
  float spec = facing > 0.0 ? max(0.0, dot(viewDir, reflectDir)) : 0.0;
  spec = pow(spec, uShininess);
  spec = step(0.5, spec);

  float rim = 1.0 - max(0.0, dot(viewDir, normal));
  rim = step(uRimThreshold, rim);

  // Together with the 0.3 of ambient light this makes 1, or bright colors would clip and lose a shade.
  vec3 lightAmbient = vec3(1.0);
  vec3 lightDiffuse = vec3(0.7);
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
`,
};
