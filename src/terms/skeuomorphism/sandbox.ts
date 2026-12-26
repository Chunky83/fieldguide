import { lightFrom } from "@/lib/lightFrom";
import { choice, live, range, sandbox } from "@/lib/params";

export const settings = sandbox({
  params: {
    material: choice("Material", ["Plastic", "Metal", "Wood"], "Plastic"),
    realism: range("Realism", {
      min: 0,
      max: 100,
      step: 5,
      initial: 100,
      unit: "%",
      hint: "How strong the sloped edge (bevel), shine and shadow are.",
    }),
    travel: range("Press travel", {
      min: 0,
      max: 6,
      step: 1,
      initial: 2,
      unit: "px",
      hint: "How far a button sinks when you press it.",
    }),
    light: range("Light angle", { min: 0, max: 315, step: 45, initial: 90, unit: "°" }),
  },
  presets: {
    "Hi-fi amp": { material: "Metal", realism: 100, travel: 2, light: 90 },
    "Toy radio": { material: "Plastic", realism: 80, travel: 5, light: 135 },
    "Old synth": { material: "Wood", realism: 100, travel: 3, light: 90 },
    Flat: { realism: 0, travel: 0 },
  },
  prompt: (v, t) => {
    const press = v.travel > 0 ? live`a physical pressed state that sinks ${t.travel}` : live`${"no movement"} on press`;
    return v.realism === 0
      ? live`Style the controls ${"flat, with nothing skeuomorphic"}: one solid color, ${"no bevel, shine or shadow"}, and ${press}.`
      : live`Style the controls as skeuomorphic ${v.material.toLowerCase()} at ${t.realism} realism: beveled gradient, inner highlight and soft drop shadow lit from ${lightFrom(v.light)}, and ${press}.`;
  },
});
