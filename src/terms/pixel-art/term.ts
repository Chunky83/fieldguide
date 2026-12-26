import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "pixel-art",
  name: "Pixel Art",
  aliases: ["dot art"],
  category: "art-styles",
  tags: [
    "style", "retro", "palette", "8-bit", "16-bit", "sprite art", "old video game", "graphics",
    "characters", "tiny squares", "blocky",
  ],
  meaning:
    "Pictures built from few, visible pixels and a short list of colors. Every pixel is placed on purpose, and the picture is scaled up with hard edges, never blurred.",
  useWhen: ["A retro or handheld-game look", "Game figures and objects, called sprites, and icons that must stay readable at tiny sizes"],
  avoidWhen: [
    "Photos or smooth gradients must survive",
    "The art cannot be scaled by whole numbers: at 2.5 times, some pixels come out bigger than others",
  ],
  related: ["dithering", "voxel", "halftone", "isometric"],
  prompt: {
    phrase: "draw it as pixel art",
    pairsWith: ["dithering", "isometric"],
  },
  demo: { renderer: "canvas-2d", module: "pixelart" },
  status: "reviewed",
};
