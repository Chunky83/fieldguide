export type Vec3 = readonly [number, number, number];

export type Solid =
  | { kind: "sphere"; center: Vec3; radius: number }
  // Axis-aligned, `half` is half of each side.
  | { kind: "box"; center: Vec3; half: Vec3 }
  // Everything below this height.
  | { kind: "plane"; height: number };

export interface BakeOptions {
  // A surface farther away than this does not count.
  reach: number;
  rays: number;
}

// Keeps a ray from hitting the surface it starts on.
export const LIFT = 1e-4;
const EPSILON = 1e-7;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

// Each function says how far along the ray the solid begins, or Infinity. Starting inside counts as 0.
export function raySphere(
  ox: number, oy: number, oz: number,
  dx: number, dy: number, dz: number,
  center: Vec3, radius: number,
): number {
  const x = ox - center[0];
  const y = oy - center[1];
  const z = oz - center[2];
  const half = x * dx + y * dy + z * dz;
  const under = half * half - (x * x + y * y + z * z - radius * radius);
  if (under <= 0) return Infinity;
  const root = Math.sqrt(under);
  return root - half > EPSILON ? Math.max(0, -half - root) : Infinity;
}

export function rayBox(
  ox: number, oy: number, oz: number,
  dx: number, dy: number, dz: number,
  center: Vec3, half: Vec3,
): number {
  // Written out axis by axis, because a bake runs this about a million times.
  const x = ox - center[0];
  const y = oy - center[1];
  const z = oz - center[2];
  // Along a side the ray never enters or leaves: it is between the two faces all the way, or never.
  if (dx === 0 && Math.abs(x) >= half[0]) return Infinity;
  if (dy === 0 && Math.abs(y) >= half[1]) return Infinity;
  if (dz === 0 && Math.abs(z) >= half[2]) return Infinity;
  const wideX = dx === 0 ? Infinity : Math.abs(half[0] / dx);
  const wideY = dy === 0 ? Infinity : Math.abs(half[1] / dy);
  const wideZ = dz === 0 ? Infinity : Math.abs(half[2] / dz);
  const midX = dx === 0 ? 0 : -x / dx;
  const midY = dy === 0 ? 0 : -y / dy;
  const midZ = dz === 0 ? 0 : -z / dz;
  const far = Math.min(midX + wideX, midY + wideY, midZ + wideZ);
  if (far <= EPSILON) return Infinity;
  const near = Math.max(midX - wideX, midY - wideY, midZ - wideZ);
  return near < far - EPSILON ? Math.max(0, near) : Infinity;
}

export function rayPlane(oy: number, dy: number, height: number): number {
  return dy < 0 ? Math.max(0, (height - oy) / dy) : Infinity;
}

function distanceTo(solid: Solid, x: number, y: number, z: number) {
  if (solid.kind === "plane") return y - solid.height;
  const { center } = solid;
  if (solid.kind === "sphere") return Math.hypot(x - center[0], y - center[1], z - center[2]) - solid.radius;
  const { half } = solid;
  return Math.hypot(
    Math.max(0, Math.abs(x - center[0]) - half[0]),
    Math.max(0, Math.abs(y - center[1]) - half[1]),
    Math.max(0, Math.abs(z - center[2]) - half[2]),
  );
}

// Strictly within: a point on the face of a solid is not buried in it.
function inside(solid: Exclude<Solid, { kind: "plane" }>, x: number, y: number, z: number) {
  const { center } = solid;
  if (solid.kind === "sphere") return Math.hypot(x - center[0], y - center[1], z - center[2]) < solid.radius;
  const { half } = solid;
  return (
    Math.abs(x - center[0]) < half[0] && Math.abs(y - center[1]) < half[1] && Math.abs(z - center[2]) < half[2]
  );
}

// How far along the ray the solid begins, or Infinity.
function hit(solid: Solid, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number) {
  if (solid.kind === "plane") return rayPlane(oy, dy, solid.height);
  if (solid.kind === "sphere") return raySphere(ox, oy, oz, dx, dy, dz, solid.center, solid.radius);
  return rayBox(ox, oy, oz, dx, dy, dz, solid.center, solid.half);
}

// A solid that lies wholly behind a surface can't block it.
function reaches(solid: Solid, x: number, y: number, z: number, nx: number, ny: number, nz: number) {
  // A turned ground has a normal a hair off straight up, which must not count as tilted.
  if (solid.kind === "plane") return ny < 1 - 1e-6 || y < solid.height;
  const { center } = solid;
  const toCenter = (center[0] - x) * nx + (center[1] - y) * ny + (center[2] - z) * nz;
  if (solid.kind === "sphere") return toCenter + solid.radius > 0;
  const { half } = solid;
  return toCenter + half[0] * Math.abs(nx) + half[1] * Math.abs(ny) + half[2] * Math.abs(nz) > 0;
}

