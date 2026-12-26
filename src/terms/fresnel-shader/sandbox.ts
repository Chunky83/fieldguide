import { choice, color, live, range, sandbox } from "@/lib/params";

export const settings = sandbox({
  params: {
    power: range("Fresnel power", {
      min: 0.5,
      max: 8,
      step: 0.1,
      initial: 3,
      hint: "Higher squeezes the glow into a thinner rim.",
    }),
    base: color("Base color", "#1d4ed8"),
    rim: color("Rim color", "#bfdbfe"),
    shape: choice("Shape", ["Sphere", "Knot", "Cube"], "Sphere", {
      view: true,
      hint: "Flat faces have one angle, so a cube hardly shows it.",
    }),
  },
  presets: {
    "Soft glow": { power: 1.4, base: "#1d4ed8", rim: "#bfdbfe" },
    "Thin rim": { power: 5, base: "#1f2937", rim: "#f9fafb" },
    "Force field": { power: 2.2, base: "#04121f", rim: "#22d3ee" },
    "Hot metal": { power: 2.6, base: "#450a0a", rim: "#fb923c" },
  },
  prompt: (_, t) =>
    live`Add a Fresnel rim effect: pow(1.0 - dot(normal, viewDir), ${t.power}) mixed into the emissive color, from a ${t.base} base to a ${t.rim} rim, with a power uniform I can tweak.`,
});
