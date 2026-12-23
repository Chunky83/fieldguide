import { describe, expect, it } from "vitest";
import { describeEasing, easeAt, type Curve } from "@/lib/easing";

const EASE_OUT: Curve = [0, 0, 0.58, 1];

describe("easing", () => {
  it("starts at 0, ends at 1 and gives the CSS value in between", () => {
    expect(easeAt(EASE_OUT, 0)).toBeCloseTo(0, 4);
    expect(easeAt(EASE_OUT, 1)).toBeCloseTo(1, 4);
    expect(easeAt([0, 0, 1, 1], 0.37)).toBeCloseTo(0.37, 4);
    expect(easeAt([0.42, 0, 0.58, 1], 0.5)).toBeCloseTo(0.5, 4);
    expect(easeAt([0.25, 0.1, 0.25, 1], 0.5)).toBeCloseTo(0.8024, 3);
  });

  it.each<[string, Curve]>([
    ["a linear", [0, 0, 1, 1]],
    ["an ease-out", EASE_OUT],
    ["an ease-in", [0.42, 0, 1, 1]],
    ["an ease-in-out", [0.42, 0, 0.58, 1]],
    ["an overshooting", [0.34, 1.56, 0.64, 1]],
    ["an anticipating", [0.36, -0.4, 0.66, 1]],
    ["an anticipating and overshooting", [0.68, -0.5, 0.32, 1.5]],
    ["a slow-middle", [0, 1, 1, 0]],
  ])("names %s curve", (name, curve) => {
    expect(describeEasing(curve).name).toBe(name);
  });
});
