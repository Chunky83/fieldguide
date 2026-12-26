import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "affordance",
  name: "Affordance",
  aliases: ["action possibility"],
  category: "ux-flow",
  tags: ["interaction", "buttons", "cues", "pressable", "clickable", "draggable", "looks like a button"],
  meaning:
    "What you can really do with a thing, such as click it, drag it or edit it. The cues that show it, like a shadow, a border or a cursor that turns into a hand, are called signifiers. Without them the action still works, but people may miss it.",
  useWhen: ["Main buttons, handles you can drag, on/off switches (toggles)"],
  avoidWhen: ["Decorating static items so they look clickable"],
  related: ["visual-hierarchy", "progressive-disclosure", "skeuomorphism", "coyote-time"],
  prompt: {
    phrase: "affordances with clear signifiers",
    pairsWith: ["visual-hierarchy", "skeuomorphism"],
  },
  demo: { renderer: "css-svg", module: "affordance" },
  status: "reviewed",
};
