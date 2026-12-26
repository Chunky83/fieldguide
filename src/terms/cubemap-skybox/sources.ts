import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "Cubemaps",
    by: "Joey de Vries, LearnOpenGL",
    href: "https://learnopengl.com/Advanced-OpenGL/Cubemaps",
    note: "How to load six images as a cubemap and draw them as a skybox, where the direction you look in picks the spot.",
  },
  {
    title: "Applications of world projections",
    by: "Ned Greene",
    year: 1986,
    href: "https://graphicsinterface.org/proceedings/gi1986/gi1986-20/",
    note: "The paper that argues for storing a whole surrounding scene on the faces of a cube.",
  },
];
