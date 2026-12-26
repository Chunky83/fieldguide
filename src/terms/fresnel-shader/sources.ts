import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "Fresnel Effect Node",
    by: "Unity Technologies",
    href: "https://docs.unity3d.com/Packages/com.unity.shadergraph@17.0/manual/Fresnel-Effect-Node.html",
    note: "The effect, its use for rim lighting, and the one-line formula behind it.",
  },
  {
    title: "Chapter 7. Environment Mapping Techniques",
    by: "Randima Fernando and Mark J. Kilgard, The Cg Tutorial",
    year: 2003,
    href: "https://developer.nvidia.com/w/CgTutorial/cg_tutorial_chapter07.html",
    note: "Section 7.4 explains the Fresnel effect and a simple shader version of it.",
  },
];
