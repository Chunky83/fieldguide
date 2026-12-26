export const ambientOcclusion = {
  vertexShader: /* glsl */ `
// Both baked on the CPU: the share of this vertex's rays that get away, and of the sun it sees.
attribute float occlusion;
attribute float sunlight;

varying float vOcclusion;
varying float vSunlight;
varying vec3 vNormal;

void main() {
  vOcclusion = occlusion;
  vSunlight = sunlight;
  vNormal = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}
`,

  fragmentShader: /* glsl */ `
uniform vec3 uAlbedo;
uniform float uStrength;
uniform float uSun;
uniform vec3 uToSun;
uniform float uAlone;

varying float vOcclusion;
varying float vSunlight;
varying vec3 vNormal;

void main() {
  float occlusion = mix(1.0, vOcclusion, uStrength);
  if (uAlone > 0.5) {
    // The raw value, as an occlusion map stores it, so without the color conversion below.
    gl_FragColor = vec4(vec3(occlusion), 1.0);
    return;
  }
  vec3 normal = normalize(vNormal);
  // Even light from the sky, a little stronger from straight above.
  float sky = mix(0.56, 0.84, normal.y * 0.5 + 0.5);
  float sun = uSun * max(dot(normal, uToSun), 0.0) * vSunlight;
  // Occlusion darkens the sky light only. The sun has shadows of its own.
  vec3 light = vec3(sky * occlusion) + vec3(1.0, 0.9, 0.72) * sun;
  gl_FragColor = vec4(uAlbedo * light, 1.0);
  #include <colorspace_fragment>
}
`,
};
