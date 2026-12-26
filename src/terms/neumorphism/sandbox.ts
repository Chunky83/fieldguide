import { hslToHex } from "@/lib/color";
import { choice, color, live, range, sandbox,  } from "@/lib/params";
import { shades } from "./model";

export const settings = sandbox({
  params: {
    distance: range("Shadow distance", { min: 2, max: 20, step: 1, initial: 8, unit: "px" }),
    blur: range("Softness", { min: 4, max: 40, step: 2, initial: 16, unit: "px" }),
    contrast: range("Shadow strength", {
      min: 5,
      max: 40,
      step: 1,
      initial: 18,
      unit: "%",
      hint: "How much lighter and darker the two shadows are.",
    }),
    shape: choice("Shape", ["Flat", "Convex", "Concave", "Pressed"], "Flat"),
    surface: color("Surface color", "#e0e5ec"),
  },
  presets: {
    Classic: { distance: 8, blur: 16, contrast: 18, shape: "Flat", surface: "#e0e5ec" },
    Crisp: { distance: 4, blur: 8, contrast: 28 },
    Pillowy: { distance: 14, blur: 32, contrast: 14 },
    "Barely there": { contrast: 6 },
  },
  // Soft, pale colors: the style falls apart on loud ones.
  shuffle: (random) => ({
    distance: 2 + Math.round(random() * 18),
    blur: 4 + 2 * Math.round(random() * 18),
    contrast: 8 + Math.round(random() * 24),
    shape: (["Flat", "Convex", "Concave", "Pressed"] as const)[Math.floor(random() * 4)],
    surface: hslToHex(random() * 360, 15 + random() * 25, 80 + random() * 10),
  }),
  prompt: (v, t) => {
    const { light, dark } = shades(v.surface, v.contrast);
    const pair = {
      raised: live`each with a light shadow (${light}) toward the top left and a dark one (${dark}) toward the bottom right`,
      pressed: live`each ${"pressed in"} by two inner shadows, a dark one (${dark}) inside the top left and a light one (${light}) inside the bottom right`,
    }[v.shape === "Pressed" ? "pressed" : "raised"];
    const faces = {
      Flat: "flat faces",
      Convex: "convex faces (a faint gradient, lighter at the top left)",
      Concave: "concave faces (a faint gradient, darker at the top left)",
      Pressed: "flat faces",
    }[v.shape];
    return live`Use neumorphism (soft UI): shapes in the surface color ${t.surface}, ${pair}, ${t.distance} away and ${t.blur} soft, at ${t.contrast} strength (points of HSL lightness from the surface, up to white or black), with ${faces}. On small parts like switches, use a shorter distance and less blur. Keep text and icons at 4.5 to 1, and give every control a visible label or icon, because the edges alone are too faint.`;
  },
});
