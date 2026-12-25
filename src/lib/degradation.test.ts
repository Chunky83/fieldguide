import { describe, expect, it } from "vitest";
import { brokenParts, judge, PARTS, stateOf, type Faults, type Plan } from "@/lib/degradation";

const PLANS: readonly Plan[] = ["Error page", "Leave a hole", "Step down"];

// Every mix of broken parts, with one plan.
const mixes = (plan: Plan): Faults[] =>
  Array.from({ length: 16 }, (_, bits) => ({
    plan,
    photo: Boolean(bits & 1),
    booking: Boolean(bits & 2),
    map: Boolean(bits & 4),
    reviews: Boolean(bits & 8),
  }));

const states = (faults: Faults) => PARTS.map(({ part }) => stateOf(part, faults));

describe("a page with broken parts", () => {
  it("keeps every job possible when each part has something simpler to fall back on", () => {
    for (const faults of mixes("Step down")) {
      expect(states(faults)).toEqual(PARTS.map(({ part }) => (faults[part] ? "simpler" : "works")));
      expect(judge(faults).ok).toBe(true);
    }
  });

  it("loses only the broken parts when it leaves a hole", () => {
    for (const faults of mixes("Leave a hole")) {
      expect(states(faults)).toEqual(PARTS.map(({ part }) => (faults[part] ? "gone" : "works")));
    }
  });

  it("loses everything over one broken part when it shows an error page", () => {
    for (const faults of mixes("Error page")) {
      const broken = brokenParts(faults).length;
      expect(new Set(states(faults))).toEqual(new Set([broken > 0 ? "gone" : "works"]));
    }
  });

  it("passes only while a guest can still do all four things", () => {
    for (const faults of PLANS.flatMap(mixes)) {
      expect(judge(faults).ok, JSON.stringify(faults)).toBe(!states(faults).includes("gone"));
    }
  });

  it("counts what broke in plain words", () => {
    const down = (plan: Plan, ...parts: (keyof Omit<Faults, "plan">)[]) =>
      judge({ plan, photo: false, booking: false, map: false, reviews: false, ...Object.fromEntries(parts.map((part) => [part, true])) }).text;
    expect(down("Step down", "map")).toMatch(/^One part is down/);
    expect(down("Step down", "map", "booking")).toMatch(/^2 parts are down/);
    expect(down("Leave a hole", "map")).toContain("one thing is out of reach");
    expect(down("Leave a hole", "map", "booking")).toContain("2 things are out of reach");
    expect(down("Error page", "map")).toBe("One part broke, and took the working ones down too. The guest is gone.");
    expect(down("Error page", "map", "photo", "reviews")).toContain("3 of 4 parts broke, and took the working one down too.");
  });
});
