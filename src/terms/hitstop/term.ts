import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "hitstop",
  name: "Hitstop",
  aliases: ["hitlag", "hit pause", "hit freeze"],
  category: "ux-flow",
  tags: [
    "game feel", "games", "freeze frame", "impact freeze", "blockstop", "hitstun", "slow motion", "punch",
    "sword", "hits feel weak", "heavy hit", "weight",
  ],
  meaning:
    "In a game, the action stops for a tiny moment when something is hit, then goes on. That short stop makes the hit feel heavy.",
  useWhen: [
    "A hit should feel heavy: a punch, a sword, a crash, a hard landing",
    "Players cannot tell whether they hit, or small and big hits feel the same",
  ],
  avoidWhen: [
    "There are many hits every second, or one swing hits a whole crowd: the game would stutter",
    "Several people play at once: whoever stands still is easy to hit",
  ],
  related: ["impact-frame", "squash-and-stretch", "input-buffering", "coyote-time"],
  prompt: {
    phrase: "add hitstop to the hits",
    pairsWith: ["impact-frame", "input-buffering"],
  },
  demo: { renderer: "css-svg", module: "hitstop" },
  illustration: "hitstop-drawing",
  status: "reviewed",
};
