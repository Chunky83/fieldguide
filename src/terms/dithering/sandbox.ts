import { choice, color, live, range, sandbox } from "@/lib/params";

export const settings = sandbox({
  params: {
    mode: choice("Pattern", ["None", "Bayer 4x4", "Noise"], "Bayer 4x4"),
    levels: range("Levels", {
      min: 2,
      max: 8,
      step: 1,
      initial: 4,
      hint: "How many shades the picture may use.",
    }),
    pixel: range("Pixel size", { min: 1, max: 8, step: 1, initial: 3, unit: "px" }),
    ink: color("Light color", "#8ce6ff"),
    scene: choice("Picture", ["Ball", "Gradient"], "Ball", { view: true }),
  },
  presets: {
    "1-bit": { mode: "Bayer 4x4", levels: 2, pixel: 3, ink: "#ffffff" },
    Handheld: { mode: "Bayer 4x4", levels: 4, pixel: 5, ink: "#9bbc0f" },
    "Film grain": { mode: "Noise", levels: 6, pixel: 1, ink: "#ffe8c7" },
    Banding: { mode: "None", levels: 4, pixel: 3, ink: "#8ce6ff" },
  },
  prompt: (v, t) => {
    const look = live`with ${t.levels} shades in a palette built from ${t.ink}, drawn in ${t.pixel} cells and scaled with nearest neighbor so pixels stay crisp`;
    return {
      None: live`Reduce the final color ${"without dithering"}, ${look}. ${"Let the hard bands show."}`,
      "Bayer 4x4": live`Apply ${"ordered Bayer 4x4"} dithering to the final color ${look}.`,
      Noise: live`Apply ${"random noise"} dithering to the final color ${look}.`,
    }[v.mode];
  },
});
