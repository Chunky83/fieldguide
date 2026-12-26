import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "sandbox",
  name: "Sandbox",
  aliases: ["playground"],
  category: "ux-flow",
  tags: ["preview", "safety", "undo", "test mode", "staging", "safe copy", "try without breaking", "practice"],
  meaning:
    "A contained copy of the real thing. You can change any setting and see the result at once, and nothing reaches the live version until you say so. Every page in this guide is a small sandbox.",
  useWhen: [
    "Learning a tool, trying settings, testing payments or imports",
    "Changes that are hard to undo once people see them",
  ],
  avoidWhen: [
    "The change is small and easy to undo",
    "People cannot tell which copy they are in",
  ],
  related: ["affordance", "wireframe", "rice-the-design"],
  prompt: { phrase: "sandbox mode", pairsWith: ["affordance", "spatial-flow"] },
  demo: { renderer: "css-svg", module: "sandbox" },
  status: "reviewed",
};
