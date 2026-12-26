import { describe, expect, it } from "vitest";
import { fbmAt, octaveAt } from "@/lib/noise";

describe("terrain noise", () => {
  it.each([1, 3, 6])("stays between zero and the sum of %i octaves, which the colors are scaled to", (octaves) => {
    for (let i = 0; i < 2000; i++) {
      const height = fbmAt((i - 1000) * 0.173, (i - 1000) * 0.311, octaves);
      expect(height).toBeGreaterThanOrEqual(0);
      expect(height).toBeLessThanOrEqual(1 - 0.5 ** octaves);
    }
  });

  it("has ordinary ground at the origin, not a pit", () => {
    expect(fbmAt(0, 0, 6)).toBeGreaterThan(0.3);
  });

  it("halves the height of each octave", () => {
    for (let octave = 0; octave < 6; octave++) {
      const tallest = Math.max(...Array.from({ length: 4000 }, (_, i) => octaveAt(i * 0.21, i * 0.13, octave)));
      expect(tallest).toBeLessThanOrEqual(0.5 ** (octave + 1));
      expect(tallest).toBeGreaterThan(0.5 ** (octave + 1) * 0.8);
    }
  });
});
