import { LIFT, spiral } from "@/lib/occlusion";

// Ambient occlusion for any mesh of triangles, searched through a tree of boxes. `occlusion.ts` is
// for a few exact solids, with a limit on how far away a surface still counts.
export type Vec = [number, number, number];

export interface Surface {
  // x, y and z of every corner.
  positions: Float32Array;
  // The three corners of every triangle.
  triangles: Uint32Array;
}

// A point on a surface and the way it faces.
export interface Spot {
  at: Vec;
  normal: Vec;
}

// A box around some of the triangles. A leaf holds them, any other box holds two smaller ones.
interface Box {
  low: Vec;
  high: Vec;
  triangles: number[];
  halves: Box[];
}

function boxAround(surface: Surface, middles: Float32Array, list: number[]): Box {
  const low: Vec = [Infinity, Infinity, Infinity];
  const high: Vec = [-Infinity, -Infinity, -Infinity];
  for (const triangle of list) {
    for (let corner = 0; corner < 3; corner++) {
      const at = surface.triangles[triangle * 3 + corner] * 3;
      for (let axis = 0; axis < 3; axis++) {
        low[axis] = Math.min(low[axis], surface.positions[at + axis]);
        high[axis] = Math.max(high[axis], surface.positions[at + axis]);
      }
    }
  }
  if (list.length <= 4) return { low, high, triangles: list, halves: [] };

  const sizes = high.map((value, axis) => value - low[axis]);
  const longest = sizes.indexOf(Math.max(...sizes));
  const sorted = list.sort((a, b) => middles[a * 3 + longest] - middles[b * 3 + longest]);
  const half = sorted.length >> 1;
  const halves = [sorted.slice(0, half), sorted.slice(half)].map((part) => boxAround(surface, middles, part));
  return { low, high, triangles: [], halves };
}

function boxes(surface: Surface) {
  const { positions, triangles } = surface;
  const middles = new Float32Array(triangles.length);
  for (let i = 0; i < triangles.length; i++) {
    const triangle = i - (i % 3);
    for (let axis = 0; axis < 3; axis++) middles[triangle + axis] += positions[triangles[i] * 3 + axis] / 3;
  }
  return boxAround(surface, middles, Array.from({ length: triangles.length / 3 }, (_, i) => i));
}

function reaches(box: Box, from: Vec, inverse: Vec) {
  let near = 0;
  let far = Infinity;
  for (let axis = 0; axis < 3; axis++) {
    const a = (box.low[axis] - from[axis]) * inverse[axis];
    const b = (box.high[axis] - from[axis]) * inverse[axis];
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
  }
  return near <= far;
}

// Möller and Trumbore's test, for either side of the triangle.
function hits({ positions, triangles }: Surface, triangle: number, from: Vec, way: Vec) {
  const a = triangles[triangle * 3] * 3;
  const b = triangles[triangle * 3 + 1] * 3;
  const c = triangles[triangle * 3 + 2] * 3;
  const ux = positions[b] - positions[a];
  const uy = positions[b + 1] - positions[a + 1];
  const uz = positions[b + 2] - positions[a + 2];
  const vx = positions[c] - positions[a];
  const vy = positions[c + 1] - positions[a + 1];
  const vz = positions[c + 2] - positions[a + 2];
  const px = way[1] * vz - way[2] * vy;
  const py = way[2] * vx - way[0] * vz;
  const pz = way[0] * vy - way[1] * vx;
  const volume = ux * px + uy * py + uz * pz;
  if (Math.abs(volume) < 1e-12) return false;
  const sx = from[0] - positions[a];
  const sy = from[1] - positions[a + 1];
  const sz = from[2] - positions[a + 2];
  const s = (sx * px + sy * py + sz * pz) / volume;
  if (s < 0 || s > 1) return false;
  const qx = sy * uz - sz * uy;
  const qy = sz * ux - sx * uz;
  const qz = sx * uy - sy * ux;
  const t = (way[0] * qx + way[1] * qy + way[2] * qz) / volume;
  if (t < 0 || s + t > 1) return false;
  return (vx * qx + vy * qy + vz * qz) / volume > 0;
}

function blocked(surface: Surface, root: Box, from: Vec, way: Vec) {
  const inverse: Vec = [1 / way[0], 1 / way[1], 1 / way[2]];
  const left = [root];
  for (let box = left.pop(); box; box = left.pop()) {
    if (!reaches(box, from, inverse)) continue;
    for (const triangle of box.triangles) if (hits(surface, triangle, from, way)) return true;
    left.push(...box.halves);
  }
  return false;
}

// Two directions at right angles to the normal and to each other (Duff and others, 2017).
function across([x, y, z]: Vec): [Vec, Vec] {
  const sign = z < 0 ? -1 : 1;
  const a = -1 / (sign + z);
  const b = x * y * a;
  return [
    [1 + sign * x * x * a, sign * b, -sign * x],
    [b, sign + y * y * a, -y],
  ];
}

// How open each spot is: the share of its rays that leave without hitting the surface.
export function meshOcclusion(surface: Surface, spots: readonly Spot[], rays = 256): number[] {
  const root = boxes(surface);
  const directions = spiral(rays);
  return spots.map(({ at, normal }) => {
    const [side, up] = across(normal);
    const from = at.map((part, axis) => part + normal[axis] * LIFT) as Vec;
    const way: Vec = [0, 0, 0];
    let open = 0;
    for (const [x, y, z] of directions) {
      for (let axis = 0; axis < 3; axis++) way[axis] = side[axis] * x + up[axis] * y + normal[axis] * z;
      if (!blocked(surface, root, from, way)) open++;
    }
    return open / rays;
  });
}
