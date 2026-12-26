import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "wireframe",
  name: "Wireframe",
  aliases: ["page schematic", "screen blueprint"],
  category: "ui",
  tags: [
    "layout", "fidelity", "planning", "lo-fi mockup", "layout sketch", "rough sketch", "gray boxes",
    "content blocks",
  ],
  meaning:
    "A rough sketch of a screen that shows what goes where, before anyone picks colors or fonts. It can be plain boxes (lo-fi, short for low fidelity) or gray with real labels. Add the final colors and fonts, and it is a mockup.",
  useWhen: ["Agreeing on the layout before anyone picks colors or fonts", "Testing a flow, such as the steps of a sign-up, before it is built"],
  avoidWhen: [
    "You need to judge colors, fonts or motion",
    "The structure is already settled",
  ],
  related: ["visual-hierarchy", "skeleton-screen", "bento-grid", "affordance"],
  prompt: {
    phrase: "wireframe",
    pairsWith: ["visual-hierarchy", "bento-grid"],
  },
  demo: { renderer: "css-svg", module: "wireframe" },
  status: "reviewed",
};
