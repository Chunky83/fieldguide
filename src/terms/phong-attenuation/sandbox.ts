import { choice, live, range, sandbox, toggle } from "@/lib/params";

export const settings = sandbox({
  params: {
    distance: range("Light distance", { min: 2, max: 12, step: 0.1, initial: 4 }),
    constant: range("Constant", {
      min: 0.1,
      max: 2,
      step: 0.05,
      initial: 1,
      hint: "Dims the light most near the lamp. Below 1 it brightens it.",
    }),
    linear: range("Linear", {
      min: 0,
      max: 0.4,
      step: 0.01,
      initial: 0.09,
      hint: "Dims it steadily with distance.",
    }),
    quadratic: range("Quadratic", {
      min: 0,
      max: 0.2,
      step: 0.001,
      initial: 0.032,
      hint: "Barely matters up close, takes over far away.",
    }),
    shininess: range("Shininess", { min: 2, max: 128, step: 2, initial: 32 }),
    shape: choice("Shape", ["Sphere", "Monkey", "Pill"], "Sphere", { view: true }),
    orbit: toggle("Orbit the light", true, { view: true }),
  },
  presets: {
    "Short reach": { constant: 1, linear: 0.22, quadratic: 0.2 },
    "Medium reach": { constant: 1, linear: 0.09, quadratic: 0.032 },
    "Long reach": { constant: 1, linear: 0.04, quadratic: 0.008 },
    "No falloff": { constant: 1, linear: 0, quadratic: 0 },
  },
  prompt: (_, t) =>
    live`Write a Phong fragment shader: ambient + diffuse + specular, with the specular scaled by dot(N, L) too so the dark side never shines, all multiplied by attenuation 1.0 / (${t.constant} + ${t.linear} * d + ${t.quadratic} * d * d), with a shininess uniform set to ${t.shininess} and a point light position uniform ${t.distance} units away.`,
});
