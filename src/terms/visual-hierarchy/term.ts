import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "visual-hierarchy",
  name: "Visual Hierarchy",
  aliases: ["hierarchy"],
  category: "ui",
  tags: [
    "type", "contrast", "layout", "squint test", "what stands out", "importance", "draws attention",
    "too loud", "cluttered", "confusing",
  ],
  meaning:
    "The order in which the eye reads a screen: what you see first, what comes next, what can wait. It is set by size, weight (how bold the letters are), contrast, color and spacing.",
  useWhen: ["Any screen with competing elements"],
  avoidWhen: ["The choices are equal, like the answers in a quiz: none should stand out"],
  related: ["wireframe", "type-scale", "affordance", "bento-grid"],
  prompt: {
    phrase: "strengthen the visual hierarchy",
    pairsWith: ["wireframe", "affordance"],
  },
  demo: { renderer: "css-svg", module: "hierarchy" },
  status: "reviewed",
};
