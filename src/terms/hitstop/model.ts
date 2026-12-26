// A fighter with a mallet and a straw dummy on a post. All times are in milliseconds of the game.
export type HitKind = "light" | "heavy";
export type Stops = "Attacker and target" | "Whole picture";

export interface HitSettings {
  light: number;
  heavy: number;
  who: Stops;
  shiver: boolean;
}

const FRAME = 1000 / 60;
export const HEALTH = 100;
export const CONTACT = { x: 384, y: 134 };

// contact: when the mallet lands. free: when the next swing may start. end: when the fighter stands again.
export const SWINGS = {
  light: { contact: 150, free: 330, end: 420, damage: 12, push: 210, sparks: 9 },
  heavy: { contact: 380, free: 640, end: 900, damage: 34, push: 560, sparks: 20 },
} as const;

export interface Pose {
  // Where the hip is, how far the body leans, and where the two feet stand.
  hip: number;
  height: number;
  lean: number;
  back: number;
  front: number;
  // The hands on a circle around the shoulder, and the way the mallet points. In degrees, 0 is to the right.
  reach: number;
  grip: number;
  mallet: number;
}

export const READY: Pose = { hip: 232, height: 180, lean: 5, back: 204, front: 262, reach: 38, grip: 18, mallet: -68 };
const LANDED: Pose = { hip: 262, height: 182, lean: 17, back: 212, front: 300, reach: 48, grip: 30, mallet: -40 };

type Key = [at: number, pose: Pose, ease: (t: number) => number];
const out = (t: number) => 1 - (1 - t) ** 3;
const into = (t: number) => t ** 3;
const both = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);

const KEYS: Record<HitKind, Key[]> = {
  light: [
    [90, { ...READY, hip: 236, lean: -3, reach: 36, grip: -45, mallet: -112 }, out],
    [SWINGS.light.contact, LANDED, into],
    [215, { ...LANDED, hip: 265, grip: 36, mallet: -24 }, out],
    [SWINGS.light.end, READY, both],
  ],
  heavy: [
    [290, { hip: 222, height: 185, lean: -16, back: 196, front: 250, reach: 40, grip: -122, mallet: -202 }, out],
    [SWINGS.heavy.contact, LANDED, into],
    [490, { ...LANDED, hip: 272, height: 190, lean: 27, front: 306, grip: 46, mallet: 2 }, out],
    [SWINGS.heavy.end, READY, both],
  ],
};

export interface Swing {
  kind: HitKind;
  // How far the swing itself is. This clock stands still during the stop.
  at: number;
  from: Pose;
  // How long the hit stood still, once it has landed.
  stopped: number | null;
}

export function poseOf(swing: Swing | null): Pose {
  if (!swing) return READY;
  let [start, last] = [0, swing.from];
  for (const [at, pose, ease] of KEYS[swing.kind]) {
    if (swing.at < at) {
      const t = ease((swing.at - start) / (at - start));
      const mix = (key: keyof Pose) => last[key] + (pose[key] - last[key]) * t;
      return Object.fromEntries(Object.keys(READY).map((key) => [key, mix(key as keyof Pose)])) as unknown as Pose;
    }
    [start, last] = [at, pose];
  }
  return last;
}

export type Point = readonly [x: number, y: number];

export const along = ([x, y]: Point, degrees: number, length: number): Point => {
  const angle = (degrees * Math.PI) / 180;
  return [x + Math.cos(angle) * length, y + Math.sin(angle) * length];
};

// The elbow or knee between two ends. bend 1 or -1 picks the side it points to.
export function jointOf([ax, ay]: Point, [bx, by]: Point, upper: number, lower: number, bend: 1 | -1): Point {
  const [dx, dy] = [bx - ax, by - ay];
  const apart = Math.min(Math.hypot(dx, dy), upper + lower - 0.01);
  const forward = (upper ** 2 - lower ** 2 + apart ** 2) / (2 * apart);
  const aside = Math.sqrt(Math.max(0, upper ** 2 - forward ** 2)) * bend;
  const length = Math.hypot(dx, dy) || 1;
  return [ax + (dx * forward - dy * aside) / length, ay + (dy * forward + dx * aside) / length];
}

export interface Body {
  hip: Point;
  shoulder: Point;
  hands: Point;
  // The middle of the mallet's head.
  mallet: Point;
}

const TORSO = 52;
export const HANDLE = 62;

