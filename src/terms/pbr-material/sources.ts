import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "Theory",
    by: "Joey de Vries, LearnOpenGL",
    href: "https://learnopengl.com/PBR/Theory",
    note: "The ideas behind PBR step by step, then the textures for base color (albedo), metalness and roughness.",
  },
  {
    title: "SIGGRAPH 2012 Course: Practical Physically Based Shading in Film and Game Production",
    by: "Stephen Hill and Stephen McAuley, organizers",
    year: 2012,
    href: "https://blog.selfshadow.com/publications/s2012-shading-course/",
    note: "Free course notes: Brent Burley's Disney talk lays out a model with base color, metallic and roughness.",
  },
  {
    title: "Physically Based Rendering in glTF",
    by: "The Khronos Group",
    href: "https://www.khronos.org/gltf/pbr",
    note: "What base color, metallic, roughness and further properties do in the glTF 3D file format.",
  },
];
