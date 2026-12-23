import { describe, expect, it } from "vitest";
import {
  COYOTE_STAGE,
  createCoyoteWorld,
  stepCoyote,
  type CoyoteWorld,
} from "@/lib/coyotePhysics";

function runUntilAirborne(graceMs: number) {
  let world = createCoyoteWorld();
  let now = 0;
  const dt = 1 / 120;
  while (world.grounded && world.alive && now < 4000) {
    now += dt * 1000;
    world = stepCoyote(world, { run: true, jump: false }, now, graceMs, dt).world;
  }
  return { world, now, dt };
}

function advance(world: CoyoteWorld, now: number, ms: number, graceMs: number, dt: number) {
  let next = world;
  let clock = now;
  const end = now + ms;
  while (clock < end && next.alive) {
    clock += dt * 1000;
    next = stepCoyote(next, { run: true, jump: false }, clock, graceMs, dt).world;
  }
  return { world: next, now: clock };
}

describe("coyote time physics", () => {
  it("saves a jump inside the grace window", () => {
    const graceMs = 120;
    const left = runUntilAirborne(graceMs);
    expect(left.world.grounded).toBe(false);
    expect(left.world.leftAt).not.toBeNull();

    const waited = advance(left.world, left.now, 50, graceMs, left.dt);
    const jumped = stepCoyote(
      waited.world,
      { run: true, jump: true },
      waited.now,
      graceMs,
      left.dt,
    );

    expect(jumped.event).toEqual({ type: "coyote-jump", lateMs: expect.any(Number) });
    if (jumped.event?.type === "coyote-jump") {
      expect(jumped.event.lateMs).toBeGreaterThan(0);
      expect(jumped.event.lateMs).toBeLessThanOrEqual(graceMs);
    }
    expect(jumped.world.vy).toBeLessThan(0);
    expect(jumped.world.jumped).toBe(true);
  });

  it("rejects a jump after the grace window", () => {
    const graceMs = 120;
    const left = runUntilAirborne(graceMs);
    const waited = advance(left.world, left.now, 180, graceMs, left.dt);
    const jumped = stepCoyote(
      waited.world,
      { run: false, jump: true },
      waited.now,
      graceMs,
      left.dt,
    );

    expect(jumped.event?.type).toBe("miss");
    if (jumped.event?.type === "miss") {
      expect(jumped.event.lateMs).toBeGreaterThan(graceMs);
    }
    expect(jumped.world.vy).toBeGreaterThan(0);
    expect(jumped.world.jumped).toBe(false);
  });

  it("starts grounded on the ledge", () => {
    const world = createCoyoteWorld();
    expect(world.grounded).toBe(true);
    expect(world.y).toBe(COYOTE_STAGE.platformTop - COYOTE_STAGE.player);
  });
});