// Cosine-weighted directions around +z, spread along a golden spiral.
export function spiral(rays: number) {
  return Array.from({ length: rays }, (_, i) => {
    const part = (i + 0.5) / rays;
    const out = Math.sqrt(part);
    const turn = i * GOLDEN_ANGLE;
    return [out * Math.cos(turn), out * Math.sin(turn), Math.sqrt(1 - part)] as const;
  });
}

// Seeded by the spot, so a bake never changes from one run to the next.
function turnFor(x: number, y: number, z: number) {
  const value = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return (value - Math.floor(value)) * 2 * Math.PI;
}

// Whether a spot on a surface lies within another solid, where no light gets at all.
export function isBuried(solids: readonly Solid[], x: number, y: number, z: number) {
  return solids.some((solid) => (solid.kind === "plane" ? y < solid.height : inside(solid, x, y, z)));
}

// For each point, the share of rays over its hemisphere that get away: 1 is fully open.
// `points` and `normals` hold x, y, z for one point after another, and normals have length 1.
export function bakeOcclusion(
  points: ArrayLike<number>,
  normals: ArrayLike<number>,
  solids: readonly Solid[],
  { reach, rays }: BakeOptions,
): Float32Array {
  const directions = Float64Array.from(spiral(rays).flat());
  const open = new Float32Array(points.length / 3);
  const near: Solid[] = [];
  for (let i = 0; i < open.length; i++) {
    const nx = normals[3 * i];
    const ny = normals[3 * i + 1];
    const nz = normals[3 * i + 2];
    const ox = points[3 * i] + nx * LIFT;
    const oy = points[3 * i + 1] + ny * LIFT;
    const oz = points[3 * i + 2] + nz * LIFT;
    if (isBuried(solids, ox, oy, oz)) continue;
    near.length = 0;
    for (const solid of solids) {
      if (distanceTo(solid, ox, oy, oz) <= reach && reaches(solid, ox, oy, oz, nx, ny, nz)) near.push(solid);
    }
    if (near.length === 0) {
      open[i] = 1;
      continue;
    }
    // Two directions along the surface, at right angles to the normal and to each other.
    const sign = nz >= 0 ? 1 : -1;
    const a = -1 / (sign + nz);
    const b = nx * ny * a;
    const sx = 1 + sign * nx * nx * a;
    const sy = sign * b;
    const sz = -sign * nx;
    const tx = b;
    const ty = sign + ny * ny * a;
    const tz = -ny;
    const turn = turnFor(points[3 * i], points[3 * i + 1], points[3 * i + 2]);
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    let free = 0;
    for (let ray = 0; ray < directions.length; ray += 3) {
      const x = directions[ray];
      const y = directions[ray + 1];
      const up = directions[ray + 2];
      const s = x * cos - y * sin;
      const t = x * sin + y * cos;
      const dx = sx * s + tx * t + nx * up;
      const dy = sy * s + ty * t + ny * up;
      const dz = sz * s + tz * t + nz * up;
      let blocked = false;
      for (let k = 0; k < near.length && !blocked; k++) {
        blocked = hit(near[k], ox, oy, oz, dx, dy, dz) <= reach;
      }
      if (!blocked) free++;
    }
    open[i] = free / rays;
  }
  return open;
}

// For each point, the share of the sun's disc that no solid hides. `toSun` has length 1, and
// `spread` is the disc's radius seen from one unit away: the wider it is, the softer the shadows.
export function bakeSunlight(
  points: ArrayLike<number>,
  normals: ArrayLike<number>,
  solids: readonly Solid[],
  { toSun, spread, rays }: { toSun: Vec3; spread: number; rays: number },
): Float32Array {
  const [x, y, z] = toSun;
  const flat = Math.hypot(x, z);
  // Two directions across the disc: one level, one at right angles to it.
  const across: Vec3 = flat > 0 ? [z / flat, 0, -x / flat] : [1, 0, 0];
  const along: Vec3 = flat > 0 ? [(-x * y) / flat, flat, (-z * y) / flat] : [0, 0, 1];
  const directions = spiral(rays).map(([s, t]) => {
    const [dx, dy, dz] = toSun.map((part, axis) => part + spread * (s * across[axis] + t * along[axis]));
    const length = Math.hypot(dx, dy, dz);
    return [dx / length, dy / length, dz / length] as const;
  });
  const lit = new Float32Array(points.length / 3);
  for (let i = 0; i < lit.length; i++) {
    const nx = normals[3 * i];
    const ny = normals[3 * i + 1];
    const nz = normals[3 * i + 2];
    // Turned away from the sun.
    if (nx * x + ny * y + nz * z <= 0) continue;
    const ox = points[3 * i] + nx * LIFT;
    const oy = points[3 * i + 1] + ny * LIFT;
    const oz = points[3 * i + 2] + nz * LIFT;
    let free = 0;
    for (const [dx, dy, dz] of directions) {
      if (solids.every((solid) => hit(solid, ox, oy, oz, dx, dy, dz) === Infinity)) free++;
    }
    lit[i] = free / rays;
  }
  return lit;
}
