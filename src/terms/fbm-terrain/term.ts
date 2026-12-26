import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "fbm-terrain",
  name: "fBm Terrain (Fractal Brownian Motion)",
  aliases: ["fractional Brownian motion", "fractal noise"],
  category: "shaders",
  tags: [
    "glsl", "noise", "terrain", "value noise terrain", "random mountains", "landscape", "amplitude",
    "frequency",
  ],
  meaning:
    "Hills that look natural, though nobody shaped them by hand. fBm adds up layers of noise, meaning smooth random bumps, and each layer, or octave, is finer and lower than the one before. The sum lifts the ground and sets its color, from deep water up to snow.",
  useWhen: ["Procedural terrain, clouds, rough natural surfaces"],
  avoidWhen: [
    "Shapes that must come out exactly as you planned them",
    "Weak devices, where many octaves at every point of the ground cost too much",
  ],
  related: ["phong-attenuation", "toon-cel-shading", "dithering"],
  prompt: {
    phrase: "GLSL fBm terrain shader",
    pairsWith: ["phong-attenuation", "toon-cel-shading"],
  },
  demo: { renderer: "glsl-shader", module: "fbm" },
  status: "reviewed",
};
