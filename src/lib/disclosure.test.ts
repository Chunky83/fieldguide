import { describe, expect, it } from "vitest";
import { sandboxes } from "@/data/sandboxes";
import {
  countOf,
  DISCLOSURE_STYLES,
  EXPORT_DEFAULTS,
  EXPORT_OPTIONS,
  OPTION_COUNT,
  optionsInView,
  optionsOutOfView,
  stepCount,
  summarize,
} from "@/lib/disclosure";
import { initialValues, promptText, renderPrompt } from "@/lib/params";

const ids = (...args: Parameters<typeof optionsInView>) => optionsInView(...args).map(({ id }) => id);

describe("options in view", () => {
  it("shows all ten when nothing is hidden, whatever is up front", () => {
    expect(ids("All visible", 1)).toHaveLength(10);
    expect(ids("All visible", 6)).toHaveLength(10);
  });

  it("shows the first few until Advanced opens", () => {
    expect(ids("Behind Advanced", 1)).toEqual(["format"]);
    expect(ids("Behind Advanced", 3)).toEqual(["format", "scale", "background"]);
    expect(ids("Behind Advanced", 6)).toHaveLength(6);
    expect(ids("Behind Advanced", 3, { open: true })).toHaveLength(10);
  });

  it("splits the steps so that every option is on exactly one", () => {
    expect([1, 3, 6].map(stepCount)).toEqual([10, 4, 2]);
    for (let first = 1; first <= 6; first++) {
      const all = Array.from({ length: stepCount(first) }, (_, step) => ids("In steps", first, { step }));
      expect(all.flat()).toEqual(EXPORT_OPTIONS.map(({ id }) => id));
    }
    expect(ids("In steps", 3, { step: 3 })).toEqual(["resampling"]);
    expect(ids("In steps", 6, { step: 9 })).toHaveLength(4);
  });
});

describe("options out of view", () => {
  const hidden = (...args: Parameters<typeof optionsOutOfView>) => optionsOutOfView(...args).map(({ id }) => id);

  it("has what waits behind Advanced until it opens", () => {
    expect(hidden("Behind Advanced", 1)).toHaveLength(9);
    expect(hidden("Behind Advanced", 1)[0]).toBe("scale");
    expect(hidden("Behind Advanced", 6)).toEqual(["naming", "metadata", "dithering", "resampling"]);
    expect(hidden("Behind Advanced", 3, { open: true })).toEqual([]);
  });

  it("has the steps before and after this one", () => {
    expect(hidden("In steps", 3, { step: 1 })).toEqual([
      "format", "scale", "background", "naming", "metadata", "dithering", "resampling",
    ]);
    expect(hidden("In steps", 3, { step: 3 })).toHaveLength(9);
    expect(hidden("In steps", 3, { step: 3 })).not.toContain("resampling");
  });

  it("is empty when all are visible", () => {
    expect(hidden("All visible", 1)).toEqual([]);
    expect(hidden("All visible", 6)).toEqual([]);
  });
});

describe("summary of what is hidden", () => {
  it("names three values and counts the rest", () => {
    expect(summarize(EXPORT_OPTIONS.slice(3), EXPORT_DEFAULTS)).toBe("sRGB, lossless, no padding, and 4 more");
    expect(summarize(EXPORT_OPTIONS.slice(6), EXPORT_DEFAULTS)).toBe(
      "named by layer, no metadata, no dithering, and 1 more",
    );
    expect(summarize(EXPORT_OPTIONS.slice(1), EXPORT_DEFAULTS)).toMatch(/and 6 more$/);
  });

  it("has no tail for three or fewer", () => {
    expect(summarize(EXPORT_OPTIONS.slice(0, 2), EXPORT_DEFAULTS)).toBe("PNG, 2x");
    expect(summarize([], EXPORT_DEFAULTS)).toBe("");
  });

  it("follows the current values", () => {
    const changed = { ...EXPORT_DEFAULTS, profile: "Display P3", compression: "Smaller file" };
    expect(summarize(EXPORT_OPTIONS.slice(3, 5), changed)).toBe("Display P3, smaller file");
  });

  it("counts with the right plural", () => {
    expect(countOf(1, "option")).toBe("1 option");
    expect(countOf(7, "option")).toBe("7 options");
  });
});

describe("the prompt", () => {
  const sandbox = sandboxes["progressive-disclosure"];
  const prompt = (changes: object) =>
    promptText(renderPrompt(sandbox, { ...initialValues(sandbox.params), ...changes }));

  it("counts the same options and steps as the picture", () => {
    expect(sandbox.params.style.options).toEqual(DISCLOSURE_STYLES);
    for (let first = 1; first <= 6; first++) {
      expect(prompt({ first })).toContain(`the other ${OPTION_COUNT - first} behind`);
      const more = stepCount(first) - 1;
      const steps = more === 1 ? "on a second step" : `on ${more} more steps`;
      expect(prompt({ first, style: "In steps" })).toContain(steps);
    }
  });

  it("says what most people change only for the three that are", () => {
    expect(prompt({})).toContain("show the 3 options most people change, and");
    expect(prompt({ first: 1 })).toContain("show only the most used option, and");
    expect(prompt({ first: 2, style: "In steps" })).toContain("show only the 2 most used options on the first step");
    expect(prompt({ first: 6 })).toContain("show the 6 most used options, and");
    expect(prompt({ first: 1, style: "In steps" })).toContain("9 more steps of one option each");
  });

  it("asks for the whole wall when all are visible", () => {
    const wall = prompt({ first: 1, style: "All visible" });
    expect(wall).toContain(`show all ${OPTION_COUNT} options at once, with the most used option at the top`);
    expect(wall).toContain("the other 9 below a divider");
  });

  it("asks for a summary only where something is out of sight", () => {
    expect(prompt({})).toContain("one-line summary");
    expect(prompt({ style: "In steps" })).toContain("and a one-line summary of the values on the other steps.");
    expect(prompt({ first: 6, style: "In steps" })).toContain("values on the other step.");
    expect(prompt({ summary: false })).not.toContain("summary");
    expect(prompt({ style: "All visible" })).not.toContain("summary");
  });
});
