import { choice, live, range, sandbox, text, toggle } from "@/lib/params";

export const settings = sandbox({
  params: {
    headline: text("Headline text", "Launch week", { maxLength: 32 }),
    scale: range("Headline size", {
      min: 1,
      max: 2.4,
      step: 0.1,
      initial: 1.6,
      unit: "x",
      hint: "Compared with the body text.",
    }),
    weight: range("Headline weight", { min: 400, max: 700, step: 100, initial: 600 }),
    support: choice("Supporting text", ["Full", "Softer", "Muted"], "Muted", {
      hint: "Even Muted has enough contrast to read, at least 4.5 to 1.",
    }),
    single: toggle("One main button", true, { hint: "Off gives both buttons the same color." }),
    squint: toggle("Squint test", false, { view: true, hint: "Blurs the detail so only the order is left." }),
  },
  presets: {
    "Clear leader": { scale: 1.8, weight: 700, support: "Muted", single: true },
    "Everything shouts": { scale: 1.2, weight: 700, support: "Full", single: false },
    "Nothing leads": { scale: 1, weight: 400, support: "Full", single: false },
  },
  prompt: (v, t) => {
    const support = {
      Full: live`supporting text at ${"full strength"}`,
      Softer: live`a ${"slightly softer"} secondary tier`,
      Muted: live`a clear secondary tier, ${"muted"} metadata`,
    }[v.support];
    const action = v.single ? "a single high-contrast primary action" : "two actions of equal weight";
    return live`Strengthen the visual hierarchy: make “${v.headline || "the headline"}” the one dominant headline at ${t.scale} the body size and weight ${t.weight}, with ${support} and ${action}. It should pass the squint test.`;
  },
});
