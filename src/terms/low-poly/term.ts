import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "low-poly",
  name: "Low Poly",
  aliases: [],
  category: "art-styles",
  tags: ["lowpoly", "triangles", "flat shading", "stylized", "faceted", "simple 3D shapes", "early 3D games", "chunky models"],
  meaning:
    "Pictures and 3D shapes that look cut like a diamond or folded from paper. They are built from a small number of flat triangles, each in a single color, so every edge shows. Poly is short for polygon, a flat shape with straight sides.",
  useWhen: ["Scenes that should not look real, and big backgrounds at the top of a page"],
  avoidWhen: ["Faces, fine detail, text"],
  related: ["isometric", "voxel", "dithering", "pbr-material"],
  prompt: {
    phrase: "low poly style",
    pairsWith: ["isometric", "dithering"],
  },
  demo: { renderer: "r3f-3d", module: "lowpoly" },
  status: "reviewed",
};
