import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "type-scale",
  name: "Type Scale",
  aliases: ["typographic scale"],
  category: "ui",
  tags: ["type", "system", "consistency", "modular scale", "font size scale", "text sizes", "how big headings are"],
  meaning:
    "A short list of font sizes for a whole design, so that every heading and label looks related. In a modular scale you start at the size of normal text, the base, and multiply by the same number, the ratio, for each step up.",
  useWhen: [
    "Starting a new product, or a design system (one shared set of styles and parts)",
    "A screen has collected too many font sizes that are almost the same",
  ],
  avoidWhen: [
    "A single poster or hero (the big first part of a page), where you set each size by eye",
    "A big ratio in a narrow column: the top steps get too large to fit",
  ],
  related: ["visual-hierarchy", "wireframe", "rice-the-design"],
  prompt: {
    phrase: "set the type on a modular scale",
    pairsWith: ["visual-hierarchy"],
  },
  demo: { renderer: "css-svg", module: "typescale" },
  status: "reviewed",
};
