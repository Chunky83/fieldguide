import { choice, color, live, range, sandbox, stage } from "@/lib/params";

export const settings = sandbox({
  params: {
    view: choice("Projection", ["Isometric", "Perspective"], "Isometric"),
    height: range("Floor height", { min: 0.5, max: 2, step: 0.1, initial: 1, unit: "x" }),
    base: color("Block color", "#3b82f6"),
    floors: stage<number[]>(
      "Floors",
      [0, 2, 0, 2, 3, 1, 3, 1, 2, 0, 2, 0, 1, 3, 1, 3],
      [4, 2, 0, 2, 3, 1, 3, 1, 2, 0, 2, 0, 1, 3, 1, 3],
    ),
  },
  presets: {
    City: { view: "Isometric", floors: [0, 2, 0, 2, 3, 1, 3, 1, 2, 0, 2, 0, 1, 3, 1, 3] },
    Stairs: { view: "Isometric", floors: [3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0] },
    Courtyard: { view: "Isometric", floors: [3, 3, 3, 3, 3, 0, 0, 3, 3, 0, 0, 3, 3, 1, 1, 3] },
  },
  prompt: (v, t) => {
    const rows = [0, 4, 8, 12].map((from) => v.floors.slice(from, from + 4).map((n) => n + 1).join(" "));
    const scene = live`a 4 by 4 block scene in ${t.base} with these floors, row by row: ${rows.join(", ")}. Make each floor ${t.height} the usual height`;
    return v.view === "Isometric"
      ? live`Illustrate ${scene}. Use ${"isometric projection: 30 degree axes, no perspective"}, flat colors with three tones per cube and a soft ground shadow.`
      : live`Illustrate ${scene}. Use ${"perspective, not isometric, so nearer blocks look larger"}, flat colors with three tones per cube and a soft ground shadow.`;
  },
});
