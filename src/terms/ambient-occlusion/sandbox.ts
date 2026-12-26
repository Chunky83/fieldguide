import { live, range, sandbox, toggle } from "@/lib/params";

export const settings = sandbox({
  params: {
    strength: range("Strength", {
      min: 0,
      max: 100,
      step: 5,
      initial: 80,
      unit: "%",
      hint: "How dark a fully blocked spot gets.",
    }),
    reach: range("Reach", {
      min: 0.2,
      max: 2,
      step: 0.1,
      initial: 1,
      hint: "How near a surface must be to count.",
    }),
    rays: range("Rays per point", {
      min: 4,
      max: 48,
      step: 4,
      initial: 24,
      hint: "Few rays are fast and blotchy.",
    }),
    sun: toggle("Direct sun", false, { hint: "Occlusion never darkens direct light." }),
    only: toggle("Show the occlusion alone", false, { view: true }),
  },
  presets: {
    Subtle: { strength: 50, reach: 0.6, rays: 24, sun: false },
    Grounded: { strength: 80, reach: 1, rays: 24, sun: false },
    "Dirty halos": { strength: 100, reach: 2, rays: 24, sun: false },
    Blotchy: { strength: 80, reach: 1, rays: 4, sun: false },
  },
  prompt: (v, t) =>
    live`${v.strength === 0 ? live`Keep ambient occlusion at ${t.strength} for now, so creases and contact points are not darkened. For when it is turned up, count` : live`Add ambient occlusion: darken creases and contact points by up to ${t.strength}, counting`} surfaces within ${t.reach} units, with ${t.rays} rays per point${v.rays <= 8 ? live` for a ${"fast, blotchy result"}` : live`, averaged with neighboring points ${v.rays < 24 ? "to balance speed against smoothness" : "so it stays smooth"}`}. Apply it to the ambient light only.${v.sun ? live` Add a ${"direct sun"} that casts shadows, and leave its light and its own shadows untouched.` : ""}`,
});
