import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "Physically Based Rendering in Filament",
    by: "Romain Guy and Mathias Agopian",
    href: "https://google.github.io/filament/main/filament.html",
    note: "Its part on specular occlusion explains light leaks, a glow where no light gets in, and gives a formula.",
  },
  {
    title: "Siggraph 2014 : Moving Frostbite to Physically based rendering V3",
    by: "Sébastien Lagarde and Charles de Rousiers",
    year: 2015,
    href: "https://seblagarde.wordpress.com/2015/07/14/siggraph-2014-moving-frostbite-to-physically-based-rendering/",
    note: "Links the Frostbite course notes, whose section 4.10 gives a short formula for specular occlusion.",
  },
];
