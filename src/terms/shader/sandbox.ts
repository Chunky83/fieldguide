import { choice, live, sandbox, toggle } from "@/lib/params";

export const settings = sandbox({
  params: {
    models: choice("Models", ["Unlit", "Phong", "Toon"], "Phong", {
      hint: "Unlit is only the color. Phong and Toon add light.",
    }),
    ground: choice("Ground", ["Unlit", "fBm"], "fBm", {
      hint: "The hills are in the shader. The model is a flat sheet.",
    }),
    sky: choice("Sky", ["Unlit", "Cubemap"], "Cubemap"),
    wire: toggle("Wireframe", false, { view: true }),
  },
  presets: {
    "All unlit": { models: "Unlit", ground: "Unlit", sky: "Unlit" },
    Natural: { models: "Phong", ground: "fBm", sky: "Cubemap" },
    Cartoon: { models: "Toon", ground: "fBm", sky: "Cubemap" },
  },
  prompt: (v) => {
    const models = {
      Unlit: "one plain color each and no light",
      Phong: "Phong lighting from one warm sun: ambient, diffuse and specular",
      Toon: "toon shading that snaps the sunlight to three flat shades and adds a rim light",
    }[v.models];
    const ground = {
      Unlit: "a flat sheet in one plain green",
      fBm: "a flat grid that the vertex shader lifts into hills with fBm noise, colored by height from deep water to snow",
    }[v.ground];
    const sky = {
      Unlit: "one plain blue",
      Cubemap: "a cubemap, sampled with the view direction and drawn behind everything else",
    }[v.sky];
    const uniforms = v.models === "Unlit" ? "the matrices" : "the matrices, the camera position and the sun";
    return live`Write GLSL shaders for a small 3D scene, with one vertex and fragment shader pair per object. Give the models ${models}. Make the ground ${ground}. Fill the sky with ${sky}. Pass in ${uniforms} as uniforms.`;
  },
});
