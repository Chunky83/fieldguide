import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "cubemap-skybox",
  name: "Cubemap Skybox",
  aliases: ["skybox"],
  category: "shaders",
  tags: [
    "glsl", "environment", "cubemap", "samplerCube", "surrounds the game world", "background box",
    "faraway sky",
  ],
  meaning:
    "The sky and far scenery are all around you and never come closer. They are six square pictures, together called a cubemap, on the inside of a box around the camera. That box is the skybox, and the direction you look in picks the spot you see.",
  useWhen: ["Skies and far scenery, and the surroundings that shiny things reflect"],
  avoidWhen: ["Backgrounds that should shift as you walk past them, called parallax, or clouds that move"],
  related: ["pbr-material", "fresnel-shader", "isometric"],
  prompt: {
    phrase: "cubemap skybox",
    modelHints: ["Use gl_Position = pos.xyww so the sky stays behind everything else"],
    pairsWith: ["pbr-material", "fresnel-shader"],
  },
  demo: { renderer: "glsl-shader", module: "skybox" },
  status: "reviewed",
};
