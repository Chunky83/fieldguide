// How far above the threshold a pixel has to be before all of it glows, in scene light.
export const KNEE = 0.5;

// The brightest a lit matte surface in the demo's scene gets, in scene light.
export const MATTE_PEAK = 0.6;

// At this threshold the knee lets half of that light through, enough for a glow anyone can see.
export const MATTE_GLOWS = 0.35;

export type MatteGlow = "none" | "faint" | "full";

export function matteGlow(threshold: number): MatteGlow {
  if (threshold >= MATTE_PEAK) return "none";
  return threshold > MATTE_GLOWS ? "faint" : "full";
}

export const TAPS = 9;

export function gaussianWeights(taps = TAPS, sigma = 2): number[] {
  const middle = (taps - 1) / 2;
  const bell = Array.from({ length: taps }, (_, i) => Math.exp(-((i - middle) ** 2) / (2 * sigma ** 2)));
  const total = bell.reduce((sum, weight) => sum + weight, 0);
  return bell.map((weight) => weight / total);
}

// The share of a pixel that goes into the glow. It eases in, so nothing flickers at the threshold.
export function kneeWeight(brightness: number, threshold: number, knee = KNEE): number {
  const part = Math.min(1, Math.max(0, (brightness - threshold) / knee));
  return part * part * (3 - 2 * part);
}

// The gap between taps for each round of blur, in texels. Dense screens need wider gaps to look alike.
export function blurSteps(spread: number, pixelRatio = 1): number[] {
  const rounds = Array.from({ length: spread }, (_, i) => (i + 1) * pixelRatio);
  return pixelRatio > 1 ? [1, ...rounds] : rounds;
}
