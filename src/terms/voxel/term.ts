import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "voxel",
  name: "Voxel",
  aliases: ["3D pixel"],
  category: "art-styles",
  tags: ["style", "3d", "grid", "voxel art", "blocky", "cubes", "building blocks", "minecraft"],
  meaning:
    "In voxel art, things look built from small cubes, like toy blocks. Each cube shows one voxel, the 3D version of a pixel: a single cell of a grid that has depth too. The finer the grid, the less blocky it looks.",
  useWhen: ["A playful, toy-like or retro 3D look", "Worlds that people dig, build or break block by block"],
  avoidWhen: [
    "Smooth curves or thin details matter",
    "The cubes get too small to see: then use an ordinary 3D model, a mesh of triangles",
  ],
  related: ["low-poly", "pixel-art", "isometric"],
  prompt: {
    phrase: "build it from voxels",
    pairsWith: ["isometric", "low-poly"],
  },
  demo: { renderer: "r3f-3d", module: "voxel" },
  status: "reviewed",
};
