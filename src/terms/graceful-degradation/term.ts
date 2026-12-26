import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "graceful-degradation",
  name: "Graceful Degradation",
  aliases: ["fail soft"],
  category: "ux-flow",
  tags: [
    "fallback", "plan b", "fault tolerance", "failover", "degraded mode", "fail safe", "progressive enhancement",
    "error handling", "something broke", "outage", "offline", "still works",
  ],
  meaning:
    "When one part breaks, the rest carries on in a simpler way instead of stopping. You lose the extras, but you can still do the main thing you came for.",
  useWhen: [
    "The broken part is an extra: a shop can lose its “You may also like” list and still sell",
    "Stopping would leave people stuck, or they come with old phones and a weak signal",
  ],
  avoidWhen: [
    "Carrying on could hurt someone, or people could believe something wrong, like an old price",
    "It has to happen fully or not at all, like a payment",
  ],
  related: ["empty-state", "skeleton-screen", "optimistic-ui"],
  prompt: {
    phrase: "use graceful degradation",
    pairsWith: ["empty-state", "skeleton-screen"],
  },
  demo: { renderer: "css-svg", module: "degradation" },
  illustration: "degradation-drawing",
  status: "reviewed",
};
