import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "pbr-material",
  name: "PBR Material",
  aliases: ["physically based rendering"],
  category: "shaders",
  tags: [
    "3d", "material", "lighting", "metallic-roughness", "metalness", "realistic metal", "gold",
    "shiny or rough",
  ],
  meaning:
    "Physically based rendering describes a surface by a few properties modeled on real materials, like base color, roughness and metalness, so it looks right under any light.",
  useWhen: ["Product views and realistic assets"],
  avoidWhen: ["Toon or flat stylized shading"],
  related: ["fresnel-shader", "normal-mapping", "ambient-occlusion", "skeuomorphism"],
  prompt: {
    phrase: "PBR material",
    pairsWith: ["fresnel-shader", "cubemap-skybox"],
  },
  demo: { renderer: "r3f-3d", module: "pbr" },
  status: "reviewed",
};
