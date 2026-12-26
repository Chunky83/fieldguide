import { choice, live, range, sandbox, toggle } from "@/lib/params";

export const settings = sandbox({
  params: {
    first: range("Options up front", { min: 1, max: 6, step: 1, initial: 3 }),
    style: choice("The rest is", ["All visible", "Behind Advanced", "In steps"], "Behind Advanced"),
    summary: toggle("Summarize what is hidden", true),
  },
  presets: {
    "Simple first": { first: 3, style: "Behind Advanced", summary: true },
    "Wall of options": { first: 3, style: "All visible", summary: true },
    Wizard: { first: 3, style: "In steps", summary: true },
    "Too hidden": { first: 1, style: "Behind Advanced", summary: false },
  },
  // With all visible the summary has no say, so a draw that changed only it would seem to do nothing.
  shuffle: (random) => {
    const style = (["All visible", "Behind Advanced", "In steps"] as const)[Math.floor(random() * 3)];
    const first = 1 + Math.floor(random() * 6);
    return style === "All visible" ? { first, style } : { first, style, summary: random() < 0.5 };
  },
  prompt: (v, t) => {
    // Only three is what most people change in the picture, so other counts must not say so.
    const lead = v.first < 3 && v.style !== "All visible" ? "only the" : "the";
    const up =
      v.first === 3
        ? live`${`the ${t.first} options`} most people change`
        : live`${`${lead} ${v.first === 1 ? "most used option" : `${t.first} most used options`}`}`;
    const rest = 10 - v.first;
    if (v.style === "All visible") {
      return live`${"Don\u2019t use"} progressive disclosure on this form: ${"show all 10 options at once"}, with ${up} at the top and the other ${rest} below a divider.`;
    }
    if (v.style === "In steps") {
      const more = Math.ceil(10 / v.first) - 1;
      const where =
        more === 1
          ? live`${"a second step"}`
          : live`${more} more steps of ${v.first === 1 ? "one option each" : `up to ${v.first} options each`}`;
      const note = v.summary ? live` and ${`a one-line summary of the values on the other ${more === 1 ? "step" : "steps"}`}` : "";
      return live`Use progressive disclosure on this form: show ${up} on the first step, and put the other ${rest} on ${where}, with Next and Back buttons${note}. Nothing required or risky may be hidden.`;
    }
    const note = v.summary ? live`, ${"with a one-line summary of their current values while it is closed"}` : "";
    return live`Use progressive disclosure on this form: show ${up}, and put the other ${rest} behind ${"an \u201cAdvanced\u201d section that opens in place"}${note}. Nothing required or risky may be hidden.`;
  },
});
