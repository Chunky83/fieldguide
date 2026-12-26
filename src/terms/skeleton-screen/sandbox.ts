import { choice, live, range, sandbox,  } from "@/lib/params";
import { tooQuick } from "./model";

export const settings = sandbox({
  params: {
    effect: choice("Movement", ["None", "Pulse", "Shimmer"], "Shimmer"),
    match: choice("Shapes", ["Rough blocks", "Match the content"], "Match the content"),
    time: range("Loading takes", { min: 0.3, max: 4, step: 0.1, initial: 1.5, unit: " s" }),
    lines: range("Text lines", { min: 1, max: 4, step: 1, initial: 2 }),
  },
  presets: {
    "Feed card": { effect: "Shimmer", match: "Match the content", time: 1.5, lines: 2 },
    Calm: { effect: "Pulse", match: "Match the content", time: 1.5, lines: 2 },
    "Layout jump": { effect: "Shimmer", match: "Rough blocks", time: 1.5, lines: 2 },
    "Too quick to bother": { effect: "Shimmer", match: "Match the content", time: 0.3, lines: 2 },
  },
  prompt: (v, t) => {
    const lines = live`${t.lines} ${v.lines === 1 ? "line" : "lines"} of text`;
    const rough = v.match === "Rough blocks";
    const shapes = rough
      ? live`${"are only a few rough bars"}, not matched to the content and its ${lines}`
      : live`${"match the content’s layout line for line"}, including its ${lines}`;
    const movement = {
      None: "with no movement",
      Pulse: "with a soft pulse",
      Shimmer: "with a shimmer sweeping across",
    }[v.effect];
    const swap = rough
      ? live`Swap in the real content when it arrives, ${"even though the layout will jump"}.`
      : live`Swap in the real content in place, ${"so nothing shifts"}.`;
    const calm =
      v.effect === "None" ? "" : live` ${"Stop the movement for people who ask for reduced motion."}`;
    if (tooQuick(v.time)) {
      return live`Loads take about ${t.time}, ${"too short for a skeleton screen: show nothing until the content is there"}. If a load runs past a second, show gray placeholders that ${shapes}, ${movement}. ${swap}${calm}`;
    }
    return live`While the content loads, show a skeleton screen: gray placeholders that ${shapes}, ${movement}, for loads of about ${t.time}. ${swap} Skip the skeleton when the wait is under a second.${calm}`;
  },
});
