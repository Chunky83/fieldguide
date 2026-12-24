// One drop, in game milliseconds: fall, land, maybe jump, settle.
export const DROP = {
  landing: 700,
  hop: 300,
  // The last moment that takes a press. The time axis goes on until a hop begun here is over.
  end: 1100,
  span: 1400,
  settle: 100,
  frame: 1000 / 60,
  // Where the picture rests when nothing is playing.
  rest: 300,
} as const;

// From this window on, the page says that it is too long. The first example sits just inside it.
export const TOO_LONG = 250;

const EXAMPLES = [DROP.landing - TOO_LONG, DROP.landing - 90];

export type PressKind = "kept" | "lost" | "ground";

export function pressKind(at: number, landing: number, windowMs: number): PressKind {
  if (at > landing) return "ground";
  return landing - at <= windowMs ? "kept" : "lost";
}

export function countsForLanding(at: number, landing: number, windowMs: number) {
  return pressKind(at, landing, windowMs) === "kept";
}

export interface Press {
  id: number;
  at: number;
}

export interface Drop {
  clock: number;
  presses: Press[];
  // The presses shown before the person has made one. They never count in the tally.
  example: boolean;
  landed: boolean;
  jumpAt: number | null;
}

export interface Change {
  drop: Drop;
  jumps: number;
  lost: number;
  message: string | null;
}

export function newDrop(example: boolean): Drop {
  return {
    clock: 0,
    presses: example ? EXAMPLES.map((at, id) => ({ id, at })) : [],
    example,
    landed: false,
    jumpAt: null,
  };
}

export function restingDrop(): Drop {
  return { ...newDrop(true), clock: DROP.rest };
}

export function isOver(drop: Drop) {
  return drop.clock >= Math.max(DROP.end, (drop.jumpAt ?? 0) + DROP.hop + DROP.settle);
}

// A result is judged with the window of its landing, so it can't be shown with another one.
export function isStale(drop: Drop) {
  return drop.landed && !drop.example;
}

export function dropMessage(at: number, windowMs: number): string {
  const kind = pressKind(at, DROP.landing, windowMs);
  const early = Math.round(DROP.landing - at);
  if (kind === "ground") {
    return `Ordinary jump: you pressed ${-early} ms after landing.`;
  }
  const when = early === 0 ? "on the landing frame" : `${early} ms before landing`;
  if (kind === "kept") return `Kept: you pressed ${when}, so it jumped on touchdown.`;
  return windowMs === 0
    ? `Lost: you pressed ${when}. With no window, only the landing frame counts.`
    : `Lost: you pressed ${when}, and the window is ${windowMs} ms.`;
}

export function advanceDrop(drop: Drop, ms: number, windowMs: number): Change {
  const next: Drop = { ...drop, clock: drop.clock + Math.max(0, ms) };
  if (next.landed || next.clock < DROP.landing) return { drop: next, jumps: 0, lost: 0, message: null };

  next.landed = true;
  const kept = next.presses.filter((press) => countsForLanding(press.at, DROP.landing, windowMs));
  if (kept.length > 0) next.jumpAt = DROP.landing;
  if (next.example) return { drop: next, jumps: 0, lost: 0, message: null };

  const lost = next.presses.filter((press) => pressKind(press.at, DROP.landing, windowMs) === "lost");
  const told = kept.at(-1) ?? lost.at(-1);
  return {
    drop: next,
    jumps: kept.length > 0 ? 1 : 0,
    lost: lost.length,
    message: told ? dropMessage(told.at, windowMs) : null,
  };
}

export function pressJump(drop: Drop, windowMs: number): Change {
  const none = { jumps: 0, lost: 0 };
  // From the landing on, a press belongs to its frame, so the landing frame can be hit without a window.
  const frame = Math.floor(drop.clock / DROP.frame + 1e-6) * DROP.frame;
  // A slow computer can bring a press in just past the end.
  const at = Math.min(DROP.end, Math.round(drop.clock < DROP.landing ? drop.clock : frame));
  if (drop.jumpAt !== null && !drop.example) {
    return { ...none, drop, message: "One jump for each drop. Press again on the next one." };
  }
  // The first press takes the examples away.
  const presses = drop.example ? [] : drop.presses;
  const press = { id: (presses.at(-1)?.id ?? -1) + 1, at };
  const next: Drop = { ...drop, example: false, jumpAt: null, presses: [...presses, press] };
  if (!next.landed) return { ...none, drop: next, message: null };

  // The landing has been judged, so this one jumps from the ground.
  next.jumpAt = at;
  return { drop: next, jumps: 1, lost: 0, message: dropMessage(at, windowMs) };
}
