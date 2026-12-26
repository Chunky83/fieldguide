import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "Fractal Brownian Motion",
    by: "Patricio Gonzalez Vivo and Jen Lowe, The Book of Shaders",
    year: 2015,
    href: "https://thebookofshaders.com/13/",
    note: "A gentle, interactive chapter on octaves of noise: how much finer (lacunarity) and lower (gain) each gets.",
  },
  {
    title: "value noise derivatives",
    by: "Inigo Quilez",
    year: 2008,
    href: "https://iquilezles.org/articles/morenoise/",
    note: "Builds terrain from octaves of value noise, with code, and uses its slope to tell which way the ground faces.",
  },
  {
    title: "fBM",
    by: "Inigo Quilez",
    year: 2019,
    href: "https://iquilezles.org/articles/fbm/",
    note: "Where the name comes from, how octaves add up, and why halving their height each time suits mountains.",
  },
];
