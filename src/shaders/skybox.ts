export const skyboxVertex = /* glsl */ `
varying vec3 vTexCoords;

void main() {
  vTexCoords = position;
  // Only the turn of the camera counts. The sky is too far away for its position to matter.
  vec4 pos = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
  gl_Position = pos.xyww;
}
`;

export const skyboxFragment = /* glsl */ `
uniform samplerCube uSkybox;
varying vec3 vTexCoords;

void main() {
  gl_FragColor = textureCube(uSkybox, vTexCoords);
}
`;
