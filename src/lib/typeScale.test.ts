import { describe, expect, it } from "vitest";
import { sandboxes } from "@/data/sandboxes";
import { judge, RATIOS, rem, scale, toCss, typeScale } from "@/lib/typeScale";

const judged = (...args: Parameters<typeof typeScale>) => judge(typeScale(...args));
const ids = (...args: Parameters<typeof typeScale>) => judged(...args).flagged.map((step) => step.id);

describe("type scale", () => {
  it("grows from the base by the ratio, with one step below", () => {
    expect(scale(16, 1.25, 4)).toEqual([39.06, 31.25, 25, 20, 16, 12.8]);
    expect(scale(16, 1.25, 4, true)).toEqual([39, 31, 25, 20, 16, 13]);
  });

  it("always rises from the small step to the top", () => {
    for (const ratio of RATIOS) {
      for (let base = 14; base <= 20; base++) {
        for (const round of [false, true]) {
          const sizes = scale(base, Number(ratio), 5, round);
          sizes.slice(1).forEach((size, i) => expect(size).toBeLessThan(sizes[i]));
        }
      }
    }
  });

  it("gives rem values that are the px values over 16", () => {
    expect([39, 31, 25, 20, 16, 13].map(rem)).toEqual([2.4375, 1.9375, 1.5625, 1.25, 1, 0.8125]);
  });

  it("names a role for every step", () => {
    const names = (steps: number) => typeScale(16, 1.25, steps, true).map((step) => step.role);
    expect(names(2)).toEqual(["H1", "H2", "Body", "Small"]);
    expect(names(3)).toEqual(["H1", "H2", "H3", "Body", "Small"]);
    expect(names(4)).toEqual(["Display", "H1", "H2", "H3", "Body", "Small"]);
    expect(names(5)).toEqual(["Display", "H1", "H2", "H3", "H4", "Body", "Small"]);
  });

  it("calls the smallest ratio too close at every base, rounded or not", () => {
    for (let base = 14; base <= 20; base++) {
      for (const round of [false, true]) expect(judged(base, 1.125, 4, round).kind).toBe("close");
    }
  });

  it("names the heading next to body first, with the gap that is shown", () => {
    expect(judged(16, 1.125, 4, true)).toMatchObject({
      upper: { role: "H3", px: 18 },
      lower: { role: "Body", px: 16 },
      gap: 2,
    });
    expect(judged(16, 1.125, 4, false)).toMatchObject({ lower: { role: "Body" }, gap: 2 });
    expect(judged(20, 1.125, 4, false)).toMatchObject({ upper: { role: "Body" }, lower: { px: 17.78 }, gap: 2.22 });
    expect(ids(16, 1.125, 4, true)).toEqual(["h2", "h3", "body", "small"]);
  });

  it("lets a gap of 3 px pass, and one of 2.8 px without rounding", () => {
    expect(judged(16, 1.2, 4, true)).toEqual({ kind: "clear", flagged: [] });
    expect(judged(15, 1.2, 2, false)).toEqual({ kind: "clear", flagged: [] });
  });

  it("finds every step over 72 px, and names the top one", () => {
    expect(judged(17, 1.618, 3, true).kind).not.toBe("large");
    expect(judged(19, 1.4, 4, true)).toMatchObject({ kind: "large", step: { px: 73 } });
    expect(judged(20, 1.618, 5, true)).toMatchObject({ kind: "large", step: { role: "Display", px: 222 } });
    expect(ids(20, 1.618, 5, true)).toEqual(["display", "h1", "h2"]);
  });

  it("finds a small step under 12 px, once the top fits", () => {
    expect(judged(16, 1.618, 3, true)).toMatchObject({ kind: "small", step: { role: "Small", px: 10 } });
    expect(judged(16, 1.333, 3, true).kind).toBe("clear");
    expect(judged(14, 1.2, 3, false)).toMatchObject({ kind: "small", step: { px: 11.67 } });
    expect(judged(16, 1.5, 4, true).kind).toBe("large");
  });

  it("gives each preset the same verdict, whatever was set before it", () => {
    const before = { base: 20, ratio: "1.5", steps: 5, round: false } as const;
    const verdicts = Object.entries(sandboxes["type-scale"].presets ?? {}).map(([name, preset]) => {
      const { base, ratio, steps, round } = { ...before, ...preset };
      return [name, judged(base, Number(ratio), steps, round).kind];
    });
    expect(Object.fromEntries(verdicts)).toEqual({
      "App UI": "clear",
      Editorial: "clear",
      Poster: "small",
      "Too flat": "close",
    });
  });

  it("writes the scale as CSS custom properties", () => {
    expect(toCss(typeScale(16, 1.25, 2, true))).toBe(
      [
        ":root {",
        "  --text-h1: 1.5625rem; /* 25px */",
        "  --text-h2: 1.25rem; /* 20px */",
        "  --text-body: 1rem; /* 16px */",
        "  --text-small: 0.8125rem; /* 13px */",
        "}",
      ].join("\n"),
    );
  });
});
