import { choice, color, live, range, sandbox } from "@/lib/params";
import { describeMaterial } from "./model";

export const settings = sandbox({
  params: {
    base: color("Base color", "#2563eb"),
    roughness: range("Roughness", {
      min: 0,
      max: 1,
      step: 0.01,
      initial: 0.35,
      hint: "0 is a mirror, 1 is chalk.",
    }),
    metalness: range("Metalness", {
      min: 0,
      max: 1,
      step: 0.01,
      initial: 0.9,
      hint: "Metal tints its reflections. Plastic leaves them as they are.",
    }),
    shape: choice("Shape", ["Sphere", "Knot", "Cube"], "Sphere", { view: true }),
  },
  presets: {
    Chrome: { base: "#d7dce3", roughness: 0.04, metalness: 1 },
    "Brushed gold": { base: "#d9a441", roughness: 0.55, metalness: 1 },
    "Toy plastic": { base: "#dc2626", roughness: 0.12, metalness: 0 },
    "Matte clay": { base: "#c2714f", roughness: 0.95, metalness: 0 },
  },
  prompt: (v, t) =>
    live`Use a PBR material: base color ${t.base}, roughness ${t.roughness}, metalness ${t.metalness}, lit by an HDRI environment map. It should read as ${describeMaterial(v.roughness, v.metalness)}.`,
});
