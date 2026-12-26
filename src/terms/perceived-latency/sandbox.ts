import { choice, live, range, sandbox, toggle } from "@/lib/params";

export const settings = sandbox({
  params: {
    seconds: range("The search takes", { min: 0.2, max: 12, step: 0.2, initial: 3, unit: " s" }),
    answers: toggle("Button answers at once", true),
    sign: choice("While it works", ["Nothing", "Spinner", "Progress bar", "Skeleton"], "Progress bar"),
    pieces: toggle("Show flights as they come", true),
  },
  presets: {
    Silent: { seconds: 3, answers: false, sign: "Nothing", pieces: false },
    "Spinner only": { seconds: 3, answers: true, sign: "Spinner", pieces: false },
    "Keeps talking": { seconds: 6, answers: true, sign: "Progress bar", pieces: true },
    "Quick already": { seconds: 0.6, answers: true, sign: "Nothing", pieces: false },
  },
  prompt: (v, t) => {
    const wait = live`The real wait is about ${t.seconds}`;
    if (!v.answers && v.sign === "Nothing" && !v.pieces) {
      return live`Do ${"nothing about the perceived latency"} of this flight search. ${wait}, and ${"nothing changes on screen until every flight is there"}.`;
    }
    const answer = v.answers
      ? live`${"Answer the press within 0.1 seconds: the button changes to “Searching…”."}`
      : live`${"The button itself does not change."}`;
    const sign = {
      Nothing: "Show no sign of the work itself.",
      Spinner: "Show a spinner with a few words while it works.",
      "Progress bar": "Show a progress bar that counts the airlines that have answered. It must never run ahead of the real work.",
      Skeleton: "Show gray shapes where the flights will be.",
    }[v.sign];
    const flights = v.pieces
      ? "Add each flight the moment it arrives, below the others so that nothing jumps, and let people pick it right away."
      : "Show the flights together once the last one is in.";
    return live`Lower the perceived latency of this flight search. ${wait} and cannot get shorter. ${answer} ${sign} ${flights} If the search fails, take the waiting sign away, say so, and offer Try again.`;
  },
});
