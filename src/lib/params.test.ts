import { describe, expect, it } from "vitest";
import {
  activePreset,
  choice,
  formatValue,
  initialValues,
  live,
  promptText,
  range,
  sandbox,
  shuffleValues,
  snap,
  stage,
  toggle,
} from "@/lib/params";

const size = range("Size", { min: 0.5, max: 2, step: 0.1, initial: 1, unit: "x" });

const box = sandbox({
  params: {
    size,
    side: choice("Side", ["Left", "Right"], "Left"),
    grid: toggle("Grid", false, { view: true }),
    tiles: stage("Tiles", [1, 2], [2, 1]),
  },
  presets: { Big: { size: 2 }, Swapped: { side: "Right", tiles: [2, 1] } },
  prompt: (_, t) => live`Make it ${t.size} on the ${t.side}.`,
});

describe("settings", () => {
  it("keeps numbers in range and on step", () => {
    expect(snap(size, 0.1)).toBe(0.5);
    expect(snap(size, 9)).toBe(2);
    expect(snap(size, 0.7400001)).toBe(0.7);
    expect(snap(size, 0.5 + 0.1 + 0.2)).toBe(0.8);
  });

  it("shows numbers with the decimals of their step and their unit", () => {
    expect(formatValue(size, 1)).toBe("1.0x");
    expect(formatValue(range("Gap", { min: 0, max: 24, step: 2, initial: 12, unit: "px" }), 12)).toBe("12px");
  });

  it("names the preset that matches, even with lists in it", () => {
    const initial = initialValues(box.params);
    expect(activePreset(box, initial)).toBeNull();
    expect(activePreset(box, { ...initial, size: 2 })).toBe("Big");
    expect(activePreset(box, { ...initial, side: "Right", tiles: [2, 1] })).toBe("Swapped");
  });

  it("shuffles to values on step and leaves the view and the stage alone", () => {
    for (const roll of [0, 0.37, 0.999]) {
      const mix = shuffleValues(box, initialValues(box.params), () => roll);
      expect(Object.keys(mix)).toEqual(["size", "side"]);
      expect(snap(size, mix.size)).toBe(mix.size);
    }
  });

  it("draws again when a shuffle would change nothing", () => {
    const { side } = box.params;
    const coin = sandbox({ params: { side }, prompt: (_, t) => live`Go ${t.side}.` });
    const rolls = [0.1, 0.4, 0.9];
    expect(shuffleValues(coin, { side: "Left" }, () => rolls.shift() ?? 0)).toEqual({ side: "Right" });
  });
});

describe("live prompts", () => {
  it("marks only the parts that follow a setting", () => {
    expect(live`a ${"b"} c`).toEqual([
      { text: "a ", live: false },
      { text: "b", live: true },
      { text: " c", live: false },
    ]);
  });

  it("joins nested prompts without losing a mark or a space", () => {
    const inner = live`with ${4} levels`;
    const prompt = live`Dither ${inner}, please.`;
    expect(promptText(prompt)).toBe("Dither with 4 levels, please.");
    expect(prompt.filter((part) => part.live)).toEqual([{ text: "4", live: true }]);
    expect(prompt).toHaveLength(3);
  });
});
