/**
 * One-button runner. The course is a platform followed by a gap, repeated forever.
 * Positions are measured at the player's center, so "off the ledge" is where it looks like it is.
 */
export const COYOTE_STAGE = {
  height: 280,
  player: 28,
  startX: 120,
  platformTop: 196,
  ledgeEnd: 480,
  /** Where the next platform starts, and also the length of one platform + gap. */
  landStart: 650,
  gravity: 1400,
  jumpSpeed: 560,
  runSpeed: 300,
} as const;

export interface CoyoteWorld {
  /** Center of the player, measured from the start of the current platform. */
  x: number;
  y: number;
  vy: number;
  grounded: boolean;
  leftAt: number | null;
  alive: boolean;
  jumped: boolean;
  /** Set once a press arrives too late, so mashing does not overwrite the first result. */
  missed: boolean;
}

export interface CoyoteInput {
  run: boolean;
  jump: boolean;
}

export type CoyoteEvent =
  | { type: "ground-jump"; earlyMs: number }
  | { type: "coyote-jump"; lateMs: number }
  | { type: "miss"; lateMs: number }
  | { type: "landed" }
  | { type: "fell"; cause: "early" | "late" | "no-jump" }
  | null;

export function standingY() {
  return COYOTE_STAGE.platformTop - COYOTE_STAGE.player;
}

export function createCoyoteWorld(): CoyoteWorld {
  return {
    x: COYOTE_STAGE.startX,
    y: standingY(),
    vy: 0,
    grounded: true,
    leftAt: null,
    alive: true,
    jumped: false,
    missed: false,
  };
}

export function stepCoyote(
  world: CoyoteWorld,
  input: CoyoteInput,
  nowMs: number,
  graceMs: number,
  dtSec: number,
): { world: CoyoteWorld; event: CoyoteEvent } {
  if (!world.alive) return { world, event: null };

  const next: CoyoteWorld = { ...world };
  const dt = Math.min(Math.max(dtSec, 0), 0.05);
  let event: CoyoteEvent = null;
  next.x += input.run ? COYOTE_STAGE.runSpeed * dt : 0;

  const overPlatform = next.x < COYOTE_STAGE.ledgeEnd || next.x >= COYOTE_STAGE.landStart;
  if (world.grounded && overPlatform) {
    next.y = standingY();
  } else {
    if (world.grounded) {
      next.grounded = false;
      next.leftAt = nowMs;
    }
    next.vy += COYOTE_STAGE.gravity * dt;
    next.y += next.vy * dt;
    // Land only when crossing the surface from above, never by drifting into a platform's side.
    if (overPlatform && next.vy >= 0 && world.y <= standingY() && next.y >= standingY()) {
      next.y = standingY();
      next.vy = 0;
      next.grounded = true;
      next.leftAt = null;
      next.jumped = false;
      if (next.x >= COYOTE_STAGE.landStart) {
        next.x -= COYOTE_STAGE.landStart;
        event = { type: "landed" };
      }
    }
  }

  // A landing on this frame has to be reported first, so it takes priority over a press.
  if (input.jump && !event && !next.jumped && !next.missed) {
    if (next.grounded) {
      next.vy = -COYOTE_STAGE.jumpSpeed;
      next.grounded = false;
      next.jumped = true;
      const earlyMs = ((COYOTE_STAGE.ledgeEnd - next.x) / COYOTE_STAGE.runSpeed) * 1000;
      event = { type: "ground-jump", earlyMs: Math.round(earlyMs) };
    } else {
      const lateMs = Math.max(0, nowMs - (next.leftAt ?? nowMs));
      if (graceMs > 0 && lateMs <= graceMs) {
        next.vy = -COYOTE_STAGE.jumpSpeed;
        next.jumped = true;
        event = { type: "coyote-jump", lateMs: Math.round(lateMs) };
      } else {
        next.missed = true;
        event = { type: "miss", lateMs: Math.round(lateMs) };
      }
    }
  }

  if (next.y > COYOTE_STAGE.height + 8) {
    next.alive = false;
    event = { type: "fell", cause: next.jumped ? "early" : next.missed ? "late" : "no-jump" };
  }

  return { world: next, event };
}

/** Text for the result line. Null means keep showing the current message. */
export function coyoteStatus(event: CoyoteEvent, graceMs: number): string | null {
  if (!event) return null;
  switch (event.type) {
    case "ground-jump":
      return `Normal jump, ${event.earlyMs} ms before the edge. Try pressing later.`;
    case "coyote-jump":
      return `Coyote jump saved. You pressed ${event.lateMs} ms after the edge. The dashed box shows the fall without it.`;
    case "miss":
      return graceMs === 0
        ? `Too late by ${event.lateMs} ms. With no grace window, any late press fails.`
        : `Window missed. You pressed ${event.lateMs} ms after the edge, and the window is ${graceMs} ms.`;
    case "fell":
      if (event.cause === "early") return "Jumped too early and fell short. Press closer to the edge.";
      if (event.cause === "no-jump") return "Fell without a jump. Press as the box passes the edge.";
      return null;
    case "landed":
      return null;
  }
}
