import { lightFrom } from "@/lib/lightFrom";
import { choice, live, range, sandbox, toggle } from "@/lib/params";

export const settings = sandbox({
  params: {
    pattern: choice("Relief", ["Bricks", "Dimples", "Weave"], "Bricks"),
    strength: range("Strength", { min: 0, max: 2, step: 0.1, initial: 1 }),
    light: range("Light angle", {
      min: 0,
      max: 360,
      step: 15,
      initial: 45,
      unit: "°",
      hint: "Which side the light comes from. It stays low, because relief shows best that way.",
    }),
    repeat: range("Tiles", { min: 1, max: 6, step: 1, initial: 3 }),
    map: toggle("Show the map itself", false, { view: true }),
  },
  presets: {
    "Brick wall": { pattern: "Bricks", strength: 1, light: 45, repeat: 3 },
    "Golf ball": { pattern: "Dimples", strength: 1.4, repeat: 6 },
    Overdone: { strength: 2 },
    Flat: { strength: 0 },
  },
  prompt: (v, t) => {
    const relief = { Bricks: "bricks", Dimples: "round dimples", Weave: "woven bands" }[v.pattern];
    const tiles = v.repeat === 1 ? live`${"used once without repeating"}` : live`tiled ${t.repeat} times`;
    if (v.strength === 0)
      return live`Add a tangent-space normal map of ${relief}, ${tiles}, but keep its strength at ${t.strength}, ${"so no relief shows"}. Light it from ${lightFrom(v.light)} (${t.light}): the mesh should look ${"completely smooth"}.`;
    const effect =
      v.strength >= 1.6
        ? live`${"so the relief looks deep and exaggerated"}`
        : live`${"so the relief catches the light"}`;
    return live`Add a tangent-space normal map of ${relief}, ${tiles}, at strength ${t.strength}, lit from ${lightFrom(v.light)} (${t.light}), ${effect}. Keep the mesh itself smooth: the detail comes from lighting only.`;
  },
});
