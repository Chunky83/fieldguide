import { live, range, sandbox, toggle } from "@/lib/params";

export const settings = sandbox({
  params: {
    width: range("Panel width", { min: 100, max: 290, step: 2, initial: 240, unit: "px" }),
    height: range("Panel height", { min: 48, max: 96, step: 2, initial: 64, unit: "px" }),
    corner: range("Corner size", {
      min: 4,
      max: 24,
      step: 1,
      initial: 12,
      unit: "px",
      hint: "The part of the image that must never stretch.",
    }),
    guides: toggle("Show the nine parts", true, { view: true }),
  },
  presets: {
    Button: { width: 132, height: 48, corner: 10 },
    "Chat bubble": { width: 220, height: 84, corner: 22 },
    Banner: { width: 290, height: 48, corner: 6 },
  },
  prompt: (_, t) =>
    live`Build this panel as a nine-patch: fixed ${t.corner} corners, stretchable edges and center, so it resizes to ${t.width} by ${t.height} without warping its border.`,
});
