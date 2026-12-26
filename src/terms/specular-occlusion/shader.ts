export const occludedMetal = {
  vertexShader: /* glsl */ `
attribute float ao;
uniform float uAcross;
uniform float uScale;

varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vAo;

void main() {
  vWorldPos = vec3(modelMatrix * vec4(position, 1.0));
  vNormal = mat3(transpose(inverse(modelMatrix))) * normal;
  vAo = ao;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPos, 1.0);

  // Sized and moved on the screen, not in the scene, so every copy is seen from the same angle.
  gl_Position.xy *= uScale;
  gl_Position.x += uAcross * gl_Position.w;
}
`,

  fragmentShader: /* glsl */ `
uniform vec3 uViewPosition;
uniform samplerCube uSky;
uniform vec3 uSunDirection;
uniform vec3 uSunColor;
uniform vec3 uF0;
uniform float uRoughness;
uniform float uStrength;
uniform bool uSpecular; // false multiplies by the ambient occlusion
uniform bool uShowMultiplier;

varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vAo;

const float PI = 3.14159265;

// Lagarde and de Rousiers, "Moving Frostbite to Physically Based Rendering", 2014.
// It takes alpha, which is the roughness squared.
float specularOcclusion(float NdotV, float ao, float alpha) {
  return clamp(pow(NdotV + ao, exp2(-16.0 * alpha - 1.0)) - 1.0 + ao, 0.0, 1.0);
}

// The highlight of one direct light: GGX spread, Smith masking and Schlick's Fresnel.
vec3 highlight(vec3 N, vec3 V, vec3 L, float alpha) {
  vec3 H = normalize(V + L);
  float NdotL = max(dot(N, L), 0.0);
  float NdotV = max(dot(N, V), 0.0001);
  float NdotH = max(dot(N, H), 0.0);
  float a2 = alpha * alpha;
  float width = NdotH * NdotH * (a2 - 1.0) + 1.0;
  float spread = a2 / (PI * width * width);
  float seen = NdotL * sqrt(NdotV * NdotV * (1.0 - a2) + a2) + NdotV * sqrt(NdotL * NdotL * (1.0 - a2) + a2);
  vec3 fresnel = uF0 + (1.0 - uF0) * pow(1.0 - max(dot(V, H), 0.0), 5.0);
  return spread * (0.5 / seen) * fresnel * NdotL;
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uViewPosition - vWorldPos);
  float NdotV = max(dot(N, V), 0.0);
  float alpha = uRoughness * uRoughness;
  float ao = mix(1.0, vAo, uStrength);
  float kept = uSpecular ? specularOcclusion(NdotV, ao, alpha) : ao;

  if (uShowMultiplier) {
    gl_FragColor = vec4(vec3(kept), 1.0);
    return;
  }

  // Indirect specular. A rougher metal reads a smaller copy of the sky, as a stand-in for blur.
  vec3 sky = textureLod(uSky, reflect(-V, N), uRoughness * 7.0).rgb;
  vec3 fresnel = uF0 + (max(vec3(1.0 - uRoughness), uF0) - uF0) * pow(1.0 - NdotV, 5.0);
  vec3 indirect = sky * fresnel * kept;

  // Direct specular, the sun. Neither kind of occlusion touches it.
  vec3 direct = highlight(N, V, uSunDirection, max(alpha, 0.002)) * uSunColor;

  gl_FragColor = vec4(indirect + direct, 1.0);
  #include <colorspace_fragment>
}
`,
};
