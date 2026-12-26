import { choice, live, range, sandbox, toggle } from "@/lib/params";

export const settings = sandbox({
  params: {
    size: range("Grid width", { min: 16, max: 96, step: 8, initial: 48, unit: "px", hint: "How many pixels wide." }),
    colors: choice("Palette", ["4 greens", "8 sunset", "16 arcade"], "8 sunset"),
    outline: toggle("Dark outline", true, { hint: "A one-pixel line around the main shapes." }),
    dither: toggle("Dither the gradients", false, { hint: "Fakes extra shades with a pattern." }),
    smooth: toggle("Blurry scaling", false, {
      view: true,
      hint: "The classic mistake: the same pixels, scaled with smoothing.",
    }),
    grid: toggle("Show the grid", false, { view: true }),
  },
  presets: {
    Handheld: { size: 32, colors: "4 greens", outline: true, dither: true },
    Console: { size: 64, colors: "16 arcade", outline: true, dither: false },
    Icon: { size: 16, colors: "8 sunset", outline: true, dither: false },
  },
  prompt: (v) => {
    const palette = { "4 greens": "4 shades of green", "8 sunset": "8 sunset colors", "16 arcade": "16 arcade colors" };
    const shading = v.dither ? "gradients dithered in a checker pattern" : "flat areas of color";
    const style = v.outline
      ? live`with ${"a one-pixel dark outline around each main shape"} and ${shading}`
      : live`with ${shading} and ${"no outlines"}`;
    return live`Draw it as pixel art on a grid ${String(v.size)} pixels wide, in a fixed palette of ${palette[v.colors]}, ${style}. No anti-aliasing and no blur. Scale it up by whole numbers with hard edges (nearest neighbor).`;
  },
});
