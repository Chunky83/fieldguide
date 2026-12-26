import { choice, live, range, sandbox, toggle } from "@/lib/params";
import { inFrames } from "./model";

export const settings = sandbox({
  wide: true,
  params: {
    light: range("Stop on a light hit", { min: 0, max: 150, step: 10, initial: 60, unit: " ms" }),
    heavy: range("Stop on a heavy hit", { min: 0, max: 500, step: 10, initial: 160, unit: " ms" }),
    who: choice("What stands still", ["Attacker and target", "Whole picture"], "Attacker and target"),
    shiver: toggle("Shake the one who is hit", true),
    speed: choice("Playback speed", ["Slow motion", "Full speed"], "Full speed", { view: true }),
  },
  presets: {
    None: { light: 0, heavy: 0 },
    Snappy: { light: 40, heavy: 90 },
    Heavy: { light: 70, heavy: 240 },
    "Too long": { light: 150, heavy: 500 },
  },
  prompt: (v, t) => {
    if (v.light === 0 && v.heavy === 0) {
      return live`Use ${"no hitstop"} in this fight: when a hit lands, ${"nothing pauses"}, and the swing goes straight through.`;
    }
    const long = (ms: number, text: string) => live`${`${text} (about ${inFrames(ms)})`}`;
    const both = v.light > 0 && v.heavy > 0;
    const times = both
      ? live`${long(v.light, t.light)} on a light hit and ${long(v.heavy, t.heavy)} on a heavy one`
      : v.heavy > 0
        ? live`${long(v.heavy, t.heavy)} on a heavy hit, and ${"not at all on a light one"}`
        : live`${long(v.light, t.light)} on a light hit, and ${"not at all on a heavy one"}`;
    const who =
      v.who === "Whole picture"
        ? live`${"the whole picture, background and sparks too,"}`
        : live`${"the attacker and the target"}`;
    const rest = v.who === "Whole picture" ? live`` : live` ${"Everything around them keeps moving."}`;
    const shiver = v.shiver ? live` ${"Shake the one who is hit a little, side to side, while it is frozen."}` : live``;
    return live`Add hitstop to the hits in this game, which runs at 60 frames a second. The moment a hit lands, freeze ${who} for ${times}. Then carry on at full speed.${rest}${shiver} Remember a button pressed during the stop, so that no press is lost.`;
  },
});
