import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "normal-mapping",
  name: "Normal Mapping",
  aliases: ["Dot3 bump mapping"],
  category: "shaders",
  tags: [
    "lighting", "texture", "detail", "bump mapping", "normal map", "tangent-space normals", "fake bumps",
    "purple and blue picture", "brick wall",
  ],
  meaning:
    "A smooth surface seems to have dents and ridges that catch the light. A picture laid over it, the normal map, stores the normal of each spot: the direction it seems to face. The shape itself does not change, so its outline stays smooth.",
  useWhen: [
    "Fine relief such as bricks, pores, scratches or fabric, without more triangles",
    "The surface is seen from the front or from a distance",
  ],
  avoidWhen: [
    "The camera gets close at a low angle, where the flat outline gives it away",
    "The relief is so deep that it has to be part of the real shape",
  ],
  related: ["pbr-material", "ambient-occlusion", "phong-attenuation", "low-poly"],
  prompt: {
    phrase: "add a normal map",
    pairsWith: ["pbr-material", "phong-attenuation"],
  },
  demo: { renderer: "r3f-3d", module: "normalmap" },
  status: "reviewed",
};
