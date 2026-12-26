import { choice, live, range, sandbox } from "@/lib/params";

export const settings = sandbox({
  wide: true,
  params: {
    grace: range("Grace window", {
      min: 0,
      max: 250,
      step: 10,
      initial: 120,
      unit: "ms",
      hint: "How long a late press still counts.",
    }),
    speed: choice("Playback speed", ["Slow motion", "Full speed"], "Slow motion", { view: true }),
  },
  presets: { "No mercy": { grace: 0 }, Tight: { grace: 60 }, Forgiving: { grace: 200 } },
  prompt: (v, t) =>
    v.grace === 0
      ? live`Use ${"no coyote time"}: ${"stop accepting the action the moment"} the user leaves the valid zone.`
      : live`Add coyote time: keep accepting the action for ${t.grace} after the user leaves the valid zone, so near misses still register.`,
});
