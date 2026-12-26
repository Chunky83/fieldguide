import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "halftone",
  name: "Halftone",
  aliases: [],
  category: "art-styles",
  tags: [
    "style", "print", "dots", "halftone dots", "halftone screen", "comic book", "newspaper photo",
    "different size dots",
  ],
  meaning:
    "A picture made of evenly spaced dots, the way newspapers print photos. The dots are big where it is dark and small where it is light, so one ink can show many shades. From a distance the dots blend together.",
  useWhen: ["A print, comic or pop-art look", "A picture must work in one or two flat colors"],
  avoidWhen: [
    "Small sizes, where a dot is as big as a detail",
    "The picture gets scaled on screen: the dots can turn into wavy stripes, called moire",
  ],
  related: ["dithering", "pixel-art", "toon-cel-shading"],
  prompt: {
    phrase: "render it as a halftone",
    pairsWith: ["dithering", "toon-cel-shading"],
  },
  demo: { renderer: "canvas-2d", module: "halftone" },
  status: "reviewed",
};
