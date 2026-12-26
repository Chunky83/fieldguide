import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "impact-frame",
  name: "Impact Frame",
  aliases: [],
  category: "motion",
  tags: [
    "shock frame", "manga flash", "inverted frame", "white flash", "hit flash", "smear frame", "anime hit",
    "black and white flash", "speed lines", "punch", "impact", "game feel",
  ],
  meaning:
    "In a cartoon or a game, one drawing that looks very different from all the others, often plain black and white. It flashes for a tiny moment when something is hit. It is gone at once, but you feel it.",
  useWhen: [
    "One big moment should feel strong: a final blow, a goal, a sale",
    "The motion is right, and the hit still feels soft",
  ],
  avoidWhen: [
    "Every hit gets one: soon nobody feels any of them",
    "Flashes would come more than three times in a second, or the viewer asked for less motion: flashing can start a seizure",
  ],
  related: ["hitstop", "squash-and-stretch", "easing-curve", "halftone"],
  prompt: {
    phrase: "add an impact frame when it lands",
    pairsWith: ["hitstop", "squash-and-stretch"],
  },
  demo: { renderer: "css-svg", module: "impact-frame" },
  illustration: "impact-frame-drawing",
  status: "reviewed",
};
