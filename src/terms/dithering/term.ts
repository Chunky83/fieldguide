import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "dithering",
  name: "Dithering",
  aliases: ["dither"],
  category: "shaders",
  tags: [
    "palette", "retro", "banding", "Bayer dither", "ordered dithering", "checkerboard", "speckles",
    "fakes more colors", "old computer", "old game look",
  ],
  meaning:
    "A picture has only a few colors, yet light fades into dark without hard stripes. Pixels of two shades are mixed in a fine pattern, and your eye sees a shade in between. Ordered Bayer dithering repeats one small pattern, which gives the retro look.",
  useWhen: ["Retro looks, e-ink style, or skies and shadows that break into stripes, called banding"],
  avoidWhen: ["Photographic realism, tiny text"],
  related: ["halftone", "pixel-art", "fresnel-shader", "low-poly"],
  prompt: {
    phrase: "ordered Bayer dithering",
    pairsWith: ["low-poly", "isometric"],
  },
  demo: { renderer: "glsl-shader", module: "dither" },
  status: "reviewed",
};
