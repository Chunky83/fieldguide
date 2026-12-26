import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "<easing-function>",
    by: "MDN contributors",
    href: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/easing-function",
    note: "Each kind of CSS easing with its curve, what ease-out means, and an example to compare them.",
  },
  {
    title: "CSS Easing Functions Level 1",
    by: "Brian Birtles, Dean Jackson and Matt Rakow, W3C",
    href: "https://www.w3.org/TR/css-easing-1/",
    note: "The official definition of easing on the web, with cubic-bezier() and ease-out, the names that code uses.",
  },
  {
    title: "Robert Penner's Easing Functions",
    by: "Robert Penner",
    href: "https://robertpenner.com/easing/",
    note: "Home of the widely copied easing equations, with a free book chapter that explains them.",
  },
];
