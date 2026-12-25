import { describe, expect, it } from "vitest";
import {
  advance,
  CALM,
  HEALTH,
  inFrames,
  isOver,
  judge,
  meterPercent,
  playhead,
  poseOf,
  press,
  READY,
  shiverOf,
  stillOf,
  SWINGS,
  tellHit,
  type Fight,
  type HitKind,
  type HitSettings,
} from "@/lib/hitstop";

const SETTINGS: HitSettings = { light: 60, heavy: 160, who: "Attacker and target", shiver: true };

// Every moment of a fight, one by one, until it comes to rest.
function film(kinds: HitKind[], settings = SETTINGS, ms = 4) {
  const seen: Fight[] = [];
  let fight = kinds.reduce(press, CALM);
  for (let at = 0; at < 12_000 && !(at > 0 && isOver(fight)); at += ms) {
    fight = advance(fight, ms, settings);
    seen.push(fight);
  }
  return seen;
}

const stoppedFor = (seen: Fight[], ms = 4) => seen.filter(({ stop }) => stop).length * ms;

describe("hitstop", () => {
  it("holds both fighters still for as long as the setting says", () => {
    for (const heavy of [0, 60, 160, 400]) {
      const seen = film(["heavy"], { ...SETTINGS, heavy });
      expect(Math.abs(stoppedFor(seen) - heavy)).toBeLessThanOrEqual(8);
      const held = seen.filter(({ stop }) => stop);
      expect(new Set(held.map(({ swing }) => swing!.at)).size).toBe(heavy > 0 ? 1 : 0);
      expect(new Set(held.map(({ tilt }) => tilt)).size).toBe(heavy > 0 ? 1 : 0);
    }
  });

  it("lets the sparks fly on meanwhile, unless the whole picture stops", () => {
    const movesDuringStop = (who: HitSettings["who"]) => {
      const held = film(["heavy"], { ...SETTINGS, who }).filter(({ stop }) => stop);
      return new Set(held.map(({ world, sparks }) => `${world} ${sparks[0].x}`)).size > 1;
    };
    expect(movesDuringStop("Attacker and target")).toBe(true);
    expect(movesDuringStop("Whole picture")).toBe(false);
  });

  it("pushes the dummy only once the stop is over, and a heavy hit pushes it further", () => {
    const furthest = (kind: HitKind) => {
      const seen = film([kind]);
      const held = seen.findIndex(({ stop }) => stop);
      expect(Math.max(...seen.slice(0, held + 1).map(({ tilt }) => Math.abs(tilt)))).toBe(0);
      return Math.max(...seen.map(({ tilt }) => tilt));
    };
    expect(furthest("heavy")).toBeGreaterThan(furthest("light") * 2);
  });

  it("plays the same fight on a fast screen and on a slow one", () => {
    const end = (ms: number) => film(["heavy"], SETTINGS, ms).at(-1)!;
    expect(end(16.7)).toMatchObject({ hits: 1, health: end(4).health });
    const topple = (ms: number) => Math.max(...film(["heavy"], SETTINGS, ms).map(({ tilt }) => tilt));
    expect(Math.abs(topple(16.7) - topple(4))).toBeLessThan(1);
  });

  it("keeps a press that comes during a swing for the next one", () => {
    const seen = film(["light", "heavy"]);
    expect(seen.at(-1)).toMatchObject({ hits: 2, health: HEALTH - SWINGS.light.damage - SWINGS.heavy.damage });
    const second = seen.findIndex(({ swing }) => swing?.kind === "heavy");
    expect(seen.slice(0, second).some(({ hits }) => hits === 1)).toBe(true);
  });

  it("brings a new dummy when the old one has no health left", () => {
    let fight = CALM;
    const health = Array.from({ length: 4 }, () => {
      fight = press(fight, "heavy");
      do fight = advance(fight, 8, SETTINGS);
      while (!isOver(fight));
      return fight.health;
    });
    expect(health).toEqual([66, 32, 0, 66]);
  });

  it("moves the fighter without a jump, and back to where they stood", () => {
    for (const kind of ["light", "heavy"] as const) {
      const poses = Array.from({ length: SWINGS[kind].end + 1 }, (_, at) => poseOf({ kind, at, from: READY, stopped: null }));
      expect(poses[0]).toEqual(READY);
      expect(poses.at(-1)).toEqual(READY);
      poses.slice(1).forEach((pose, i) => {
        expect(Math.abs(pose.hip - poses[i].hip)).toBeLessThan(2);
        expect(Math.abs(pose.grip - poses[i].grip)).toBeLessThan(6);
      });
    }
  });

  it("shakes only while it stands still, 3 units at most", () => {
    const seen = film(["heavy"]);
    const shakes = seen.map((fight) => shiverOf(fight, true));
    expect(Math.max(...shakes.map(Math.abs))).toBeLessThanOrEqual(3);
    expect(seen.every((fight, i) => fight.stop !== null || shakes[i] === 0)).toBe(true);
    expect(new Set(shakes).size).toBeGreaterThan(10);
    expect(seen.every((fight) => shiverOf(fight, false) === 0)).toBe(true);
  });

  it("shows only standing ready and the blow itself when less motion is asked for", () => {
    const stills = film(["heavy"]).map(stillOf);
    const pictures = new Set(
      stills.map(({ swing, tilt, dent, world, sparks }) =>
        JSON.stringify([poseOf(swing), tilt, dent, world, sparks.map(({ x, y }) => [x, y])]),
      ),
    );
    expect(pictures.size).toBe(2);
    expect(stills.some(({ sparks }) => sparks.length > 0)).toBe(true);
    expect(stills.every(({ number }) => !number || number.age === 0)).toBe(true);
  });
});

