import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "ambient-occlusion",
  name: "Ambient Occlusion",
  aliases: ["AO"],
  category: "shaders",
  tags: [
    "lighting", "3d", "depth", "SSAO", "baked AO", "dark corners", "where walls meet",
    "soft shadows in corners", "crevices", "looks like it floats",
  ],
  meaning:
    "Darkens creases, corners and contact points, because nearby surfaces block part of the surrounding light there. It is what makes an object sit on the ground instead of floating above it.",
  useWhen: ["Objects look like they float above the ground", "A scene lit by soft sky light needs depth"],
  avoidWhen: [
    "Direct light and its shadows already carry the scene",
    "It is turned up until every edge has a dirty halo",
  ],
  related: ["specular-occlusion", "normal-mapping", "pbr-material", "phong-attenuation"],
  prompt: {
    phrase: "add ambient occlusion",
    pairsWith: ["pbr-material", "phong-attenuation"],
  },
  demo: { renderer: "r3f-3d", module: "ao" },
  status: "reviewed",
};
