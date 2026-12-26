import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "skeuomorphism",
  name: "Skeuomorphism",
  aliases: [],
  category: "visual-styles",
  tags: ["texture", "knobs", "tactile", "skeuo", "leather", "wood", "imitates real things", "old phone icons"],
  meaning:
    "Buttons and other parts of a screen that look like real objects, for example a metal switch or a paper notebook. The look comes from drawn texture, shine and shadows.",
  useWhen: ["Audio tools, knobs and switches, or a small detail that should make people smile"],
  avoidWhen: ["Crowded work screens, where heavy buttons and frames pull the eye away from the content"],
  related: ["affordance", "glassmorphism", "neumorphism", "pbr-material"],
  prompt: {
    phrase: "skeuomorphic controls",
    pairsWith: ["affordance", "pbr-material"],
  },
  demo: { renderer: "css-svg", module: "skeuo" },
  status: "reviewed",
};
