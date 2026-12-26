import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "isometric",
  name: "Isometric",
  aliases: ["isometric projection"],
  category: "art-styles",
  tags: [
    "projection", "games", "diagrams", "axonometric", "orthographic", "iso", "tilted view from above",
    "city builder", "strategy game", "diamond tiles", "parallel lines",
  ],
  meaning:
    "3D objects seen from above and from a corner, as in many diagrams and games. Nothing gets smaller with distance: a block at the back is as big as one in front. Upright edges stay upright and the others slant at 30 degrees, or a bit less.",
  useWhen: ["Diagrams, game scenes, pictures that show what a product does"],
  avoidWhen: ["Real depth or perspective matters"],
  related: ["low-poly", "voxel", "bento-grid", "spatial-flow"],
  prompt: {
    phrase: "isometric projection",
    pairsWith: ["low-poly", "bento-grid"],
  },
  demo: { renderer: "r3f-3d", module: "iso" },
  status: "reviewed",
};
