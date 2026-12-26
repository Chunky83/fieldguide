import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "squash-and-stretch",
  name: "Squash and Stretch",
  aliases: [],
  category: "motion",
  tags: [
    "motion", "animation principle", "weight", "elastic deformation", "rubbery", "flattens when it lands",
    "cartoon bounce",
  ],
  meaning:
    "A moving shape stretches along its path when it is fast and squashes flat when it hits something, so it feels soft and alive instead of stiff. Its volume, the space it fills, stays the same: the flatter it gets, the wider it gets.",
  useWhen: ["Characters, mascots and playful buttons that should feel alive", "A bounce or an impact needs weight"],
  avoidWhen: [
    "The thing is meant to be hard: a bowling ball, a card, a window",
    "Serious or crowded screens, where bouncing buttons distract",
  ],
  related: ["spring-physics", "easing-curve", "stagger"],
  prompt: {
    phrase: "add squash and stretch",
    pairsWith: ["spring-physics", "easing-curve"],
  },
  demo: { renderer: "css-svg", module: "squash" },
  status: "reviewed",
};
