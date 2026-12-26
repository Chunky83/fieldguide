import { live, range, sandbox, toggle } from "@/lib/params";

export const settings = sandbox({
  params: {
    octaves: range("Octaves", {
      min: 1,
      max: 6,
      step: 1,
      initial: 6,
      hint: "Layers of noise. Each adds finer, smaller bumps.",
    }),
    scale: range("Frequency", {
      min: 0.008,
      max: 0.06,
      step: 0.001,
      initial: 0.02,
      hint: "Higher packs more hills into the same space.",
    }),
    height: range("Height", { min: 4, max: 48, step: 1, initial: 30 }),
    biome: toggle("Biome colors", true),
    wire: toggle("Wireframe", false, { view: true }),
  },
  presets: {
    "Rolling hills": { octaves: 2, scale: 0.04, height: 16, biome: true },
    "Sharp peaks": { octaves: 6, scale: 0.04, height: 46, biome: true },
    "Height map": { octaves: 6, scale: 0.02, height: 30, biome: false },
  },
  prompt: (v, t) =>
    live`Write a GLSL fBm terrain shader: ${v.octaves === 1 ? "1 octave" : `${t.octaves} octaves`} of 2D value noise with Hermite smoothing f*f*(3.0-2.0*f) at frequency ${t.scale}, displace vertices by the height times ${t.height}, compute normals from finite differences of the height field, and color by ${v.biome ? "six biome bands from deep water to snow, after spreading the 0 to 1 height with smoothstep(0.2, 0.8, h) so every band shows" : "height in plain grayscale, from black at 0 to white at 1"}.`,
});
