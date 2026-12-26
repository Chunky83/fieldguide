import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "optimistic-ui",
  name: "Optimistic UI",
  aliases: ["optimistic update"],
  category: "ux-flow",
  tags: [
    "feedback", "latency", "state", "instant feedback", "like button", "feels instant",
    "before the server answers", "undo if it fails",
  ],
  meaning:
    "The interface shows the result of an action at once, before the server has answered. If the server says no, it takes the change back and says why.",
  useWhen: [
    "The action almost always works: a like, a check mark, a rename, moving an item in a list",
    "A wait of even half a second would make the app feel slow",
  ],
  avoidWhen: [
    "Failure is common or costly: payments, bookings, anything sent to other people",
    "The change cannot be cleanly taken back on screen when it fails",
  ],
  related: ["skeleton-screen", "affordance", "spatial-flow"],
  prompt: {
    phrase: "make the update optimistic",
    pairsWith: ["affordance"],
  },
  demo: { renderer: "css-svg", module: "optimistic" },
  status: "reviewed",
};
