import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "mesh-gradient",
  name: "Mesh Gradient",
  aliases: ["gradient mesh"],
  category: "visual-styles",
  tags: [
    "style", "color", "background", "aurora gradient", "blurred blobs", "soft color blobs",
    "multicolor wallpaper", "dreamy", "wavy",
  ],
  meaning:
    "Soft clouds of color that melt into each other, like colored light on a wall. Each color sits at its own point and blends into the others on all sides, while the usual linear gradient changes color along one straight line.",
  useWhen: [
    "A card or the top of a page needs color and depth without a picture",
    "A brand's colors should feel fluid instead of striped",
  ],
  avoidWhen: [
    "Text sits on it and its contrast was not checked at every spot",
    "Opposite colors meet and blend to a dull brown or gray in between",
  ],
  related: ["glassmorphism", "dithering", "visual-hierarchy"],
  prompt: {
    phrase: "use a mesh gradient",
    pairsWith: ["glassmorphism"],
  },
  demo: { renderer: "canvas-2d", module: "meshgradient" },
  status: "reviewed",
};
