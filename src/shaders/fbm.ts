import { VALUE_NOISE } from "@/shaders/noise.glsl.ts";

export const fbm = {
  vertexShader: /* glsl */ `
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

  vWorldPos = worldPos.xyz;
  // These slopes are in world space already, so the model matrix must not turn them again.
  vNormal = normalize(vec3(-heightDx / (2.0 * epsilon), 1.0, -heightDz / (2.0 * epsilon)));
  vHeight = elevation;
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`,

  fragmentShader: /* glsl */ `
uniform float uHeightScale;
uniform float uOctaves;
uniform float uBiome;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vHeight;

void main() {
  // The noise runs from 0 to the sum of its octaves, never below zero.
  float highest = uHeightScale * (1.0 - exp2(-uOctaves));
  float normalizedHeight = vHeight / highest;

  vec3 deepWater = vec3(0.0, 0.1, 0.3);
  vec3 shallowWater = vec3(0.0, 0.2, 0.5);
  vec3 sand = vec3(0.76, 0.7, 0.5);
  vec3 grass = vec3(0.2, 0.6, 0.2);
  vec3 rock = vec3(0.5, 0.5, 0.5);
  vec3 snow = vec3(0.9, 0.9, 0.9);

  // Added octaves bunch up around the middle, so spread them out to reach water and snow.
  float level = smoothstep(0.2, 0.8, normalizedHeight);
  vec3 color;
  if (level < 0.2) {
    color = mix(deepWater, shallowWater, level / 0.2);
  } else if (level < 0.3) {
    color = mix(shallowWater, sand, (level - 0.2) / 0.1);
  } else if (level < 0.6) {
    color = mix(sand, grass, (level - 0.3) / 0.3);
  } else if (level < 0.8) {
    color = mix(grass, rock, (level - 0.6) / 0.2);
  } else {
    color = mix(rock, snow, (level - 0.8) / 0.2);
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
`,
};
