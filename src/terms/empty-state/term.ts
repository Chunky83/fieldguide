import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "empty-state",
  name: "Empty State",
  aliases: ["blank slate", "zero state"],
  category: "ui",
  tags: [
    "content", "onboarding", "feedback", "no-data state", "nothing here yet", "no results", "blank screen",
    "first use",
  ],
  meaning:
    "What a screen shows when it has nothing to list. A good one says why it is empty, what will appear here, and the next step, if there is one.",
  useWhen: [
    "First use, before the person has made anything",
    "A search or filter finds nothing, or a list has been cleared",
  ],
  avoidWhen: [
    "The data is still loading: show a skeleton screen, not “No items”",
    "Something failed: that is an error message with a way out, not an empty state",
  ],
  related: ["skeleton-screen", "affordance", "visual-hierarchy"],
  prompt: {
    phrase: "design the empty state",
    pairsWith: ["affordance", "visual-hierarchy"],
  },
  demo: { renderer: "css-svg", module: "emptystate" },
  status: "reviewed",
};
