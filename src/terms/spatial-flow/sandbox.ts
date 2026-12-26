import { choice, live, range, sandbox } from "@/lib/params";

export const settings = sandbox({
  params: {
    depth: range("Shrink per layer", {
      min: 0,
      max: 20,
      step: 1,
      initial: 8,
      unit: "%",
      hint: "How far back each older screen looks.",
    }),
    lift: range("Lift per layer", {
      min: 0,
      max: 32,
      step: 2,
      initial: 16,
      unit: "px",
      hint: "How much of the older screen peeks out on top.",
    }),
    entry: choice("New screens come from", ["Front", "Right", "Below"], "Front"),
  },
  presets: {
    Subtle: { depth: 4, lift: 10, entry: "Front" },
    "Deep stack": { depth: 14, lift: 26, entry: "Below" },
    "No depth": { depth: 0, lift: 0, entry: "Right" },
  },
  prompt: (v, t) => {
    const from = { Front: "from the front", Right: "from the right", Below: "from below" }[v.entry];
    const push = [
      v.depth > 0 && `scaling it down by ${t.depth}`,
      v.lift > 0 && `lifting it ${t.lift}`,
    ].filter((part): part is string => Boolean(part));
    const back = push.length
      ? live`Forward pushes the current layer back, ${push.join(" and ")}`
      : live`Forward ${"leaves the current layer where it is"}`;
    return live`Use spatial flow: Browse, Detail and Edit sit on layers in depth. ${back}, and the next one arrives ${from}. Back reverses the same path. Keep the direction consistent.`;
  },
});
