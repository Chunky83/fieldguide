import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "input-buffering",
  name: "Input Buffering",
  aliases: ["input queue"],
  category: "ux-flow",
  tags: [
    "game feel", "timing", "forgiveness", "jump buffering", "buffer window", "early jump",
    "remembered press", "ignored button", "before landing",
  ],
  meaning:
    "A press that comes a moment too early still counts. The game remembers it for a short time and acts on it as soon as it can, such as a jump pressed just before landing.",
  useWhen: [
    "An action is only possible at an exact moment, such as landing or the end of an attack",
    "Players say the controls eat their presses",
  ],
  avoidWhen: [
    "The window is so long that an old press fires as a surprise",
    "A remembered press could do harm, such as paying or deleting twice",
  ],
  related: ["coyote-time", "affordance", "spring-physics"],
  prompt: {
    phrase: "add input buffering",
    pairsWith: ["coyote-time"],
  },
  demo: { renderer: "canvas-2d", module: "inputbuffer" },
  status: "reviewed",
};
