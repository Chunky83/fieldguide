import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "Ditherpunk — The article I wish I had about monochrome image dithering",
    by: "Surma",
    year: 2021,
    href: "https://surma.dev/things/ditherpunk/",
    note: "An illustrated guide to the main kinds: random noise, Bayer patterns, blue noise and error diffusion.",
  },
  {
    title: "Joel Yliluoma's arbitrary-palette positional dithering algorithm",
    by: "Joel Yliluoma",
    year: 2011,
    href: "https://bisqwit.iki.fi/story/howto/dither/jy/",
    note: "Ordered dithering with a Bayer pattern, then three algorithms that adapt it to small, uneven palettes.",
  },
  {
    title: "PCM television bandwidth reduction using pseudo-random noise",
    by: "Lawrence G. Roberts",
    year: 1961,
    href: "https://dspace.mit.edu/handle/1721.1/153970",
    note: "The MIT thesis that added noise to pictures, so that fewer brightness levels still look smooth.",
  },
];
