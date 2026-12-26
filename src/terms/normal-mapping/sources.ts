import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "Normal Mapping",
    by: "Joey de Vries, LearnOpenGL",
    href: "https://learnopengl.com/Advanced-Lighting/Normal-Mapping",
    note: "Lights each pixel by a normal read from a texture, then shows how tangent space fits one map to any surface.",
  },
  {
    title: "Appearance-Preserving Simplification",
    by: "Jonathan Cohen, Marc Olano and Dinesh Manocha",
    year: 1998,
    href: "https://userpages.cs.umbc.edu/olano/papers/aps/",
    note: "An early paper that keeps the detail of a simplified model by storing its normals in a map.",
  },
  {
    title: "Introduction to normal maps (bump mapping)",
    by: "Unity Technologies",
    href: "https://docs.unity.com/en-us/engine/current/manual/materials-and-shaders/built-in/shader-built-in-configure-properties/standard-shader-texture-maps/material-parameter-normal-map/map",
    note: "How the colors of a normal map stand for directions, and why the surface looks flat from a very low angle.",
  },
];
