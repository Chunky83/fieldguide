import { choice, live, range, sandbox } from "@/lib/params";
import { INKS, screenAngles } from "./model";

const list = new Intl.ListFormat("en-GB");

export const settings = sandbox({
  params: {
    cell: range("Dot spacing", { min: 4, max: 24, step: 2, initial: 10, unit: "px" }),
    angle: range("Screen angle", { min: 0, max: 90, step: 15, initial: 45, unit: "°" }),
    shape: choice("Shape", ["Dots", "Lines"], "Dots"),
    ink: choice("Inks", ["Black", "Two colors", "Four colors"], "Black"),
  },
  presets: {
    Newsprint: { cell: 6, angle: 45, shape: "Dots", ink: "Black" },
    Comic: { cell: 14, angle: 45, shape: "Dots", ink: "Four colors" },
    "Pop art": { cell: 20, angle: 45, shape: "Dots", ink: "Two colors" },
    Engraving: { cell: 8, angle: 30, shape: "Lines", ink: "Black" },
  },
  prompt: (v, t) => {
    const dots = v.shape === "Dots";
    const one = v.ink === "Black";
    const turns = `${list.format(screenAngles(v.ink, v.angle).map(String))} degrees`;
    const sets = v.ink === "Two colors" ? "two" : "four";
    const marks = dots ? "round dots" : "straight parallel lines";
    const screens = `${sets} ${dots ? "grids" : "sets"}`;
    const layout = one
      ? live`${dots ? `${marks} on a grid` : marks} turned ${turns}`
      : live`${marks} ${dots ? "on" : "in"} ${screens}, one for each ink, turned ${turns}`;
    const size = dots ? "dot's size" : "line's thickness";
    const tone = one ? "the darkness of the picture" : "how much of its ink the picture needs";
    const follows = `each ${size} following ${tone}`;
    const inks = list.format(INKS[v.ink].map(({ name }) => name));
    const colors = one
      ? live`${`${inks} on off-white paper`}`
      : live`${inks}, in that order, on ${"off-white paper"}, with the inks mixing where they overlap`;
    const print = live`${t.cell} apart, ${follows}, printed in ${colors}`;
    return live`Render it as a halftone: ${layout}, ${print}. No gray pixels: only ink or paper.`;
  },
});
