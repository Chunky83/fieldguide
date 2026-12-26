import type { TermSource } from "@/types/fieldguide";

export const term: TermSource = {
  id: "rice-the-design",
  name: "Rice the Design",
  aliases: ["ricing"],
  category: "ui",
  tags: [
    "theme", "terminal", "tokens", "theme tokens", "custom palette", "customize", "desktop look", "glyphs",
    "show off",
  ],
  meaning:
    "Restyle a plain tool until it feels like your own: its colors, borders, symbols, even the line that shows its status. Often it is a terminal, the window where you type commands. Linux users call this ricing.",
  useWhen: ["Developer tools that should have personality"],
  avoidWhen: [
    "The text gets hard to read, or the look falls apart in other people's terminals",
    "The word could offend: it goes back to an insult for Japanese cars, so say custom theme instead",
  ],
  related: ["visual-hierarchy", "nine-patch", "skeuomorphism"],
  prompt: {
    phrase: "rice the terminal UI",
    pairsWith: ["visual-hierarchy", "nine-patch"],
  },
  demo: { renderer: "css-svg", module: "rice" },
  status: "reviewed",
};
