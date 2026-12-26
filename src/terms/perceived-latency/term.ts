import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "perceived-latency",
  name: "Perceived Latency",
  aliases: ["perceived waiting time"],
  category: "ux-flow",
  tags: [
    "perceived performance", "perceived speed", "loading", "loading time", "response time", "waiting", "wait",
    "feels slow", "spinner", "progress bar", "too long",
  ],
  meaning:
    "How long a wait feels. What you see and do in the meantime can make it feel shorter or longer than it really is. Latency is another word for the wait.",
  useWhen: [
    "The wait cannot get shorter: a slow connection, a big file, a computer far away",
    "A press needs longer than a second to show its result",
  ],
  avoidWhen: [
    "You can still cut the real wait: do that first",
    "It would hide a failure: take the waiting sign away once nothing is working behind it",
  ],
  related: ["skeleton-screen", "optimistic-ui", "easing-curve"],
  prompt: {
    phrase: "lower the perceived latency",
    pairsWith: ["skeleton-screen", "optimistic-ui"],
  },
  demo: { renderer: "css-svg", module: "latency" },
  illustration: "latency-drawing",
  status: "reviewed",
};
