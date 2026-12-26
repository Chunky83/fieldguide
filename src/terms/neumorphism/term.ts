import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "neumorphism",
  name: "Neumorphism",
  aliases: ["soft UI", "neomorphism"],
  category: "visual-styles",
  tags: ["style", "shadow", "depth", "soft buttons", "puffy", "raised"],
  meaning:
    "Buttons and panels look softly pushed out of the background or pressed into it. They have the same color as the background, so two soft shadows draw their shape: one lighter and one darker than the background, on opposite sides.",
  useWhen: [
    "A few buttons and sliders that should look calm and soft to the touch",
    "Panels that work like a real device: music players, thermostats, dials",
  ],
  avoidWhen: [
    "People must find the buttons fast: their edges are faint by design",
    "Crowded screens, or text on the soft shapes without enough contrast",
  ],
  related: ["skeuomorphism", "glassmorphism", "neo-brutalism", "affordance"],
  prompt: {
    phrase: "use neumorphism",
    pairsWith: ["skeuomorphism", "affordance"],
  },
  demo: { renderer: "css-svg", module: "neumorph" },
  status: "reviewed",
};
