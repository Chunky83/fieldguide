import { live, range, sandbox, toggle } from "@/lib/params";

export const settings = sandbox({
  params: {
    size: range("Grid", {
      min: 8,
      max: 32,
      step: 4,
      initial: 16,
      unit: " cells",
      hint: "Cells along each side of the grid.",
    }),
    gap: range("Gap", {
      min: 0,
      max: 20,
      step: 5,
      initial: 5,
      unit: "%",
      hint: "Space between the cubes, which shows what it is made of.",
    }),
    ao: toggle("Darken the creases", true, { hint: "Cubes in inner corners get a little darker." }),
    ghost: toggle("Show the smooth shape", false, { view: true, hint: "The smooth model that the cubes copy." }),
  },
  presets: {
    Chunky: { size: 8, gap: 5 },
    Toy: { size: 16, gap: 5 },
    Fine: { size: 32, gap: 0 },
  },
  prompt: (v, t) =>
    live`Build the model from voxels: cubes on a grid of ${`${v.size} by ${v.size} by ${v.size}`} cells, each in one flat color from a small palette, with ${v.gap === 0 ? "no gap" : live`a gap of ${t.gap} of a cell`} between the cubes and ${v.ao ? "creases darkened a little" : "no darkening in the creases"}. Keep every edge on the grid: no smoothing, no bevels, no turned cubes.`,
});
