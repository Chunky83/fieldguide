import { color, live, range, sandbox, toggle } from "@/lib/params";
import { triangleCount } from "./model";

export const settings = sandbox({
  params: {
    detail: range("Detail", {
      min: 0,
      max: 3,
      step: 1,
      initial: 1,
      hint: "Splits every triangle into smaller ones.",
    }),
    rough: range("Irregularity", {
      min: 0,
      max: 40,
      step: 1,
      initial: 12,
      unit: "%",
      hint: "Pushes the corners in and out at random.",
    }),
    base: color("Base color", "#3b82f6"),
    flat: toggle("Flat shading", true, { hint: "One color per triangle. Off blends the edges away." }),
  },
  presets: {
    Gem: { detail: 0, rough: 0, base: "#0ea5e9", flat: true },
    Boulder: { detail: 1, rough: 30, base: "#8b8378", flat: true },
    Planet: { detail: 3, rough: 8, base: "#16a34a", flat: true },
    "Not low poly": { detail: 3, rough: 0, base: "#3b82f6", flat: false },
  },
  prompt: (v, t) =>
    live`Render in a low poly style: about ${String(triangleCount(v.detail))} ${v.flat ? "flat shaded" : "smooth shaded"} triangles per shape, ${v.rough === 0 ? "regular corners" : `corners pushed around by ${t.rough}`}, a limited gradient palette built from ${t.base} and no textures.`,
});
