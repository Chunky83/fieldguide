import { live, range, sandbox, toggle } from "@/lib/params";
import { bounceSeconds } from "./model";

export const settings = sandbox({
  params: {
    amount: range("Amount", {
      min: 0,
      max: 60,
      step: 5,
      initial: 30,
      unit: "%",
      hint: "How far the ball stretches at top speed and squashes on impact.",
    }),
    volume: toggle("Keep the volume", true, {
      hint: "Shorter also means wider. Off is the common mistake: the ball seems to gain and lose mass.",
    }),
    tempo: range("Tempo", { min: 0.5, max: 2, step: 0.25, initial: 1, unit: "x" }),
  },
  presets: {
    "Rubber ball": { amount: 30, volume: true },
    "Water balloon": { amount: 55, volume: true },
    "Bowling ball": { amount: 0, volume: true },
    "Wrong: no volume": { amount: 30, volume: false },
  },
  prompt: (v, t) => {
    const time = `${bounceSeconds(v.tempo)} s`;
    if (v.amount === 0) {
      return live`Bounce the ball with ${"no squash and stretch"}: it stays a perfect circle all the way, like a bowling ball. One bounce takes ${time}.`;
    }
    const shape = v.volume
      ? live`${"Keep its volume"}: when it gets shorter it gets wider by the same factor.`
      : live`${"Change only its height"} and leave its width fixed, so it seems to gain and lose mass.`;
    return live`Add squash and stretch to the bounce: stretch the ball by up to ${t.amount} along its path at top speed, and squash it by ${t.amount} on impact. Keep its bottom edge on the floor while it squashes. ${shape} Return to a perfect circle at the top of each arc. One bounce takes ${time}.`;
  },
});
