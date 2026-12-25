import { describe, expect, it } from "vitest";
import {
  DROP,
  advanceDrop,
  countsForLanding,
  isOver,
  isStale,
  newDrop,
  pressJump,
  pressKind,
} from "@/lib/inputBuffer";

// A drop with one press made at the given time, played past the landing.
function playWithPress(at: number, windowMs: number) {
  const falling = advanceDrop(newDrop(false), at, windowMs).drop;
  const pressed = pressJump(falling, windowMs).drop;
  return advanceDrop(pressed, DROP.end, windowMs);
}

describe("input buffering", () => {
  it("counts a press inside the window, up to and on the landing", () => {
    expect(countsForLanding(700, 700, 120)).toBe(true);
    expect(countsForLanding(580, 700, 120)).toBe(true);
    expect(pressKind(579, 700, 120)).toBe("lost");
    expect(pressKind(701, 700, 120)).toBe("ground");
    expect(countsForLanding(701, 700, 120)).toBe(false);
  });

  it("keeps only the landing frame with no window", () => {
    expect(countsForLanding(700, 700, 0)).toBe(true);
    expect(countsForLanding(699, 700, 0)).toBe(false);
  });

  it("jumps on touchdown for a press a little early, and says so", () => {
    const { drop, jumps, lost, message } = playWithPress(620, 120);
    expect(drop.jumpAt).toBe(DROP.landing);
    expect([jumps, lost]).toEqual([1, 0]);
    expect(message).toContain("Kept: you pressed 80 ms before landing");
  });

  it("measures a press in the air to the millisecond, not to its frame", () => {
    expect(playWithPress(DROP.landing - 119, 120).jumps).toBe(1);
    expect(playWithPress(DROP.landing - 120, 120).jumps).toBe(1);
    expect(playWithPress(DROP.landing - 121, 120).lost).toBe(1);
    expect(playWithPress(DROP.landing - 9, 10).jumps).toBe(1);
    expect(playWithPress(DROP.landing - 1, 0).lost).toBe(1);
  });

  it("jumps once for two kept presses, and counts each lost one", () => {
    let drop = newDrop(false);
    for (const at of [200, 300, 600, 650]) {
      drop = pressJump(advanceDrop(drop, at - drop.clock, 120).drop, 120).drop;
    }
    const landed = advanceDrop(drop, 100, 120);
    expect([landed.jumps, landed.lost]).toEqual([1, 2]);
    expect(landed.drop.jumpAt).toBe(DROP.landing);
    expect(landed.message).toMatch(/^Kept/);
    const later = advanceDrop(landed.drop, 100, 120);
    expect([later.jumps, later.lost]).toEqual([0, 0]);
  });

  it("loses a press that is too early", () => {
    const { drop, jumps, lost, message } = playWithPress(300, 120);
    expect(drop.jumpAt).toBeNull();
    expect([jumps, lost]).toEqual([0, 1]);
    expect(message).toContain("the window is 120 ms");
  });

  it("jumps at once for a press after landing, and only once", () => {
    const landed = advanceDrop(newDrop(false), 800, 0).drop;
    const first = pressJump(landed, 0);
    expect(first.jumps).toBe(1);
    expect(first.drop.jumpAt).toBe(800);
    const second = pressJump(first.drop, 0);
    expect(second.jumps).toBe(0);
    expect(second.drop.presses).toHaveLength(1);
  });

  it("accepts a press on the landing frame itself with no window", () => {
    const landed = advanceDrop(newDrop(false), DROP.landing + 5, 0).drop;
    expect(pressJump(landed, 0).message).toContain("on the landing frame");
  });

  it("shows example presses that never count, until a real one replaces them", () => {
    const halfway = advanceDrop(newDrop(true), 500, 120).drop;
    expect(halfway.presses).toHaveLength(2);
    const played = advanceDrop(halfway, 300, 120);
    expect(played.drop.jumpAt).toBe(DROP.landing);
    expect([played.jumps, played.lost]).toEqual([0, 0]);
    const mine = pressJump(halfway, 120).drop;
    expect(mine.example).toBe(false);
    expect(mine.presses).toHaveLength(1);
  });

  it.each([800, 1050])("takes a first press at %i, after the example has jumped", (at) => {
    const { drop, jumps, message } = pressJump(advanceDrop(newDrop(true), at, 120).drop, 120);
    expect(jumps).toBe(1);
    expect(drop.example).toBe(false);
    expect(drop.presses).toHaveLength(1);
    expect(drop.jumpAt).toBe(drop.presses[0].at);
    expect(message).toMatch(/^Ordinary jump/);
  });

  it("takes a press that comes in just past the end as one at the end", () => {
    const late = advanceDrop(newDrop(false), DROP.end + 50, 120).drop;
    expect(pressJump(late, 120).drop.jumpAt).toBe(DROP.end);
  });

  it("goes stale when a real drop has landed, never while it falls or shows examples", () => {
    expect(isStale(playWithPress(500, 120).drop)).toBe(true);
    expect(isStale(advanceDrop(newDrop(false), 500, 120).drop)).toBe(false);
    expect(isStale(advanceDrop(newDrop(true), 800, 120).drop)).toBe(false);
  });

  it("ends after the jump has had time to finish, inside the time axis", () => {
    const at = DROP.end - 1;
    const late = pressJump(advanceDrop(newDrop(false), at, 120).drop, 120).drop;
    expect(isOver(advanceDrop(late, DROP.hop, 120).drop)).toBe(false);
    expect(isOver(advanceDrop(late, DROP.hop + DROP.settle, 120).drop)).toBe(true);
    expect(DROP.end + DROP.hop).toBeLessThanOrEqual(DROP.span);
  });
});
