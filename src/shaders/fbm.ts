import { VALUE_NOISE } from "@/shaders/noise.glsl.ts";

export const fbmVertex = /* glsl */ `
uniform float uScale;
uniform float uHeightScale;
uniform float uOctaves;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vHeight;

${VALUE_NOISE}

void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  float elevation = fbm(worldPos.xz * uScale, uOctaves) * uHeightScale;
  worldPos.y += elevation;

  float epsilon = 0.01;
  float heightDx = fbm((worldPos.xz + vec2(epsilon, 0.0)) * uScale, uOctaves) * uHeightScale
    - fbm((worldPos.xz - vec2(epsilon, 0.0)) * uScale, uOctaves) * uHeightScale;
  float heightDz = fbm((worldPos.xz + vec2(0.0, epsilon)) * uScale, uOctaves) * uHeightScale
    - fbm((worldPos.xz - vec2(0.0, epsilon)) * uScale, uOctaves) * uHeightScale;

  vec3 modifiedNormal = normalize(vec3(-heightDx / (2.0 * epsilon), 1.0, -heightDz / (2.0 * epsilon)));
  vWorldPos = worldPos.xyz;
  vNormal = normalize(mat3(modelMatrix) * modifiedNormal);
  vHeight = elevation;
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const fbmFragment = /* glsl */ `
uniform float uHeightScale;
uniform float uBiome;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vHeight;

void main() {
  float normalizedHeight = (vHeight + uHeightScale) / (uHeightScale * 2.0);

  vec3 deepWater = vec3(0.0, 0.1, 0.3);
  vec3 shallowWater = vec3(0.0, 0.2, 0.5);
  vec3 sand = vec3(0.76, 0.7, 0.5);
  vec3 grass = vec3(0.2, 0.6, 0.2);
  vec3 rock = vec3(0.5, 0.5, 0.5);
  vec3 snow = vec3(0.9, 0.9, 0.9);

  vec3 color;
  if (normalizedHeight < 0.2) {
    color = mix(deepWater, shallowWater, normalizedHeight * 5.0);
  } else if (normalizedHeight < 0.3) {
    color = mix(shallowWater, sand, (normalizedHeight - 0.2) * 10.0);
  } else if (normalizedHeight < 0.6) {
    color = mix(sand, grass, (normalizedHeight - 0.3) * 3.33);
  } else if (normalizedHeight < 0.8) {
    color = mix(grass, rock, (normalizedHeight - 0.6) * 5.0);
  } else {
    color = mix(rock, snow, (normalizedHeight - 0.8) * 5.0);
  }

  if (uBiome < 0.5) {
    color = vec3(normalizedHeight);
  }

  vec3 lightDir = normalize(vec3(1.0, 1.0, 0.0));
  float diff = max(dot(normalize(vNormal), lightDir), 0.0);
  vec3 ambient = color * 0.3;
  vec3 diffuse = color * diff * 0.7;
  gl_FragColor = vec4(ambient + diffuse, 1.0);
}
`;
