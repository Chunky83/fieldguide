import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "Basic Lighting",
    by: "Joey de Vries, LearnOpenGL",
    href: "https://learnopengl.com/Lighting/Basic-Lighting",
    note: "Builds Phong lighting: a faint light all over (ambient), a bright side (diffuse) and a shiny spot (specular).",
  },
  {
    title: "Light casters",
    by: "Joey de Vries, LearnOpenGL",
    href: "https://learnopengl.com/Lighting/Light-casters",
    note: "The falloff of a point light with the constant, linear and quadratic formula, and the shader code.",
  },
  {
    title: "Illumination for computer generated pictures",
    by: "Bui Tuong Phong",
    year: 1975,
    href: "https://dl.acm.org/doi/10.1145/360825.360839",
    note: "The paper behind the Phong model: diffuse light plus a highlight that depends on the view.",
  },
];
