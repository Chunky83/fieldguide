import { describe, expect, it } from "vitest";
import {
  APART,
  AWAY,
  DOWN,
  filmStrip,
  flashTime,
  FRAME,
  judge,
  lengthOf,
  poseAt,
  speedLines,
  type ImpactSettings,
} from "@/lib/impactFrame";

const COUNTS = [0, 1, 2, 3];
const film = (frames: number) => Array.from({ length: Math.ceil(lengthOf(frames)) }, (_, ms) => poseAt(ms, frames));

describe("the stamp", () => {
  it("shows the impact for exactly the frames that were asked for, in one piece", () => {
    for (const frames of COUNTS) {
      const seen = film(frames).map(({ impact }) => impact);
      expect(Math.abs(seen.filter(Boolean).length - frames * FRAME)).toBeLessThanOrEqual(1);
      expect(seen.filter((impact, i) => impact && !seen[i - 1])).toHaveLength(frames > 0 ? 1 : 0);
    }
  });

  it("keeps two flashes so far apart that no second has more than three", () => {
    expect(Math.ceil(1000 / APART)).toBeLessThanOrEqual(3);
  });

  it("does not move while the impact frame shows", () => {
    const held = film(3).filter(({ impact }) => impact);
    expect(new Set(held.map((pose) => JSON.stringify(pose))).size).toBe(1);
  });

  it("comes down in one move, and then lies flat", () => {
    for (const frames of COUNTS) {
      const seen = film(frames);
      expect(seen[0].scale).toBeGreaterThan(2);
      const lands = seen.findIndex(({ lift }) => lift === 0);
      seen.slice(1, lands).forEach(({ lift }, i) => expect(lift).toBeLessThan(seen[i].lift));
      const { scale, push, ink } = seen.at(-1)!;
      expect(Math.abs(scale - DOWN.scale)).toBeLessThan(0.01);
      expect(Math.abs(push)).toBeLessThan(0.02);
      expect(ink).toBe(1);
    }
    expect(AWAY.ink).toBe(0);
  });
});

describe("the film strip", () => {
  it("has two pictures before the stamp lands, then as many impact frames as there are", () => {
    const moments = (frames: number) => filmStrip(frames).map(({ moment }) => moment);
    expect(moments(0)).toEqual(["before", "before", "hit", "after", "after", "after"]);
    expect(moments(1)).toEqual(["before", "before", "impact", "after", "after", "after"]);
    expect(moments(3)).toEqual(["before", "before", "impact", "impact", "impact", "after"]);
  });

  it("numbers its pictures from 1", () => {
    expect(filmStrip(2).map(({ id }) => id)).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe("the speed lines", () => {
  it("are the same every time, and leave the stamp free", () => {
    const lines = speedLines(300, 120);
    expect(speedLines(300, 120)).toEqual(lines);
    for (const line of lines) {
      const [x, y, ...rest] = line.match(/-?[\d.]+/g)!.map(Number);
      expect(rest).toHaveLength(4);
      expect(Math.hypot(x - 300, y - 120)).toBeGreaterThan(117);
    }
  });
});

describe("the verdict", () => {
  const verdict = (settings: Partial<ImpactSettings>) =>
    judge({ frames: 1, look: "Black and white", lines: true, bids: false, ...settings });

  it("passes one to three frames, and says how long they last", () => {
    expect([1, 2, 3].map(flashTime)).toEqual([42, 83, 125]);
    for (const frames of [1, 2, 3]) {
      expect(verdict({ frames })).toMatchObject({ ok: true, text: expect.stringContaining(`${flashTime(frames)} ms`) });
    }
  });

  it("does not pass a hit without one, or one on every small thing", () => {
    expect(verdict({ frames: 0 }).ok).toBe(false);
    expect(verdict({ bids: true }).ok).toBe(false);
  });
});
