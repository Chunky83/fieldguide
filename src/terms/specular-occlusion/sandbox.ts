import { choice, live, range, sandbox, toggle } from "@/lib/params";
import { OCCLUSIONS, reflectionKept } from "./model";

export const settings = sandbox({
  params: {
    occlusion: choice("Occlusion", ["All three", ...OCCLUSIONS], "All three", {
      hint: "Ambient counts blocking. Specular adds angle and roughness.",
    }),
    roughness: range("Roughness", {
      min: 0,
      max: 1,
      step: 0.05,
      initial: 0.1,
      hint: "0 is a mirror, 1 is a dull sheen.",
    }),
    strength: range("Strength", {
      min: 0,
      max: 100,
      step: 5,
      initial: 100,
      unit: "%",
      hint: "How much the blocking counts. 0% blocks nothing.",
    }),
    multiplier: toggle("Show the multiplier", false, { view: true }),
  },
  presets: {
    "Side by side": { occlusion: "All three", roughness: 0.1, strength: 100 },
    "Light leak": { occlusion: "Specular", roughness: 0.1, strength: 0 },
    "Plain multiply": { occlusion: "Ambient", roughness: 0.1, strength: 100 },
    "Angle-aware": { occlusion: "Specular", roughness: 0.1, strength: 100 },
    Matte: { occlusion: "All three", roughness: 0.9, strength: 100 },
  },
  prompt: (v, t) => {
    const metal = live`Render a metal model with deep grooves, at roughness ${t.roughness}, lit by an environment map.`;
    if (v.strength === 0) {
      return live`${metal} Keep specular occlusion ${"off"}, with the baked ambient occlusion at ${t.strength} strength, so the grooves reflect as much of the environment as open surfaces do.`;
    }
    const kept = (degrees: number) => {
      const facing = Math.cos((degrees * Math.PI) / 180);
      const kind = v.occlusion === "Ambient" ? "Ambient" : "Specular";
      return `${Math.round(100 * reflectionKept(kind, facing, 0.5, v.roughness, v.strength / 100))}%`;
    };
    const formula = live`saturate(pow(NdotV + ao, exp2(-16 * alpha - 1)) - 1 + ao), where alpha is the roughness squared and ao is the baked ambient occlusion at ${t.strength} strength`;
    const check = live`a spot with half of its surroundings blocked should keep ${kept(0)} of its reflection facing you and ${kept(80)} seen 80° from facing.`;
    const treatment = {
      "All three": live`Show ${"three copies side by side"}, all from the same angle: one with no occlusion, one with the reflected environment multiplied by the baked ambient occlusion, and one with it multiplied by specular occlusion, which is ${formula}. In the third copy, ${check}`,
      Ambient: live`${"Multiply"} the reflected environment by the baked ambient occlusion at ${t.strength} strength, the same at every viewing angle and roughness. So a spot with half of its surroundings blocked should keep ${kept(0)} of its reflection from any angle.`,
      Specular: live`Multiply the reflected environment by ${"specular occlusion"}: ${formula}. So ${check}`,
    }[v.occlusion];
    return live`${metal} ${treatment} Leave the highlights of direct lights as they are.`;
  },
});
