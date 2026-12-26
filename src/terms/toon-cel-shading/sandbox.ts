import { choice, color, live, range, sandbox } from "@/lib/params";

export const settings = sandbox({
  params: {
    layers: range("Light layers", {
      min: 2,
      max: 6,
      step: 1,
      initial: 3,
      hint: "How many flat shades you get, from shadow to full light.",
    }),
    rim: range("Rim threshold", {
      min: 0.3,
      max: 0.95,
      step: 0.01,
      initial: 0.7,
      hint: "Higher makes the outline glow thinner.",
    }),
    angle: range("Light angle", { min: 0, max: 360, step: 5, initial: 40, unit: "°" }),
    base: color("Base color", "#c84a32"),
    shape: choice("Shape", ["Knot", "Monkey", "Pill"], "Knot", { view: true }),
  },
  presets: {
    "Two-tone": { layers: 2, rim: 0.9, angle: 40, base: "#c84a32" },
    "Comic book": { layers: 4, rim: 0.7, angle: 60, base: "#e0a100" },
    "Neon rim": { layers: 3, rim: 0.45, angle: 200, base: "#7c3aed" },
  },
  prompt: (v, t) => {
    const [layers, brightest] = [`${v.layers}.0`, `${v.layers - 1}.0`];
    return live`Write a toon shader in GLSL: snap the diffuse term to ${t.layers} flat shades with min(floor(ndl * ${layers}), ${brightest}) / ${brightest}, add a stepped specular highlight on the lit side only, add a rim light where 1.0 - dot(V, N) passes ${t.rim}, then apply gamma correction. Use a ${t.base} base color and a light at ${t.angle}.`;
  },
});
