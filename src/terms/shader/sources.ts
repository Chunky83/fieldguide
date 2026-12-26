import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "GLSL shaders",
    by: "MDN contributors",
    href: "https://developer.mozilla.org/en-US/docs/Games/Techniques/3D_on_the_web/GLSL_Shaders",
    note: "A beginner's walkthrough that writes a vertex and a fragment shader and puts them on a cube.",
  },
  {
    title: "Shade trees",
    by: "Robert L. Cook",
    year: 1984,
    href: "https://dl.acm.org/doi/10.1145/800031.808602",
    note: "Builds each surface's shading from a tree of small steps instead of one fixed formula for all surfaces.",
  },
  {
    title: "Shader",
    by: "OpenGL Wiki, The Khronos Group",
    href: "https://wikis.khronos.org/opengl/Shader",
    note: "Defines a shader as the program for one stage, or step, of the graphics card's work, and lists the stages.",
  },
];
