// The same steps as `getSteppedLight` in the toon shader.
export function steppedLight(value: number, layers: number): number {
  const brightest = layers - 1;
  return Math.min(Math.floor(value * layers), brightest) / brightest;
}
