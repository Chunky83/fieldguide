import { choice, live, range, sandbox, toggle } from "@/lib/params";
import { fillNames } from "./model";

export const settings = sandbox({
  params: {
    border: range("Outline", { min: 1, max: 6, step: 1, initial: 3, unit: "px" }),
    offset: range("Shadow offset", {
      min: 0,
      max: 12,
      step: 1,
      initial: 6,
      unit: "px",
      hint: "Always hard: no blur at all.",
    }),
    radius: range("Corners", { min: 0, max: 20, step: 2, initial: 8, unit: "px" }),
    palette: choice("Colors", ["Lemon", "Gum", "Mint", "Paper"], "Lemon"),
    tilt: toggle("Tilted sticker", true),
  },
  presets: {
    Classic: { border: 3, offset: 6, radius: 8, palette: "Lemon", tilt: true },
    Loud: { border: 5, offset: 10, palette: "Gum" },
    Tamed: { border: 2, offset: 3, radius: 14, palette: "Paper", tilt: false },
    Sharp: { radius: 0 },
  },
  prompt: (v, t) => {
    const shadows =
      v.offset > 0
        ? live`hard ${t.offset} shadows to the lower right with no blur`
        : live`${"no shadows at all"}`;
    const corners = v.radius > 0 ? live`${t.radius}` : live`${"square"}`;
    const sticker = v.tilt ? live`, with ${"one sticker tilted a few degrees"}` : "";
    const press =
      v.offset > 0
        ? live`A pressed button moves into its shadow.`
        : live`A pressed button ${"stays put, with no shadow to move into"}.`;
    return live`Use neo-brutalism: ${t.border} black outlines, flat ${fillNames(v.palette)} fills, ${shadows}, ${corners} corners, and bold plain type${sticker}. ${press}`;
  },
});