export function bodyOf(pose: Pose): Body {
  const hip: Point = [pose.hip, pose.height];
  const shoulder = along(hip, pose.lean - 90, TORSO);
  const hands = along(shoulder, pose.grip, pose.reach);
  return { hip, shoulder, hands, mallet: along(hands, pose.mallet, HANDLE) };
}

export interface Spark {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
}

export interface Fight {
  swing: Swing | null;
  // A button pressed too early is remembered for the next swing.
  next: HitKind | null;
  stop: { kind: HitKind; left: number; total: number } | null;
  // How far the dummy has tipped over, in degrees, and how fast it tips, per second.
  tilt: number;
  spin: number;
  // How deep the mallet sits in the dummy, from 0 to 1.
  dent: number;
  // The clock of everything around the two: flags, sparks and the number that floats up.
  world: number;
  sparks: Spark[];
  number: { id: number; text: string; age: number } | null;
  health: number;
  hits: number;
  last: { kind: HitKind; stop: number; who: Stops } | null;
}

export const CALM: Fight = {
  swing: null,
  next: null,
  stop: null,
  tilt: 0,
  spin: 0,
  dent: 0,
  world: 0,
  sparks: [],
  number: null,
  health: HEALTH,
  hits: 0,
  last: null,
};

const SPARK_LIFE = 620;
const NUMBER_LIFE = 900;

export function press(fight: Fight, kind: HitKind): Fight {
  const { swing, stop } = fight;
  if (swing && (stop || swing.at < SWINGS[swing.kind].free)) return { ...fight, next: kind };
  return { ...fight, next: null, swing: { kind, at: 0, from: poseOf(swing), stopped: null } };
}

// The same hit always throws the same sparks, away from the mallet and a little up.
function sparksOf(kind: HitKind, hit: number): Spark[] {
  return Array.from({ length: SWINGS[kind].sparks }, (_, i) => {
    const angle = ((-100 + ((i * 47 + hit * 13) % 150)) * Math.PI) / 180;
    const speed = (kind === "heavy" ? 210 : 140) * (0.55 + ((i * 29 + hit * 7) % 50) / 50);
    return { id: hit * 100 + i, ...CONTACT, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0 };
  });
}

function land(fight: Fight, kind: HitKind, settings: HitSettings): Fight {
  const hits = fight.hits + 1;
  const stop = settings[kind];
  const { damage, contact } = SWINGS[kind];
  // A dummy with nothing left gets a new one before the next hit.
  const before = fight.health <= 0 ? HEALTH : fight.health;
  return {
    ...fight,
    hits,
    last: { kind, stop, who: settings.who },
    swing: { kind, at: contact, from: fight.swing?.from ?? READY, stopped: stop },
    stop: stop > 0 ? { kind, left: stop, total: stop } : null,
    dent: 1,
    sparks: [...fight.sparks, ...sparksOf(kind, hits)],
    number: { id: hits, text: String(damage), age: 0 },
    health: Math.max(0, before - damage),
    ...(stop > 0 ? {} : { spin: fight.spin + SWINGS[kind].push }),
  };
}

// The dummy is a spring: it tips over, swings back past the middle and comes to rest.
const STIFF = 62;
const DRAG = 5.2;

function moveWorld(fight: Fight, ms: number): Fight {
  const dt = ms / 1000;
  const sparks = fight.sparks
    .map((spark) => ({
      ...spark,
      x: spark.x + spark.vx * dt,
      y: Math.min(250, spark.y + spark.vy * dt),
      vy: spark.vy + 620 * dt,
      age: spark.age + ms,
    }))
    .filter(({ age }) => age < SPARK_LIFE);
  const number = fight.number && { ...fight.number, age: fight.number.age + ms };
  return { ...fight, world: fight.world + ms, sparks, number: number && number.age < NUMBER_LIFE ? number : null };
}

function moveFighters(fight: Fight, ms: number, settings: HitSettings): Fight {
  const dt = ms / 1000;
  const spin = fight.spin + (-STIFF * fight.tilt - DRAG * fight.spin) * dt;
  let next: Fight = { ...fight, spin, tilt: fight.tilt + spin * dt, dent: Math.max(0, fight.dent - ms / 110) };
  if (!next.swing) return next;
  const swing = { ...next.swing, at: next.swing.at + ms };
  const { contact, free, end } = SWINGS[swing.kind];
  if (swing.stopped === null && swing.at >= contact) return land(next, swing.kind, settings);
  next = { ...next, swing };
  if (next.next && swing.at >= free) return press({ ...next, next: null }, next.next);
  return swing.at >= end ? { ...next, swing: null } : next;
}

