import { BufferAttribute, BufferGeometry } from "three";
import { meshOcclusion, type Spot, type Surface } from "@/lib/meshOcclusion";

export const RADIUS = 1.5;
export const RAYS = 256;
const RINGS = 4;
const DEPTH = 0.5;
const AROUND = 128;
// The rays can't tell a coarser ball from the one that is drawn, and find their way through it faster.
const AROUND_FOR_RAYS = 32;
// From the middle of one groove to the middle of the next: floor, steep wall, ridge, steep wall, floor.
// For each stretch, where it ends as a share of that width, how deep it is there, and its steps.
const STRETCHES = [
  [0.32, DEPTH, 5],
  [0.41, 0, 6],
  [0.59, 0, 4],
  [0.68, DEPTH, 6],
  [1, DEPTH, 5],
] as const;

type Pair = readonly [out: number, up: number];
interface Corner {
  at: Pair;
  normal: Pair;
}

// The outline from one pole to the other. Neighboring stretches don't share a corner, so the creases
// stay sharp while the ridges and floors stay round.
function outline(): Corner[][] {
  const width = Math.PI / RINGS;
  const stretches: Corner[][] = [];
  for (let ring = 0; ring < RINGS; ring++) {
    let [from, high] = [0, RADIUS - DEPTH];
    for (const [to, depth, steps] of STRETCHES) {
      const low = RADIUS - depth;
      const [a, b] = [from, to].map((share) => (ring + share) * width);
      const start: Pair = [high * Math.sin(a), high * Math.cos(a)];
      const run: Pair = [low * Math.sin(b) - start[0], low * Math.cos(b) - start[1]];
      const length = Math.hypot(...run);
      stretches.push(
        Array.from({ length: steps + 1 }, (_, step) => {
          const part = step / steps;
          if (high !== low) {
            const at: Pair = [start[0] + run[0] * part, start[1] + run[1] * part];
            return { at, normal: [-run[1] / length, run[0] / length] };
          }
          const angle = a + (b - a) * part;
          const normal: Pair = [Math.sin(angle), Math.cos(angle)];
          return { at: [low * normal[0], low * normal[1]], normal };
        }),
      );
      [from, high] = [to, low];
    }
  }
  return stretches;
}

// Turns the outline around the ball's up axis. Each of its corners becomes a circle of them.
function turned(stretches: Corner[][], around: number): Surface & { normals: Float32Array } {
  const corners = stretches.flat();
  const positions = new Float32Array(corners.length * (around + 1) * 3);
  const normals = new Float32Array(positions.length);
  corners.forEach(({ at, normal }, circle) => {
    for (let turn = 0; turn <= around; turn++) {
      const [cos, sin] = [Math.cos((turn / around) * 2 * Math.PI), Math.sin((turn / around) * 2 * Math.PI)];
      const corner = (circle * (around + 1) + turn) * 3;
      positions.set([at[0] * cos, at[1], at[0] * sin], corner);
      normals.set([normal[0] * cos, normal[1], normal[0] * sin], corner);
    }
  });
  const triangles: number[] = [];
  let circle = 0;
  for (const { length } of stretches) {
    for (const last = circle + length - 1; circle < last; circle++) {
      for (let turn = 0; turn < around; turn++) {
        const a = circle * (around + 1) + turn;
        const b = a + around + 1;
        triangles.push(a, b + 1, b, a, a + 1, b + 1);
      }
    }
    circle++;
  }
  return { positions, normals, triangles: new Uint32Array(triangles) };
}

// How open each corner of the outline is. The ball looks the same all the way round, so one spot
// speaks for its whole circle, and the lower half mirrors the upper one.
function openness(stretches: Corner[][]) {
  const spots = stretches.flatMap((corners) =>
    corners.map(({ at, normal }, i): Spot => {
      // A spot right in a crease would lie on two surfaces at once.
      const next = i === 0 ? corners[1].at : i === corners.length - 1 ? corners[i - 1].at : at;
      const [out, up] = [0, 1].map((axis) => at[axis] + (next[axis] - at[axis]) * 0.02);
      return { at: [out, up, 0], normal: [...normal, 0] };
    }),
  );
  const upper = meshOcclusion(turned(stretches, AROUND_FOR_RAYS), spots.slice(0, Math.ceil(spots.length / 2)), RAYS);
  return spots.map((_, i) => upper[Math.min(i, spots.length - 1 - i)]);
}

function bake() {
  const stretches = outline();
  const { positions, normals, triangles } = turned(stretches, AROUND);
  const ao = Float32Array.from(openness(stretches).flatMap((open) => Array<number>(AROUND + 1).fill(open)));
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new BufferAttribute(normals, 3));
  geometry.setAttribute("ao", new BufferAttribute(ao, 1));
  geometry.setIndex(new BufferAttribute(triangles, 1));
  return geometry;
}

let made: BufferGeometry | undefined;

// A ball cut with rings, with each corner's ambient occlusion stored in it as `ao`. The rays take a
// moment, so they are cast for the first picture that asks and the result is kept.
export function ringedBall() {
  made ??= bake();
  return made;
}
