import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "Bloom",
    by: "Joey de Vries, LearnOpenGL",
    href: "https://learnopengl.com/Advanced-Lighting/Bloom",
    note: "Step by step: take the bright parts, soften them with a Gaussian blur, and blend them back.",
  },
  {
    title: "Chapter 21. Real-Time Glow",
    by: "Greg James and John O'Rorke, GPU Gems",
    year: 2004,
    href: "https://developer.nvidia.com/gpugems/gpugems/part-iv-image-processing/chapter-21-real-time-glow",
    note: "A free book chapter on glow in games: draw the glowing parts, blur them cheaply, add them back.",
  },
  {
    title: "Physically-based glare effects for digital images",
    by: "Greg Spencer, Peter Shirley, Kurt Zimmerman and Donald P. Greenberg",
    year: 1995,
    href: "https://history.siggraph.org/learning/physically-based-glare-effects-for-digital-images-by-spencer-shirley-zimmerman-and-greenberg/",
    note: "The abstract of a paper on why the eye sees bloom around bright lights and how to add it to images.",
  },
];
