import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "skeleton-screen",
  name: "Skeleton Screen",
  aliases: ["skeleton loader"],
  category: "ui",
  tags: [
    "loading", "layout", "perceived speed", "shimmer", "content placeholder", "gray boxes while loading",
    "grey placeholders", "fake content",
  ],
  meaning:
    "Gray shapes in the layout of the content, shown while it loads. The page keeps its shape, so nothing jumps when the real content arrives.",
  useWhen: [
    "Content takes longer than a moment, and you know its layout",
    "Lists, cards and feeds that fill in piece by piece",
  ],
  avoidWhen: [
    "The wait is under a second: show nothing",
    "You cannot predict the layout, or the wait is for a task such as an upload: use a spinner or a progress bar",
  ],
  related: ["wireframe", "empty-state", "optimistic-ui", "visual-hierarchy"],
  prompt: {
    phrase: "show a skeleton screen while it loads",
    pairsWith: ["wireframe", "visual-hierarchy"],
  },
  demo: { renderer: "css-svg", module: "skeleton" },
  status: "reviewed",
};
