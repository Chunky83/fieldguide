import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "True Lies Of Optimistic User Interfaces",
    by: "Denys Mishunov, Smashing Magazine",
    year: 2016,
    href: "https://www.smashingmagazine.com/2016/11/true-lies-of-optimistic-user-interfaces/",
    note: "Why showing success early feels right, and how to step back when a request fails.",
  },
  {
    title: "useOptimistic",
    by: "React",
    href: "https://react.dev/reference/react/useOptimistic",
    note: "Ready-made code that shows a result before the work is done, with an example that recovers from errors.",
  },
  {
    title: "7 Principles of Rich Web Applications",
    by: "Guillermo Rauch",
    year: 2014,
    href: "https://rauchg.com/2014/7-principles-of-rich-web-applications",
    note: "Principle two of seven: react to a click before the server replies, but not for a payment or a logout.",
  },
];
