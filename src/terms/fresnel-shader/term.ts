import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "fresnel-shader",
  name: "Fresnel Shader",
  aliases: ["Fresnel effect"],
  category: "shaders",
  tags: [
    "glsl", "rim", "glass", "rim light", "glowing outline", "glowing edges", "shinier from the side",
    "holographic",
  ],
  meaning:
    "A shape glows at its rim and stays plain where it faces you, like a force field or a hologram. The more the surface turns away from you, the stronger the glow. Water does the same with reflections: a lake is clear at your feet and a mirror far out.",
  useWhen: ["Rim glows, glass, water, force fields"],
  avoidWhen: ["Flat 2D UI, where nothing turns away from you"],
  related: ["pbr-material", "bloom", "dithering", "glassmorphism"],
  prompt: {
    phrase: "Fresnel rim effect",
    modelHints: ["For a shader in GLSL, give the formula of the glow: pow(1.0 - dot(n, v), p), where p is the Fresnel power"],
    pairsWith: ["pbr-material", "glassmorphism"],
  },
  demo: { renderer: "glsl-shader", module: "fresnel" },
  status: "reviewed",
};
