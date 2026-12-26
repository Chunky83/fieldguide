import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "bloom",
  name: "Bloom",
  aliases: ["glow", "light bloom"],
  category: "shaders",
  tags: [
    "post-processing", "light", "HDR bloom", "neon signs", "hazy", "dreamy", "bright lights",
    "light spills over",
  ],
  meaning:
    "Bright parts of the picture spill a soft glow over what is around them, the way a camera lens or the eye does with strong light. It is added after the scene is drawn: keep the bright pixels, blur them, add them back.",
  useWhen: [
    "Lamps, neon, screens, fire or magic should read as sources of light",
    "A dark scene needs its highlights to feel bright",
  ],
  avoidWhen: [
    "The threshold is so low that everything glows and the picture turns to fog",
    "Text or UI sits in the glow and loses its contrast",
  ],
  related: ["shader", "pbr-material", "fresnel-shader", "toon-cel-shading"],
  prompt: {
    phrase: "add bloom",
    pairsWith: ["pbr-material", "fresnel-shader"],
  },
  demo: { renderer: "r3f-3d", module: "bloom" },
  status: "reviewed",
};
