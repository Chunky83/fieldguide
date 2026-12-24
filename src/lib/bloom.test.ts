import { describe, expect, it } from "vitest";
import { sandboxes } from "@/data/sandboxes";
import {
  blurSteps,
  gaussianWeights,
  KNEE,
  kneeWeight,
  MATTE_GLOWS,
  MATTE_PEAK,
  matteGlow,
  TAPS,
} from "@/lib/bloom";
import { initialValues, promptText, renderPrompt } from "@/lib/params";
import { blur } from "@/shaders/bloom";

describe("gaussianWeights", () => {
  const weights = gaussianWeights();

  it("has one weight for each tap, and they add up to 1", () => {
    expect(weights).toHaveLength(TAPS);
    expect(weights.reduce((sum, weight) => sum + weight, 0)).toBeCloseTo(1, 12);
  });

  it("is the same on both sides", () => {
    weights.forEach((weight, i) => expect(weight).toBeCloseTo(weights[TAPS - 1 - i], 12));
  });

  it("falls off from the middle", () => {
    const half = weights.slice((TAPS - 1) / 2);
    half.slice(1).forEach((weight, i) => expect(weight).toBeLessThan(half[i]));
  });

  it("falls off like a bell, two taps to one sigma", () => {
    expect(weights[5] / weights[4]).toBeCloseTo(Math.exp(-1 / 8), 12);
    expect(weights[6] / weights[4]).toBeCloseTo(Math.exp(-1 / 2), 12);
  });

  it("has as many weights as the shader reads", () => {
    expect(blur.fragmentShader).toContain(`uWeights[${TAPS}]`);
    expect(blur.fragmentShader).toContain(`i < ${TAPS};`);
    expect(blur.fragmentShader).toContain(`float(i - ${(TAPS - 1) / 2})`);
  });
});

describe("kneeWeight", () => {
  it("keeps nothing below the threshold", () => {
    expect(kneeWeight(0, 0.9)).toBe(0);
    expect(kneeWeight(0.9, 0.9)).toBe(0);
  });

  it("keeps everything above the threshold plus the knee", () => {
    expect(kneeWeight(0.9 + KNEE, 0.9)).toBeCloseTo(1, 12);
    expect(kneeWeight(8, 0.9)).toBe(1);
  });

  it("eases in between, on the curve of smoothstep", () => {
    expect(kneeWeight(0.9 + KNEE / 4, 0.9)).toBeCloseTo(0.15625, 12);
    expect(kneeWeight(0.9 + KNEE / 2, 0.9)).toBeCloseTo(0.5, 12);
    expect(kneeWeight(0.9 + (KNEE * 3) / 4, 0.9)).toBeCloseTo(0.84375, 12);
  });
});

describe("matteGlow", () => {
  it("goes from none to faint to full as the threshold drops", () => {
    expect([0.9, MATTE_PEAK, 0.55, 0.4, MATTE_GLOWS, 0].map(matteGlow)).toEqual([
      "none",
      "none",
      "faint",
      "faint",
      "full",
      "full",
    ]);
  });

  it("calls it full once half of the matte light is kept", () => {
    expect(kneeWeight(MATTE_PEAK, MATTE_GLOWS)).toBeCloseTo(0.5, 12);
  });
});

describe("blurSteps", () => {
  it("adds a wider round for each step of spread", () => {
    expect(blurSteps(1)).toEqual([1]);
    expect(blurSteps(4)).toEqual([1, 2, 3, 4]);
  });

  it("spaces the taps wider on a dense screen, after one tight round", () => {
    expect(blurSteps(3, 2)).toEqual([1, 2, 4, 6]);
  });
});

describe("the prompt", () => {
  const { bloom } = sandboxes;
  const at = (changes: { threshold?: number; strength?: number; radius?: number }) =>
    promptText(renderPrompt(bloom, { ...initialValues(bloom.params), ...changes }));

  it("says the same about matte surfaces as the caption does", () => {
    const words = {
      none: "matte surfaces stay crisp.",
      faint: "the brightest matte surfaces just begin to glow too.",
      full: "let lit matte surfaces glow too.",
    };
    for (const threshold of [0.9, MATTE_PEAK, MATTE_PEAK - 0.05, MATTE_GLOWS + 0.05, MATTE_GLOWS, 0]) {
      expect(at({ threshold })).toContain(words[matteGlow(threshold)]);
    }
  });

  it("asks for fog only when the glow is strong and wide enough to show it", () => {
    expect(at(bloom.presets?.Fog ?? {})).toContain("for a hazy, foggy look.");
    expect(at({ threshold: 0, strength: 0.1, radius: 1 })).not.toContain("foggy");
    expect(at({ threshold: 0.55, strength: 3, radius: 8 })).not.toContain("foggy");
  });

  it("says that nothing glows at a strength of 0", () => {
    expect(at({ strength: 0 })).toContain("keep it off for now");
    expect(at({ strength: 0 })).toContain("at 0.0 times strength, so nothing glows yet.");
  });
});
