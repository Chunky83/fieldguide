import { choice, live, range, sandbox,  } from "@/lib/params";

export const settings = sandbox({
  params: {
    blur: range("Backdrop blur", { min: 0, max: 28, step: 1, initial: 16, unit: "px" }),
    fill: range("White fill", {
      min: 4,
      max: 60,
      step: 1,
      initial: 18,
      unit: "%",
      hint: "More fill reads better but looks less like glass.",
    }),
    ink: choice("Text color", ["Dark", "Light"], "Dark"),
  },
  presets: {
    Frosted: { blur: 16, fill: 18, ink: "Dark" },
    "Barely there": { blur: 3, fill: 6, ink: "Dark" },
    Milky: { blur: 24, fill: 48, ink: "Dark" },
    "Light text trap": { blur: 16, fill: 18, ink: "Light" },
  },
  prompt: (v, t) =>
    live`Use glassmorphism: ${t.blur} backdrop blur, ${t.fill} white fill, 1px light border and a soft shadow over a vivid gradient. Set ${v.ink.toLowerCase()} text on it and keep its contrast at least 4.5 to 1.`,
});
