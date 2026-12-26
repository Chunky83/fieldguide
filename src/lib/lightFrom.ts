// 0 degrees is from the right.
export function lightFrom(degrees: number) {
  const names = ["the right", "the top right", "above", "the top left", "the left", "the bottom left", "below", "the bottom right"];
  return names[Math.round(degrees / 45) % 8];
}
