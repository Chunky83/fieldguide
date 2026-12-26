import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "coyote-time",
  name: "Coyote Time",
  aliases: ["grace period"],
  category: "ux-flow",
  tags: [
    "timing", "games", "forgiveness", "input forgiveness", "late jump", "platformer", "cliff",
    "falling off the edge", "feels unfair",
  ],
  meaning:
    "In a game you run off a ledge, press jump a moment too late, and still jump. That short extra time is named for the cartoon coyote who hangs in the air before he falls. Input buffering is the other side: it remembers a press that comes too early.",
  useWhen: ["Jumps in a game, menus that open on hover, drag and drop"],
  avoidWhen: ["Security checks or anything unsafe when late"],
  related: ["input-buffering", "affordance", "spatial-flow", "spring-physics"],
  prompt: {
    phrase: "coyote time",
    pairsWith: ["spring-physics", "easing-curve"],
  },
  demo: { renderer: "canvas-2d", module: "coyote" },
  status: "reviewed",
};
