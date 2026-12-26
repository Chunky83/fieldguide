import { choice, live, range, sandbox } from "@/lib/params";

export const settings = sandbox({
  params: {
    threshold: range("Threshold", {
      min: 0,
      max: 1.5,
      step: 0.05,
      initial: 0.9,
      hint: "Anything brighter glows. 1 is white, and lamps go higher.",
    }),
    strength: range("Strength", { min: 0, max: 3, step: 0.1, initial: 1.2 }),
    radius: range("Spread", { min: 1, max: 8, step: 1, initial: 4 }),
    show: choice("Show", ["Final", "Bright parts", "Glow only"], "Final", { view: true }),
  },
  presets: {
    Subtle: { threshold: 0.9, strength: 0.6, radius: 3 },
    Neon: { threshold: 0.9, strength: 2, radius: 5 },
    Fog: { threshold: 0.2, strength: 2.5, radius: 8 },
    Off: { strength: 0 },
  },
  prompt: (v, t) => {
    const off = v.strength === 0;
    const hazy = v.strength >= 2 && v.radius >= 7;
    // The lit matte block in the demo begins to glow below 0.6, and does so plainly from 0.35 down.
    const limit = off
      ? "so nothing glows yet"
      : v.threshold >= 0.6
        ? "Only light sources and hot highlights may glow; matte surfaces stay crisp"
        : v.threshold > 0.35
          ? "Light sources glow most; at this threshold the brightest matte surfaces just begin to glow too"
          : `With a threshold that low, let lit matte surfaces glow too${hazy ? ", for a hazy, foggy look" : ""}`;
    const steps = live`Add bloom as a post-process${off ? ", but keep it off for now" : ""}: take everything brighter than ${t.threshold} (where 1.0 is white) with a soft knee, blur it with a spread of ${t.radius} on a scale of 1 to 8, and add it back at ${t.strength} times strength`;
    return off ? live`${steps}, ${limit}.` : live`${steps}. ${limit}.`;
  },
});
