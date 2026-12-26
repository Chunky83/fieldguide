import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "stagger",
  name: "Stagger",
  aliases: ["staggered animation"],
  category: "motion",
  tags: [
    "motion", "timing", "lists", "cascade", "sequenced entrance", "one after another", "one by one",
    "slight delay",
  ],
  meaning:
    "Items animate one after another, or in waves, instead of all at once. A small fixed delay between them leads the eye through the group.",
  useWhen: ["A list or grid appears and its order matters", "You want to show that the items belong together"],
  avoidWhen: [
    "The list is long: the delays add up and the last item arrives late",
    "People see it on every visit and have to wait for it each time",
  ],
  related: ["easing-curve", "spring-physics", "visual-hierarchy"],
  prompt: {
    phrase: "stagger the items",
    pairsWith: ["easing-curve", "spring-physics"],
  },
  demo: { renderer: "css-svg", module: "stagger" },
  status: "reviewed",
};
