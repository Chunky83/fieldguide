import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "bento-grid",
  name: "Bento Grid",
  aliases: ["bento"],
  category: "ui",
  tags: ["layout", "dashboard", "tiles", "modular tiles", "boxes of different sizes", "cards", "lunch box"],
  meaning:
    "A modular layout of rounded tiles in mixed sizes, each holding one idea, packed tightly like a bento box.",
  useWhen: ["Feature overviews and dashboards"],
  avoidWhen: ["Long texts that people read from start to finish", "Dense data tables"],
  related: ["visual-hierarchy", "glassmorphism", "nine-patch"],
  prompt: {
    phrase: "bento grid",
    pairsWith: ["visual-hierarchy", "glassmorphism"],
  },
  demo: { renderer: "css-svg", module: "bento" },
  status: "reviewed",
};
