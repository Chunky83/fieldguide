import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "neo-brutalism",
  name: "Neo-brutalism",
  aliases: ["neubrutalism"],
  category: "visual-styles",
  tags: ["style", "bold", "outline", "brutalist UI", "chunky", "raw", "thick borders", "loud"],
  meaning:
    "Thick black outlines, flat bright colors and hard shadows with no blur. It looks bold and a little rough on purpose, the opposite of soft, polished screens.",
  useWhen: ["A brand wants to look bold, playful or handmade", "People must see at a glance what is a button"],
  avoidWhen: [
    "The product has to feel calm, formal or premium",
    "Crowded data screens, where a heavy border on everything tires the eye",
  ],
  related: ["neumorphism", "glassmorphism", "affordance", "visual-hierarchy"],
  prompt: {
    phrase: "use neo-brutalism",
    pairsWith: ["affordance", "visual-hierarchy"],
  },
  demo: { renderer: "css-svg", module: "brutal" },
  status: "reviewed",
};
