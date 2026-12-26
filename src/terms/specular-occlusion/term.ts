import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "specular-occlusion",
  name: "Specular Occlusion",
  aliases: ["specular AO", "reflection occlusion"],
  category: "shaders",
  tags: [
    "glsl", "reflections", "ambient occlusion", "pbr", "glowing cracks", "crevices", "cavities",
    "too bright inside",
  ],
  meaning:
    "Grooves in shiny things stop glowing with light that cannot get in. Ambient occlusion darkens soft light in corners, the same from every angle. Specular occlusion darkens reflections, so it also depends on your viewing angle and how smooth the surface is.",
  useWhen: [
    "Creases glow on shiny or metal things that reflect an environment map, a picture of their surroundings",
    "You have ambient occlusion already and want reflections to respect it",
  ],
  avoidWhen: [
    "Shiny things that should mirror bright neighbors: it can only darken, so use ray tracing there",
    "Highlights of direct lights, which need shadows instead",
    "Occlusion that reaches across a whole room: the walls block everything, so reflections turn black",
  ],
  related: ["ambient-occlusion", "pbr-material", "fresnel-shader", "cubemap-skybox"],
  prompt: {
    phrase: "specular occlusion",
    modelHints: [
      "Say which roughness the formula takes: this one takes the roughness squared, and with the plain value a surface counts as rougher than it is",
      "Three.js already does this for a PBR material with an ambient occlusion texture, its aoMap, but counts roughness and bounced light differently, so its numbers differ",
    ],
    pairsWith: ["ambient-occlusion", "pbr-material", "cubemap-skybox"],
  },
  demo: { renderer: "glsl-shader", module: "specocc" },
  status: "reviewed",
};
