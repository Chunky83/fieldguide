export type Look = "Black and white" | "Flipped colors" | "Two colors";

export interface ImpactSettings {
  frames: number;
  look: Look;
  lines: boolean;
  bids: boolean;
}

// Film shows 24 pictures a second, and impact frames are counted in those.
export const FRAME = 1000 / 24;
export const FALL = 5 * FRAME;
const SETTLE = 9 * FRAME;
// Flashes this far apart never come more than three times in a second, which could start a seizure.
export const APART = 400;

export interface Pose {
  // The stamp in the air: how big it looks, how high it is, how far it leans, how much of it shows.
  scale: number;
  lift: number;
  tilt: number;
  ink: number;
  // How far the card gives way, from 0 to 1. Below 0 it swings back.
  push: number;
  impact: boolean;
}

export const DOWN: Pose = { scale: 1, lift: 0, tilt: 0, ink: 1, push: 0, impact: false };
export const AWAY: Pose = { ...DOWN, ink: 0 };

export const lengthOf = (frames: number) => FALL + frames * FRAME + SETTLE;

export function poseAt(ms: number, frames: number): Pose {
  if (ms < FALL) {
    const way = ms / FALL;
    const near = way ** 2.4;
    return {
      scale: 2.1 - 1.1 * near,
      lift: 1 - near,
      tilt: 14 * (1 - near),
      ink: Math.min(1, way * 3),
      push: 0,
      impact: false,
    };
  }
  const since = ms - FALL - frames * FRAME;
  // Nothing moves while the impact frame shows.
  if (since < 0) return { ...DOWN, scale: 0.94, push: 1, impact: true };
  const left = Math.exp(-since / 80) * Math.cos(since / 36);
  return { ...DOWN, scale: 1 - 0.06 * left, push: left };
}

export type Moment = "before" | "impact" | "hit" | "after";

export interface Still {
  id: number;
  moment: Moment;
  pose: Pose;
}

// Six pictures of the film, from two before the stamp lands.
export function filmStrip(frames: number): Still[] {
  return Array.from({ length: 6 }, (_, i) => {
    const pose = poseAt(FALL + (i - 1.5) * FRAME, frames);
    const moment = i < 2 ? "before" : pose.impact ? "impact" : i === 2 ? "hit" : "after";
    return { id: i + 1, moment, pose };
  });
}

export const flashTime = (frames: number) => Math.round(frames * FRAME);

// Thin wedges around the spot, each ending at its own distance. The same ones every time.
export function speedLines(x: number, y: number): string[] {
  const noise = (n: number) => {
    const s = Math.sin(n * 127.1) * 43758.5453;
    return s - Math.floor(s);
  };
  const count = 54;
  return Array.from({ length: count }, (_, i) => {
    const angle = ((i + noise(i + 1) * 0.8) / count) * Math.PI * 2;
    const inner = 118 + 70 * noise(i + 60);
    const half = 0.005 + 0.013 * noise(i + 120);
    const at = (turn: number, far: number) =>
      `${(x + Math.cos(turn) * far).toFixed(1)} ${(y + Math.sin(turn) * far).toFixed(1)}`;
    return `M${at(angle, inner)}L${at(angle - half, 640)}L${at(angle + half, 640)}Z`;
  });
}

export function judge({ frames, bids }: ImpactSettings): { ok: boolean; text: string } {
  if (frames === 0) return { ok: false, text: "No impact frame. The card shakes a little, and the hit is easy to miss." };
  if (bids) return { ok: false, text: "Every bid flashes too, so the sale is nothing special any more." };
  const long = `${flashTime(frames)} ms`;
  if (frames === 1) return { ok: true, text: `One frame, ${long}. Too short to look at, long enough to feel.` };
  if (frames === 2) return { ok: true, text: `Two frames, ${long}. Still one hit, and heavier.` };
  return { ok: true, text: `Three frames, ${long}, and that is the limit. Any longer, and people see a picture, not a hit.` };
}
