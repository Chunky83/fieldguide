import { live, range, sandbox } from "@/lib/params";
import { springFeel } from "./model";

export const settings = sandbox({
  params: {
    stiffness: range("Stiffness", {
      min: 20,
      max: 400,
      step: 5,
      initial: 180,
      hint: "How hard it pulls toward the target.",
    }),
    damping: range("Damping", {
      min: 2,
      max: 60,
      step: 1,
      initial: 14,
      hint: "Friction. Low keeps bouncing, high just glides.",
    }),
    mass: range("Mass", {
      min: 0.5,
      max: 4,
      step: 0.1,
      initial: 1,
      hint: "Heavier starts slower and swings longer.",
    }),
  },
  presets: {
    Snappy: { stiffness: 400, damping: 30, mass: 1 },
    Wobbly: { stiffness: 180, damping: 6, mass: 1 },
    "No bounce": { stiffness: 220, damping: 30, mass: 1 },
    Heavy: { stiffness: 120, damping: 14, mass: 3 },
  },
  prompt: (v, t) => {
    const feel = springFeel(v);
    return live`Animate with a spring: stiffness ${t.stiffness}, damping ${t.damping}, mass ${t.mass}. Expect ${feel.overshoot > 0 ? `about ${feel.overshoot}% overshoot` : "no overshoot"} and a settle time near ${`${feel.settle.toFixed(2)}s`}. Allow interruption and carry velocity over.`;
  },
});
