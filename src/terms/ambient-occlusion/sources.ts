import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "SSAO",
    by: "Joey de Vries, LearnOpenGL",
    href: "https://learnopengl.com/Advanced-Lighting/SSAO",
    note: "Why creases and corners darken, then SSAO, the fast kind for games, worked out only from what is on screen.",
  },
  {
    title: "Chapter 17. Ambient Occlusion",
    by: "Matt Pharr and Simon Green, GPU Gems",
    year: 2004,
    href: "https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-17-ambient-occlusion",
    note: "A free book chapter on working out occlusion ahead of time, with credit to the film work behind it.",
  },
];
