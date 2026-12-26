import { choice, live, range, sandbox } from "@/lib/params";

export const settings = sandbox({
  wide: true,
  params: {
    window: range("Buffer window", {
      min: 0,
      max: 300,
      step: 10,
      initial: 120,
      unit: "ms",
      hint: "How early a press may come and still count.",
    }),
    speed: choice("Speed", ["Slow motion", "Full speed"], "Slow motion", {
      view: true,
      hint: "Slow motion gives you time to hit the window.",
    }),
  },
  presets: { None: { window: 0 }, Tight: { window: 60 }, Forgiving: { window: 150 }, "Too long": { window: 300 } },
  prompt: (v, t) =>
    v.window === 0
      ? live`Use ${"no input buffering"} for the jump: a press counts ${"only once the character is on the ground"}. ${"Ignore a press made in the air, even one frame early"}.`
      : live`Add input buffering to the jump: remember a jump press for ${t.window}. If the character lands within that time, jump on the first frame on the ground. Forget the press once that time has passed, or once it has been used.`,
});
