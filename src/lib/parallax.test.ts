import { describe, expect, it } from "vitest";
import { sandboxes } from "@/data/sandboxes";
import {
  describeHeight,
  describeView,
  farSpeed,
  formatSpeed,
  layerDepth,
  layerIds,
  moveView,
  offset,
  speed,
} from "@/lib/parallax";
import { initialValues, promptText, renderPrompt } from "@/lib/params";

const DEPTHS = Array.from({ length: 11 }, (_, i) => i * 10);
const COUNTS = [2, 3, 4, 5];
const stack = (count: number, setting: number) =>
  Array.from({ length: count }, (_, i) => offset(100, layerDepth(i, count), setting));

describe("parallax offsets", () => {
  it("moves every layer the same with no depth", () => {
    for (const count of COUNTS) expect(new Set(stack(count, 0))).toEqual(new Set([100]));
  });

  it("at full depth barely moves the farthest and fully moves the nearest", () => {
    const offsets = stack(4, 100);
    expect(offsets[0]).toBeCloseTo(5);
    expect(offsets.at(-1)).toBeCloseTo(100);
    expect(offset(-40, 1, 100)).toBeCloseTo(-40);
  });

  it("spreads the layers in between evenly", () => {
    const expected = { 30: [70, 80, 90, 100], 60: [40, 60, 80, 100], 100: [5, 36.667, 68.333, 100] };
    for (const [setting, offsets] of Object.entries(expected)) {
      stack(4, Number(setting)).forEach((moved, i) => expect(moved).toBeCloseTo(offsets[i], 2));
    }
    stack(5, 60).forEach((moved, i) => expect(moved).toBeCloseTo([40, 55, 70, 85, 100][i]));
  });

  it("moves every layer further than the one behind it, at any depth above 0", () => {
    for (const count of COUNTS) {
      for (const setting of DEPTHS.slice(1)) {
        const offsets = stack(count, setting);
        for (let i = 1; i < count; i++) expect(offsets[i]).toBeGreaterThan(offsets[i - 1]);
      }
    }
  });

  it("has one more plane for every step of the setting, nearest last", () => {
    expect(COUNTS.map(layerIds)).toEqual([
      ["mountains", "front"],
      ["mountains", "hills", "front"],
      ["mountains", "hills", "trees", "front"],
      ["sun", "mountains", "hills", "trees", "front"],
    ]);
  });

  it("keeps the view inside its limits, in whole percents", () => {
    expect(moveView({ x: 90, y: -90 }, 40, -40)).toEqual({ x: 100, y: -100 });
    expect(moveView({ x: 0, y: 0 }, 12.4, -0.3)).toEqual({ x: 12, y: 0 });
  });

  it("writes the speeds and the view in words", () => {
    expect([1, 0.4, 0.05, 1 / 3].map(formatSpeed)).toEqual(["1.0", "0.4", "0.05", "0.33"]);
    expect(speed(0, 60)).toBeCloseTo(0.4);
    expect([0, 20, -35].map(describeView)).toEqual(["center", "20% right", "35% left"]);
    expect([0, 40, -100].map(describeHeight)).toEqual(["center", "40% up", "100% down"]);
  });

  it("puts the speed of the farthest layer into the prompt", () => {
    const definition = sandboxes.parallax;
    for (const depth of DEPTHS.slice(1)) {
      const prompt = promptText(renderPrompt(definition, { ...initialValues(definition.params), depth }));
      expect(prompt).toContain(`${formatSpeed(farSpeed(depth))} times`);
    }
  });
});
