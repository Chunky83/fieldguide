import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "glassmorphism",
  name: "Glassmorphism",
  aliases: [],
  category: "visual-styles",
  tags: [
    "blur", "overlay", "translucent", "frosted glass", "backdrop blur", "see-through panel", "misty window",
    "blurry",
  ],
  meaning:
    "Frosted translucent panels that blur what sits behind them, with a thin light border. Depth comes from blur, not heavy shadow.",
  useWhen: ["Overlays and cards over rich imagery"],
  avoidWhen: ["Dense text or busy backdrops where contrast fails"],
  related: ["bento-grid", "mesh-gradient", "fresnel-shader", "skeuomorphism"],
  prompt: {
    phrase: "glassmorphism",
    pairsWith: ["bento-grid", "fresnel-shader"],
  },
  demo: { renderer: "css-svg", module: "glass" },
  status: "reviewed",
};
