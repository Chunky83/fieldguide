import { describe, expect, it } from "vitest";
import { bounceSeconds, keyPoses, nearestKeyPose, pose } from "@/lib/squash";

const times = Array.from({ length: 401 }, (_, i) => i / 400);
const [top, falling, impact, leaving] = keyPoses(30).map(({ at }) => pose(at, 30, true));

describe("squash and stretch", () => {
  it("keeps width times height at 1 all the way, when the volume is kept", () => {
    for (const t of times) {
      const { wide, tall } = pose(t, 60, true);
      expect(wide * tall).toBeCloseTo(1, 10);
    }
  });

  it("is round at the top, long when fast and flat on impact", () => {
    expect(top).toEqual({ height: 1, wide: 1, tall: 1 });
    expect(falling.tall).toBeCloseTo(1.3);
    expect(leaving.tall).toBeCloseTo(1.3);
    expect(impact.tall).toBeCloseTo(0.7);
    expect([falling, impact, leaving].map(({ height }) => height)).toEqual([0, 0, 0]);
  });

  it("falls faster and faster, and gets longer as it does", () => {
    const land = keyPoses(30)[1].at;
    const fall = Array.from({ length: 41 }, (_, i) => pose((land * i) / 40, 30, true));
    const drops = fall.slice(1).map(({ height }, i) => fall[i].height - height);
    for (let i = 1; i < drops.length; i++) {
      expect(drops[i]).toBeGreaterThan(drops[i - 1]);
      expect(fall[i + 1].tall).toBeGreaterThan(fall[i].tall);
    }
    expect(fall[20].height).toBeCloseTo(0.75);
  });

  it("changes only the height without the volume", () => {
    for (const t of times) expect(pose(t, 30, false).wide).toBe(1);
    expect(pose(0.5, 30, false).tall).toBeCloseTo(0.7);
  });

  it("is a rigid ball at amount 0", () => {
    for (const t of times) expect(pose(t, 0, true)).toMatchObject({ wide: 1, tall: 1 });
  });

  it("leaves the floor at once when it is rigid, and stays longer the more it squashes", () => {
    const onFloor = (amount: number) => times.filter((t) => pose(t, amount, true).height === 0);
    expect(onFloor(0)).toEqual([0.5]);
    expect(onFloor(5).length).toBeLessThan(onFloor(15).length);
    expect(onFloor(15).length).toBeLessThan(onFloor(30).length);
  });

  it("stays on the floor no longer above 30% than at 30%", () => {
    const moments = (amount: number) => keyPoses(amount).map(({ at }) => at);
    expect(moments(60)).toEqual(moments(30));
  });

  it("shows the full stretch and the full squash in the key poses at every amount", () => {
    for (const amount of [5, 15, 30, 60]) {
      const tall = keyPoses(amount).map(({ at }) => pose(at, amount, true).tall);
      [1, 1 + amount / 100, 1 - amount / 100, 1 + amount / 100].forEach((expected, i) =>
        expect(tall[i]).toBeCloseTo(expected),
      );
    }
  });

  it("never goes below the floor, and has no jumps", () => {
    let last = pose(0, 60, true);
    for (const t of times) {
      const now = pose(t, 60, true);
      expect(now.height).toBeGreaterThanOrEqual(0);
      expect(Math.abs(now.height - last.height)).toBeLessThan(0.02);
      expect(Math.abs(now.tall - last.tall)).toBeLessThan(0.06);
      last = now;
    }
  });

  it("names the key pose closest to a moment", () => {
    for (const { id, at } of keyPoses(30)) expect(nearestKeyPose(at, 30)).toBe(id);
    const near = [0.2, 0.21, 0.45, 0.46, 0.54, 0.55, 0.79, 0.8];
    expect(near.map((t) => nearestKeyPose(t, 30))).toEqual([
      "top",
      "falling",
      "falling",
      "impact",
      "impact",
      "leaving",
      "leaving",
      "top",
    ]);
    expect([0.4, 0.49, 0.6].map((t) => nearestKeyPose(t, 0))).toEqual(["falling", "impact", "leaving"]);
  });

  it("bounces faster at a higher tempo", () => {
    expect([0.5, 1, 1.75, 2].map(bounceSeconds)).toEqual([1.8, 0.9, 0.51, 0.45]);
  });
});
