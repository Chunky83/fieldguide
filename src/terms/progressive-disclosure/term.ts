import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "progressive-disclosure",
  name: "Progressive Disclosure",
  aliases: [],
  category: "ux-flow",
  tags: [
    "complexity", "forms", "focus", "staged disclosure", "show more", "advanced options", "hidden options",
    "too many settings", "overwhelming", "unlocks slowly",
  ],
  meaning:
    "Show the few options most people need first, and keep the rest one step away. The screen stays simple without taking any power away.",
  useWhen: [
    "A form or settings screen has many options, but most people change only a few",
    "New and expert users share one screen",
  ],
  avoidWhen: [
    "People need most of the options most of the time: hiding them only adds clicks",
    "The hidden part holds something required, risky or costly that people must see before they commit",
  ],
  related: ["affordance", "visual-hierarchy", "wireframe", "spatial-flow"],
  prompt: {
    phrase: "use progressive disclosure",
    pairsWith: ["visual-hierarchy", "affordance"],
  },
  demo: { renderer: "css-svg", module: "disclosure" },
  status: "reviewed",
};
