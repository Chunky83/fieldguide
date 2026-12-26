import { color, live, range, sandbox, stage, toggle } from "@/lib/params";
import { MESH_HOME, placeName } from "./model";

export const settings = sandbox({
  params: {
    a: color("Color 1", "#ff6b6b"),
    b: color("Color 2", "#ffd166"),
    c: color("Color 3", "#4d96ff"),
    d: color("Color 4", "#b388ff"),
    softness: range("Softness", {
      min: 0,
      max: 100,
      step: 10,
      initial: 60,
      unit: "%",
      hint: "High melts the colors together. Low keeps each in its own patch.",
    }),
    grain: toggle("Film grain", false, { hint: "Tiny grains, as in old photos. They hide stripes (banding)." }),
    points: stage("Color places", MESH_HOME, [[0.5, 0.5], ...MESH_HOME.slice(1)]),
  },
  presets: {
    Aurora: { a: "#5eead4", b: "#a7f3d0", c: "#38bdf8", d: "#c084fc", softness: 60 },
    Sunset: { a: "#ffd6a5", b: "#ffadad", c: "#ff8fab", d: "#cdb4ff", softness: 70 },
    Mint: { a: "#d8f3dc", b: "#95d5b2", c: "#bde0fe", d: "#fefae0", softness: 80 },
    Mud: { a: "#d62828", b: "#2a9d3a", c: "#1d4ed8", d: "#f77f00", softness: 80 },
  },
  prompt: (v, t) => {
    const [a, b, c, d] = v.points.map(placeName);
    const blended = v.softness < 30 ? "tightly" : v.softness < 80 ? "softly" : "very softly";
    return live`Use a mesh gradient as the background: ${t.a} at the ${a}, ${t.b} at the ${b}, ${t.c} at the ${c} and ${t.d} at the ${d}, blended ${blended} in every direction (softness ${t.softness}, where 0% keeps separate patches and 100% melts them together)${v.grain ? live`, with a ${"fine film grain"} on top` : ""}. Keep text on it at 4.5 to 1 at its weakest spot.`;
  },
});