// One small step. The stop holds the two fighters, and the rest of the picture only when it is asked to.
function step(fight: Fight, ms: number, settings: HitSettings): Fight {
  const { stop } = fight;
  if (!stop) return moveWorld(moveFighters(fight, ms, settings), ms);
  const around = settings.who === "Whole picture" ? fight : moveWorld(fight, ms);
  if (stop.left > ms) return { ...around, stop: { ...stop, left: stop.left - ms } };
  return { ...around, stop: null, spin: around.spin + SWINGS[stop.kind].push };
}

const STEP = FRAME / 4;

export function advance(fight: Fight, ms: number, settings: HitSettings): Fight {
  let now = fight;
  for (let left = ms; left > 0.001; left -= STEP) now = step(now, Math.min(STEP, left), settings);
  return now;
}

export const isOver = ({ swing, stop, tilt, spin, sparks, number }: Fight) =>
  !swing && !stop && sparks.length === 0 && !number && Math.abs(tilt) < 0.15 && Math.abs(spin) < 1.5;

// Side to side, 3 units at most, and calming down.
export function shiverOf({ stop }: Fight, shiver: boolean) {
  if (!stop || !shiver) return 0;
  const passed = stop.total - stop.left;
  return 3 * Math.cos(passed / 9) * Math.max(0.35, 1 - passed / 400);
}

// With less motion the picture only changes between standing ready and the blow itself.
export function stillOf(fight: Fight): Fight {
  const { stop, hits, number } = fight;
  const still = { ...fight, world: 0, number: number && { ...number, age: 0 } };
  if (!stop) return { ...still, swing: null, tilt: 0, dent: 0, sparks: [] };
  return { ...still, sparks: moveWorld({ ...CALM, sparks: sparksOf(stop.kind, hits) }, 90).sparks };
}

const framesOf = (ms: number) => Math.round(ms / FRAME);
const countFrames = (count: number) => `${count} ${count === 1 ? "frame" : "frames"}`;
export const inFrames = (ms: number) => countFrames(framesOf(ms));

export function tellHit({ kind, stop, who }: NonNullable<Fight["last"]>) {
  const hit = `${kind === "light" ? "Light" : "Heavy"} hit, ${SWINGS[kind].damage} damage.`;
  if (stop === 0) return `${hit} Nothing stopped.`;
  const still = who === "Whole picture" ? "The whole picture" : "Attacker and target";
  return `${hit} ${still} stood still for ${stop} ms, about ${inFrames(stop)}.`;
}

// The meter lines up both hits at the moment they land, so their stops can be compared.
export const LANDS_AT = 24;
export const METER_FRAMES = 78;
export const meterPercent = (ms: number) => ((LANDS_AT + ms / FRAME) / METER_FRAMES) * 100;

// Where on the meter the swing is now, counting the time it stood still.
export function playhead({ swing, stop }: Fight): number | null {
  if (!swing) return null;
  const { contact } = SWINGS[swing.kind];
  const stood = stop ? stop.total - stop.left : (swing.stopped ?? 0);
  return Math.min(100, meterPercent(swing.at - contact + stood));
}

const STUCK = 350;
const SLOW = 100;
// Two stops closer than this feel alike.
const APART = 3;

export function judge({ light, heavy }: HitSettings): { ok: boolean; text: string } {
  if (light === 0 && heavy === 0) {
    return { ok: false, text: "Nothing ever stops, so the mallet seems to pass right through. Even the heavy hit feels light." };
  }
  if (Math.max(light, heavy) > STUCK) {
    return { ok: false, text: "Past a third of a second it looks as if the game is stuck. Save that for the last, biggest hit." };
  }
  const more = framesOf(heavy) - framesOf(light);
  if (more < 0) {
    return { ok: false, text: "The light hit stops longer than the heavy one, so the light one feels heavier." };
  }
  if (more === 0) {
    return { ok: false, text: "Both hits stop for the same number of frames, so the two feel the same." };
  }
  if (more < APART) {
    return { ok: false, text: `The heavy hit stops only ${countFrames(more)} longer. That is hard to feel, so give it more.` };
  }
  if (light > SLOW) {
    return { ok: false, text: "Light hits come one after another. With a stop this long in each, the fight drags." };
  }
  return { ok: true, text: "The heavy hit stops longer than the light one, so you feel which is which without reading the damage." };
}
