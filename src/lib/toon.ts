// The same steps as `getSteppedLight` in the toon shader.
export function steppedLight(value: number, layers: number): number {
  if (layers <= 2) return value >= 0.5 ? 1 : 0;
  const step = 1 / (layers - 1);
  for (let i = 0; i <= 1; i += step) {
    if (value <= i + step) return i;
  }
  return 1;
}

// One fewer than the layers from 3 up, because the ported shader never reaches full light there.
export function shadeCount(layers: number): number {
  return layers <= 2 ? 2 : layers - 1;
}
