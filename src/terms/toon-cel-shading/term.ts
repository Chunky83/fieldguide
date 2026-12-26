import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "toon-cel-shading",
  name: "Toon / Cel Shading",
  aliases: ["toon shader"],
  category: "shaders",
  tags: ["glsl", "stylized", "bands", "cartoon look", "anime", "flat shadows"],
  meaning:
    "A 3D shape that looks like a cel, a painted sheet from a hand-drawn cartoon. The light on it snaps to a few flat shades with hard edges, where real light fades smoothly. A hard highlight and a bright rim along the outline often go on top.",
  useWhen: ["Stylized games and cel animation looks"],
  avoidWhen: ["Realistic lighting", "Subtle smooth gradients"],
  related: ["phong-attenuation", "halftone", "fresnel-shader", "fbm-terrain"],
  prompt: {
    phrase: "toon shader in GLSL",
    pairsWith: ["fresnel-shader", "phong-attenuation"],
  },
  demo: { renderer: "glsl-shader", module: "toon" },
  status: "reviewed",
};
