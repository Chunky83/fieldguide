import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "Mobile Design Details: Avoid The Spinner",
    by: "Luke Wroblewski",
    year: 2013,
    href: "https://www.lukew.com/ff/1797/mobile-design-details-avoid-the-spinner",
    note: "The post that introduced skeleton screens, after spinners made an app feel slow.",
  },
  {
    title: "Skeleton Screens 101",
    by: "Samhita Tankala, Nielsen Norman Group",
    year: 2023,
    href: "https://www.nngroup.com/articles/skeleton-screens/",
    note: "The kinds of skeleton screen, and when to use one instead of a spinner or a progress bar.",
  },
  {
    title: "Optimize Cumulative Layout Shift",
    by: "Addy Osmani and Barry Pollard, web.dev",
    year: 2020,
    href: "https://web.dev/articles/optimize-cls",
    note: "Why pages jump while they load, and how keeping room for late content prevents it.",
  },
];
