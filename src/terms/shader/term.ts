import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "shader",
  name: "Shader",
  aliases: ["shader program"],
  category: "shaders",
  tags: [
    "glsl", "hlsl", "vertex shader", "fragment shader", "opengl", "3d", "GPU program", "wavy water",
    "surface effects", "graphics card", "code for every pixel",
  ],
  meaning:
    "A small program that runs on the graphics card and decides how a shape looks. The vertex shader puts every corner of the shape in its place, then the fragment shader gives every pixel its color. With another shader, the same model turns from real to cartoon.",
  useWhen: [
    "Light, water, terrain, glows and other looks that a picture alone can't give",
    "Effects that change every pixel in every frame",
  ],
  avoidWhen: [
    "Looks that a ready-made material, or plain CSS on a web page, already gives you",
    "Work that isn't drawing, like layout or game rules",
  ],
  related: ["phong-attenuation", "toon-cel-shading", "fbm-terrain", "cubemap-skybox"],
  prompt: {
    phrase: "GLSL vertex and fragment shader",
    modelHints: ["Name the language: HLSL for Unity and DirectX, GLSL for OpenGL, and in a web browser GLSL for WebGL or WGSL for WebGPU"],
    pairsWith: ["phong-attenuation", "toon-cel-shading", "fbm-terrain", "cubemap-skybox"],
  },
  demo: { renderer: "glsl-shader", module: "shader" },
  status: "reviewed",
};
