import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "easing-curve",
  name: "Easing Curve",
  aliases: ["easing function"],
  category: "motion",
  tags: [
    "animation", "timing", "bezier", "cubic-bezier", "timing function", "slows down at the end", "robotic", "same speed",
    "smooth animation",
  ],
  meaning:
    "How a movement speeds up and slows down on its way, drawn as a curve: steep is fast, flat is slow. A straight line is one even speed, like a machine. The curve called ease-out starts fast and ends gently, good for things that appear on screen.",
  useWhen: ["A movement that takes a set time, like a menu opening"],
  avoidWhen: ["Things people drag: let them follow the finger, then use a spring when it lets go"],
  related: ["spring-physics", "stagger", "coyote-time", "spatial-flow"],
  prompt: {
    phrase: "cubic-bezier easing curve",
    pairsWith: ["spring-physics", "spatial-flow"],
  },
  demo: { renderer: "css-svg", module: "easing" },
  status: "reviewed",
};
