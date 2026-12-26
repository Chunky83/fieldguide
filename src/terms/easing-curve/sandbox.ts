import { live, range, sandbox, toggle } from "@/lib/params";
import { describeEasing } from "./model";

export const settings = sandbox({
  params: {
    x1: range("Start x", { min: 0, max: 1, step: 0.01, initial: 0 }),
    y1: range("Start y", { min: -0.5, max: 1.6, step: 0.01, initial: 0 }),
    x2: range("End x", { min: 0, max: 1, step: 0.01, initial: 0.58 }),
    y2: range("End y", { min: -0.5, max: 1.6, step: 0.01, initial: 1 }),
    duration: range("Duration", { min: 100, max: 1200, step: 20, initial: 200, unit: "ms" }),
    slow: toggle("Slow motion", true, { view: true, hint: "Plays it 5 times slower so you can see the shape." }),
  },
  presets: {
    Linear: { x1: 0, y1: 0, x2: 1, y2: 1 },
    "Ease in": { x1: 0.42, y1: 0, x2: 1, y2: 1 },
    "Ease out": { x1: 0, y1: 0, x2: 0.58, y2: 1 },
    "Ease in out": { x1: 0.42, y1: 0, x2: 0.58, y2: 1 },
    Overshoot: { x1: 0.34, y1: 1.56, x2: 0.64, y2: 1 },
  },
  prompt: (v, t) =>
    live`Use ${describeEasing([v.x1, v.y1, v.x2, v.y2]).name} easing curve, cubic-bezier(${t.x1}, ${t.y1}, ${t.x2}, ${t.y2}), over ${t.duration}. Use the same curve everywhere this movement appears, and skip it when the user asks for reduced motion.`,
});
