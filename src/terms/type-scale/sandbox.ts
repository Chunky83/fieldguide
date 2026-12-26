import { choice, live, range, sandbox, toggle } from "@/lib/params";
import { RATIO_NAMES, RATIOS, scale } from "./model";

export const settings = sandbox({
  params: {
    base: range("Base size", { min: 14, max: 20, step: 1, initial: 16, unit: "px" }),
    ratio: choice("Ratio", RATIOS, "1.25"),
    steps: range("Steps above body", { min: 2, max: 5, step: 1, initial: 4 }),
    round: toggle("Round to whole pixels", true),
  },
  presets: {
    "App UI": { base: 16, ratio: "1.2", steps: 3, round: true },
    Editorial: { base: 18, ratio: "1.333", steps: 4, round: true },
    Poster: { base: 16, ratio: "1.618", steps: 3, round: true },
    "Too flat": { base: 16, ratio: "1.125", steps: 4, round: true },
  },
  prompt: (v, t) => {
    const sizes = scale(v.base, Number(v.ratio), v.steps, v.round).join(" / ");
    const rounded = v.round ? live`, ${"rounded to whole pixels"}` : live``;
    return live`Set the type on a modular scale: base ${t.base}, ratio ${v.ratio} (${RATIO_NAMES[v.ratio]}), ${t.steps} steps above body and one below: ${sizes} px${rounded}. Use only these sizes.`;
  },
});
