import { choice, live, range, sandbox } from "@/lib/params";

export const settings = sandbox({
  params: {
    fov: range("Field of view", {
      min: 30,
      max: 90,
      step: 1,
      initial: 60,
      unit: "°",
      hint: "Wider shows more of the box at once.",
    }),
    mood: choice("Sky", ["Day", "Dusk", "Night"], "Dusk"),
  },
  presets: {
    Telescope: { fov: 30, mood: "Night" },
    "Eye level": { fov: 60, mood: "Day" },
    "Wide angle": { fov: 90, mood: "Dusk" },
  },
  prompt: (v, t) =>
    live`Render a cubemap skybox: load six ${v.mood.toLowerCase()} sky face images into a samplerCube, draw a unit cube around the camera by taking the camera's position out of the view matrix, and sample the cubemap with the view direction in the fragment shader. Set the field of view to ${t.fov}.`,
});
