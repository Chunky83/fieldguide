import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "information-scent",
  name: "Information Scent",
  aliases: ["scent of information"],
  category: "ux-flow",
  tags: [
    "scent trail", "trigger words", "link text", "information foraging", "clickbait", "menu names", "labels",
    "navigation", "wrong link", "cannot find", "learn more", "findability",
  ],
  meaning:
    "How strongly a link or a sign hints that the thing you want is behind it. People tend to follow the strongest hint, a bit like a dog follows a smell to food.",
  useWhen: [
    "You name links, buttons or menu items, or several links all say “Learn more”",
    "People keep going back, or give up and use the search",
  ],
  avoidWhen: [
    "The page behind the link does not keep the promise: fix that page first",
    "You have not decided yet who the link is for, and what that person came to do",
  ],
  related: ["visual-hierarchy", "progressive-disclosure", "wireframe"],
  prompt: {
    phrase: "give the links a strong information scent",
    pairsWith: ["visual-hierarchy", "progressive-disclosure"],
  },
  demo: { renderer: "css-svg", module: "scent" },
  illustration: "scent-drawing",
  status: "reviewed",
};
