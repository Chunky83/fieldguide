import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "nine-patch",
  name: "Nine-patch",
  aliases: ["9-slice", "nine slice"],
  category: "ui",
  tags: [
    "resize", "panel", "corners", "border image", "squished corners", "distorted border", "text box",
    "dialog window",
  ],
  meaning:
    "A picture for a button, a panel or a chat bubble that can grow to any size without stretching its corners. It is cut into nine parts: the four corners keep their size and shape, and only the edges and the middle stretch.",
  useWhen: ["Resizable panels, chat bubbles, buttons"],
  avoidWhen: ["Detailed textures that must not stretch"],
  related: ["bento-grid", "skeuomorphism", "rice-the-design"],
  prompt: {
    phrase: "nine-patch panel",
    modelHints: ["On a website ask for border-image-slice, in a game for a 9-slice sprite (games call their pictures sprites)"],
    pairsWith: ["bento-grid", "skeuomorphism"],
  },
  demo: { renderer: "css-svg", module: "ninepatch" },
  status: "reviewed",
};
