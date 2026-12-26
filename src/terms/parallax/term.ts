import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "parallax",
  name: "Parallax",
  aliases: ["parallax scrolling"],
  category: "motion",
  tags: ["motion", "depth", "layers", "depth layers", "multiplane", "background moves slower", "side scroller"],
  meaning:
    "As you scroll or move the view, things in front slide by fast and things at the back move slowly, as seen from a train window. The picture is split into layers with different speeds, and your eye sees the difference as depth.",
  useWhen: [
    "A flat scene should feel deep: game backgrounds, big pictures at the top of a page, cards that tilt",
    "The movement follows the person's own scroll or pointer",
  ],
  avoidWhen: [
    "Text that people need to read rides on a moving layer",
    "People have set their device to reduced motion: this movement can make them dizzy or sick",
  ],
  related: ["isometric", "spatial-flow", "easing-curve"],
  prompt: { phrase: "add parallax", pairsWith: ["isometric", "easing-curve"] },
  demo: { renderer: "css-svg", module: "parallax" },
  status: "reviewed",
};