describe("the frame meter", () => {
  it("runs from the swing over the stop to the end without going back", () => {
    const seen = film(["heavy"]);
    const marks = seen.map(playhead).filter((at) => at !== null);
    marks.slice(1).forEach((at, i) => expect(at).toBeGreaterThanOrEqual(marks[i]));
    const held = seen.filter(({ stop }) => stop).map((fight) => playhead(fight)!);
    expect(held[0]).toBeCloseTo(meterPercent(0), 0);
    expect(held.at(-1)).toBeCloseTo(meterPercent(SETTINGS.heavy), 0);
    expect(playhead(CALM)).toBeNull();
  });

  it("counts in frames of a 60th of a second", () => {
    expect([0, 17, 60, 160, 400].map(inFrames)).toEqual(["0 frames", "1 frame", "4 frames", "10 frames", "24 frames"]);
  });
});

describe("the words", () => {
  it("say what stood still, and for how long", () => {
    const { last } = film(["heavy"]).at(-1)!;
    expect(tellHit(last!)).toBe("Heavy hit, 34 damage. Attacker and target stood still for 160 ms, about 10 frames.");
    expect(tellHit({ kind: "light", stop: 0, who: "Whole picture" })).toBe("Light hit, 12 damage. Nothing stopped.");
    expect(tellHit({ kind: "light", stop: 60, who: "Whole picture" })).toContain("The whole picture stood still");
  });

  it("judge the two stops against each other", () => {
    const verdict = (light: number, heavy: number) => judge({ ...SETTINGS, light, heavy });
    expect(verdict(60, 160).ok).toBe(true);
    expect(verdict(0, 100).ok).toBe(true);
    expect(verdict(0, 0).text).toContain("Nothing ever stops");
    expect(verdict(60, 400).text).toContain("the game is stuck");
    expect(verdict(100, 100).text).toContain("the two feel the same");
    expect(verdict(150, 200).text).toContain("the fight drags");
    expect(verdict(160, 60).text).toContain("the light one feels heavier");
  });

  it("judge them by the frames on screen, because a few milliseconds may add none", () => {
    const verdict = (light: number, heavy: number) => judge({ ...SETTINGS, light, heavy });
    for (const [light, heavy] of [[60, 70], [30, 40], [80, 90]]) {
      expect(inFrames(light)).toBe(inFrames(heavy));
      expect(verdict(light, heavy).text).toContain("the two feel the same");
    }
    expect(verdict(60, 90).text).toContain("only 1 frame longer");
    expect(verdict(60, 120).ok).toBe(true);
  });
});
