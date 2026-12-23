import { describe, expect, it } from "vitest";
import { springAt, springFeel, type Spring } from "@/lib/spring";

// Steps the same spring through its equation of motion, as a second opinion.
function simulate({ stiffness, damping, mass }: Spring, seconds: number) {
  const steps = 200_000;
  const dt = seconds / steps;
  let x = 0;
  let v = 0;
  for (let i = 0; i < steps; i++) {
    v += ((-stiffness * (x - 1) - damping * v) / mass) * dt;
    x += v * dt;
  }
  return x;
}

describe("spring", () => {
  it.each([
    ["bouncy", { stiffness: 180, damping: 6, mass: 1 }],
    ["critical", { stiffness: 100, damping: 20, mass: 1 }],
    ["stiff and slow", { stiffness: 20, damping: 60, mass: 0.5 }],
  ])("matches a simulation: %s", (_, spring) => {
    expect(springAt(spring, 0)).toBe(0);
    for (const seconds of [0.1, 0.4, 1.3]) {
      expect(springAt(spring, seconds)).toBeCloseTo(simulate(spring, seconds), 3);
    }
  });

  it("overshoots only when the damping is low", () => {
    expect(springFeel({ stiffness: 180, damping: 14, mass: 1 }).overshoot).toBe(15);
    expect(springFeel({ stiffness: 100, damping: 20, mass: 1 }).overshoot).toBe(0);
    expect(springFeel({ stiffness: 220, damping: 40, mass: 1 }).overshoot).toBe(0);
  });

  it("stays within 1% of the target after it settles, and not before", () => {
    const spring = { stiffness: 180, damping: 14, mass: 1 };
    const { settle } = springFeel(spring);
    expect(Math.abs(springAt(spring, settle - 0.01) - 1)).toBeGreaterThan(0.01);
    for (let t = settle; t < settle + 3; t += 0.01) {
      expect(Math.abs(springAt(spring, t) - 1)).toBeLessThanOrEqual(0.0101);
    }
  });
});
