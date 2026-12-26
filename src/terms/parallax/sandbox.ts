import { choice, live, range, sandbox, stage } from "@/lib/params";

export const settings = sandbox({
  params: {
    depth: range("Depth", {
      min: 0,
      max: 100,
      step: 10,
      initial: 60,
      unit: "%",
      hint: "How much slower the far layers are. At 0 the scene is flat.",
    }),
    layers: range("Layers", { min: 2, max: 5, step: 1, initial: 4 }),
    axis: choice("Moves along", ["Sideways", "Both ways"], "Sideways"),
    // Where you look from is not part of what you would ask for.
    position: { ...stage("View", { x: 50, y: 40 }, { x: -50, y: 0 }), view: true },
  },
  presets: {
    Subtle: { depth: 30, axis: "Sideways" },
    Storybook: { depth: 60, layers: 5, axis: "Sideways" },
    Flat: { depth: 0, axis: "Sideways" },
    Seasick: { depth: 100, axis: "Both ways" },
  },
  prompt: (v, t) => {
    // The same floor as farSpeed in lib/parallax, which its test holds this to.
    const far = Math.max(0.05, (100 - v.depth) / 100);
    const slowest = far.toFixed(Math.round(far * 100) % 10 === 0 ? 1 : 2);
    const rule =
      v.depth === 0
        ? live`every layer moves the full distance, ${"all at the same speed, so the scene stays flat"}`
        : v.layers === 2
          ? live`the near layer moves the full distance and the far one only ${slowest} times as far`
          : live`the nearest layer moves the full distance and each layer behind it less, down to ${slowest} times for the farthest`;
    const way = v.axis === "Sideways" ? "sideways only" : "both sideways and up and down";
    return live`Add parallax with ${t.layers} layers: when the view moves, ${rule}. Move the layers ${way}. Tie the movement to the person's own scroll or pointer, never to a timer, and turn it off for people who ask for reduced motion.`;
  },
});
