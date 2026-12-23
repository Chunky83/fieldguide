export const COYOTE_STAGE = {
  width: 640,
  height: 240,
  player: 22,
  startX: 48,
  platformTop: 188,
  ledgeEnd: 340,
  landStart: 470,
  gravity: 1400,
  jumpSpeed: 460,
  runSpeed: 210,
} as const;

export interface CoyoteWorld {
  x: number;
  y: number;
  vy: number;
  grounded: boolean;
  leftAt: number | null;
  alive: boolean;
  jumped: boolean;
}

export interface CoyoteInput {
  run: boolean;
  jump: boolean;
}

export type CoyoteEvent =
  | { type: "ground-jump" }
  | { type: "coyote-jump"; lateMs: number }
  | { type: "miss"; lateMs: number }
  | { type: "fell" }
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
  };
}

function supported(world: CoyoteWorld) {
  const feet = world.y + COYOTE_STAGE.player;
  const onLedge = world.x + COYOTE_STAGE.player > 8 && world.x < COYOTE_STAGE.ledgeEnd;
  const onLand =
    world.x + COYOTE_STAGE.player > COYOTE_STAGE.landStart &&
    world.x < COYOTE_STAGE.width;
  return (onLedge || onLand) && feet >= COYOTE_STAGE.platformTop - 1.5 && world.vy >= 0;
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
  next.x += input.run ? COYOTE_STAGE.runSpeed * dt : 0;

  if (supported(next)) {
    next.grounded = true;
    next.y = standingY();
    next.vy = 0;
    next.leftAt = null;
  } else {
    if (next.grounded) next.leftAt = nowMs;
    next.grounded = false;
    next.vy += COYOTE_STAGE.gravity * dt;
    next.y += next.vy * dt;
  }

  let event: CoyoteEvent = null;
  if (input.jump) {
    const lateMs = next.leftAt == null ? 0 : Math.max(0, nowMs - next.leftAt);
    const inWindow =
      next.leftAt != null && lateMs <= graceMs && next.vy >= 0 && !next.grounded;
    if (next.grounded) {
      next.vy = -COYOTE_STAGE.jumpSpeed;
      next.grounded = false;
      next.jumped = true;
      event = { type: "ground-jump" };
    } else if (inWindow) {
      next.vy = -COYOTE_STAGE.jumpSpeed;
      next.jumped = true;
      event = { type: "coyote-jump", lateMs: Math.round(lateMs) };
    } else {
      event = { type: "miss", lateMs: Math.round(lateMs) };
    }
  }

  if (next.y > COYOTE_STAGE.height + 8) {
    next.alive = false;
    event = event ?? { type: "fell" };
  }

  return { world: next, event };
}

export function coyoteStatus(event: CoyoteEvent, graceMs: number): string | null {
  if (!event) return null;
  if (event.type === "ground-jump") return "Jump from solid ground.";
  if (event.type === "coyote-jump") {
    return `Coyote jump saved (+${event.lateMs}ms after ledge)`;
  }
  if (event.type === "miss") {
    return event.lateMs > 0
      ? `Window missed (+${event.lateMs}ms)`
      : `Jump missed. The grace window is ${graceMs} ms.`;
  }
  return "Fell past the ledge. Reset the stage and try again.";
}
