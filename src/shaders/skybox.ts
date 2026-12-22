export const skyboxVertex = /* glsl */ `
varying vec3 vTexCoords;

void main() {
  vTexCoords = position;
  vec4 pos = projectionMatrix * viewMatrix * vec4(position, 1.0);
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
