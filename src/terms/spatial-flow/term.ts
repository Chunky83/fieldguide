import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "spatial-flow",
  name: "Spatial Flow",
  aliases: ["spatial consistency"],
  category: "ux-flow",
  tags: [
    "navigation", "depth", "mobile", "spatial navigation", "depth navigation", "slides in", "going back",
    "getting lost in an app", "same direction", "page change",
  ],
  meaning:
    "Moving between screens feels like moving through one real space, so you do not lose your place. Open something, and the new screen comes to the front while the old one moves behind it. Go back, and the same move runs in reverse.",
  useWhen: ["Phone and headset apps, and any path from a list to an item and deeper (a drill-down)"],
  avoidWhen: ["Switching often between screens on the same level, like tabs"],
  related: ["spring-physics", "easing-curve", "parallax", "affordance"],
  prompt: {
    phrase: "spatial flow",
    pairsWith: ["spring-physics", "easing-curve"],
  },
  demo: { renderer: "css-svg", module: "spatial" },
  status: "reviewed",
};
