import { color, live, range, sandbox, text, toggle } from "@/lib/params";

export const settings = sandbox({
  params: {
    label: text("Button text", "Buy now", { maxLength: 18 }),
    fill: color("Button color", "#2563eb"),
    radius: range("Corner radius", { min: 0, max: 24, step: 1, initial: 8, unit: "px" }),
    padding: range("Side padding", { min: 8, max: 40, step: 2, initial: 18, unit: "px" }),
    isolated: toggle("Isolated", true, {
      hint: "The wall around the sandbox. Turn it off and watch the live site.",
    }),
  },
  presets: {
    "Friendly pill": { label: "Get yours", fill: "#15803d", radius: 24, padding: 28 },
    "Sharp and dark": { label: "Buy now", fill: "#111827", radius: 0, padding: 22 },
    "Risky idea": { label: "BUY!!!", fill: "#dc2626", radius: 3, padding: 40 },
  },
  prompt: (v, t) => {
    const rules = v.isolated
      ? live`${"Edit a private copy with sample data"}, show the result at once, and ${"change the live version only when I press Publish"}. Add a Reset that puts the copy back.`
      : live`${"Apply every edit straight to the live version"}, ${"with no private copy and no Publish step"}. Warn me that visitors will see half-finished work.`;
    return live`Build a sandbox where I can try changes to the button: text “${v.label || "Button"}”, color ${t.fill}, ${t.radius} corners and ${t.padding} side padding. ${rules}`;
  },
});
