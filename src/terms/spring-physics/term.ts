import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "spring-physics",
  name: "Spring Physics",
  aliases: ["spring animation"],
  category: "motion",
  tags: [
    "animation", "gesture", "interruptible", "stiffness", "damping", "bouncy", "wobbles", "overshoots",
    "settles", "feels natural",
  ],
  meaning:
    "Things move as if a metal spring pulled them into place, often with a small bounce. You set the spring, not a time: stiffness is how hard it pulls, and damping is how soon the bouncing stops. Send something back halfway, and it turns without a jump.",
  useWhen: ["Things people swipe, or drag and let go, and parts of a page that change place"],
  avoidWhen: ["The timing must be exact, like motion matched to a video, or a loading circle"],
  related: ["easing-curve", "squash-and-stretch", "coyote-time", "spatial-flow"],
  prompt: {
    phrase: "animate with a spring",
    pairsWith: ["easing-curve", "coyote-time"],
  },
  demo: { renderer: "css-svg", module: "spring" },
  status: "reviewed",
};
