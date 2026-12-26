import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "phong-attenuation",
  name: "Phong + Attenuation",
  aliases: ["Phong lighting"],
  category: "shaders",
  tags: [
    "glsl", "lighting", "point light", "distance falloff", "shiny highlight", "light bulb",
    "fades far away", "diffuse", "specular",
  ],
  meaning:
    "A shape near a lamp gets a bright side and a small shiny spot, and dims as the lamp moves away. Phong lighting is the classic recipe: a faint light all over, plus the bright side, plus the shiny spot. Attenuation is the dimming with distance.",
  useWhen: [
    "Simple real time lighting and learning shading",
    "Lamps, torches and other point lights that should get dimmer with distance",
  ],
  avoidWhen: [
    "Materials that have to look real: use PBR instead",
    "Scenes with many lights, because each one adds work for every pixel",
  ],
  related: ["pbr-material", "normal-mapping", "toon-cel-shading", "fresnel-shader"],
  prompt: {
    phrase: "Phong fragment shader with attenuation",
    pairsWith: ["pbr-material", "toon-cel-shading"],
  },
  demo: { renderer: "glsl-shader", module: "phong" },
  status: "reviewed",
};
