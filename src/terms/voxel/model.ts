import {
  BoxGeometry,
  Color,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  MeshLambertMaterial,
  Vector2,
  type BufferGeometry,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// The grid is a cube this wide around the origin, whatever its number of cells.
export const SPAN = 3.2;
export const PALETTE = ["#dc4234", "#ffedc4", "#55a84f", "#8f5f41"];
const [RED, CREAM, GRASS, SOIL] = [0, 1, 2, 3];

// The smooth mushroom. Its heights are chosen so that no grid from 8 to 32 loses a color
// or leaves a lone knob on top.
const CAP = { y: 0.12, radius: 1.34, height: 1.07 };
const STEM = { bottom: -0.98, top: 0.34, bottomRadius: 0.48, topRadius: 0.48 };
const GRASS_DISC = { bottom: -1.22, top: -0.96, bottomRadius: 1.3, topRadius: 1.3 };
const SOIL_DISC = { bottom: -1.6, top: -1.22, bottomRadius: 1.12, topRadius: 1.26 };
const SPOTS = [
  [230, 74],
  [52, 38],
  [110, 30],
  [200, 45],
  [290, 28],
  [345, 48],
].map(([around, up]) => {
  const [a, u] = [(around * Math.PI) / 180, (up * Math.PI) / 180];
  return [
    CAP.radius * Math.cos(u) * Math.sin(a),
    CAP.y + CAP.height * Math.sin(u),
    CAP.radius * Math.cos(u) * Math.cos(a),
  ];
});
const SPOT_SIZE = 0.3;

// A point of space: how far it is from the surface (negative inside) and the color there.
export type Model = (x: number, y: number, z: number) => [distance: number, color: number];

function disc(x: number, y: number, z: number, { bottom, top, bottomRadius, topRadius }: typeof STEM) {
  const along = Math.min(1, Math.max(0, (y - bottom) / (top - bottom)));
  const radius = bottomRadius + (topRadius - bottomRadius) * along;
  return Math.max(Math.hypot(x, z) - radius, bottom - y, y - top);
}

function dome(x: number, y: number, z: number) {
  const k = Math.hypot(x / CAP.radius, (y - CAP.y) / CAP.height, z / CAP.radius);
  return Math.max((k - 1) * CAP.height, CAP.y - y);
}

export const mushroom: Model = (x, y, z) => {
  const spotted = SPOTS.some(([sx, sy, sz]) => Math.hypot(x - sx, y - sy, z - sz) < SPOT_SIZE);
  const parts: [number, number][] = [
    [dome(x, y, z), spotted ? CREAM : RED],
    [disc(x, y, z, STEM), CREAM],
    [disc(x, y, z, GRASS_DISC), GRASS],
    [disc(x, y, z, SOIL_DISC), SOIL],
  ];
  return parts.reduce((near, part) => (part[0] < near[0] ? part : near));
};

// The outside of the same mushroom as one closed surface. Each stretch of the outline is turned
// around the axis by itself, which keeps the edges between them sharp.
export function smoothMushroom(): BufferGeometry {
  const corners = [
    [0, SOIL_DISC.bottom],
    [SOIL_DISC.bottomRadius, SOIL_DISC.bottom],
    [SOIL_DISC.topRadius, SOIL_DISC.top],
    [GRASS_DISC.bottomRadius, GRASS_DISC.bottom],
    [GRASS_DISC.topRadius, GRASS_DISC.top],
    [STEM.bottomRadius, GRASS_DISC.top],
    [STEM.topRadius, CAP.y],
    [CAP.radius, CAP.y],
  ].map(([x, y]) => new Vector2(x, y));
  const arc = Array.from({ length: 33 }, (_, i) => {
    const up = (i / 32) * (Math.PI / 2);
    return new Vector2(CAP.radius * Math.cos(up), CAP.y + CAP.height * Math.sin(up));
  });
  const stretches = [...corners.slice(1).map((corner, i) => [corners[i], corner]), arc];
  const parts = stretches.map((points) => new LatheGeometry(points, 96));
  const whole = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return whole;
}

export interface Grid {
  size: number;
  // One entry for each cell: its color, or -1 where there is no cube.
  cells: Int8Array;
  filled: number;
}

export function voxelize(size: number, model: Model, span = SPAN): Grid {
  const cell = span / size;
  const center = (i: number) => (i + 0.5) * cell - span / 2;
  const cells = new Int8Array(size ** 3).fill(-1);
  let filled = 0;
  for (let i = 0; i < cells.length; i++) {
    const x = center(i % size);
    const y = center(Math.floor(i / size) % size);
    const [distance, color] = model(x, y, center(Math.floor(i / size ** 2)));
    if (distance > 0) continue;
    cells[i] = color;
    filled++;
  }
  return { size, cells, filled };
}

function isFilled({ size, cells }: Grid, x: number, y: number, z: number) {
  if (Math.min(x, y, z) < 0 || Math.max(x, y, z) >= size) return false;
  return cells[x + size * (y + size * z)] >= 0;
}

export interface Voxel {
  x: number;
  y: number;
  z: number;
  color: number;
  // How many of the 26 cells around it hold a cube.
  neighbors: number;
}

const FACES = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];
const AROUND = [-1, 0, 1].flatMap((x) =>
  [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => [x, y, z])),
).filter((step) => step.some(Boolean));

export function voxelsOf(grid: Grid): Voxel[] {
  const { size, cells } = grid;
  const voxels: Voxel[] = [];
  cells.forEach((color, i) => {
    if (color < 0) return;
    const x = i % size;
    const y = Math.floor(i / size) % size;
    const z = Math.floor(i / size ** 2);
    const at = ([dx, dy, dz]: number[]) => isFilled(grid, x + dx, y + dy, z + dz);
    voxels.push({ x, y, z, color, neighbors: AROUND.filter(at).length });
  });
  return voxels;
}

// Leaves out each cube with a cube on all six faces. Without a gap nobody can see those.
export function surface(grid: Grid): Voxel[] {
  return voxelsOf(grid).filter(({ x, y, z }) =>
    FACES.some(([dx, dy, dz]) => !isFilled(grid, x + dx, y + dy, z + dz)),
  );
}

// A cube on a flat side has 17 neighbors, and one where two flat sides meet in a crease has 20.
export function creaseShade(neighbors: number) {
  return 1 - 0.35 * Math.min(1, Math.max(0, (neighbors - 17) / 5));
}

export function voxelMesh(
  grid: Grid,
  { gap, darken }: { gap: number; darken: boolean },
): InstancedMesh {
  const cell = SPAN / grid.size;
  const side = cell * (1 - gap);
  const voxels = gap > 0 ? voxelsOf(grid) : surface(grid);
  // Tone mapping would grey the palette.
  const material = new MeshLambertMaterial({ toneMapped: false });
  const mesh = new InstancedMesh(new BoxGeometry(side, side, side), material, voxels.length);
  const matrix = new Matrix4();
  const color = new Color();
  const center = (i: number) => (i + 0.5) * cell - SPAN / 2;
  voxels.forEach((voxel, i) => {
    mesh.setMatrixAt(i, matrix.makeTranslation(center(voxel.x), center(voxel.y), center(voxel.z)));
    color.set(PALETTE[voxel.color]);
    if (darken) color.multiplyScalar(creaseShade(voxel.neighbors));
    mesh.setColorAt(i, color);
  });
  return mesh;
}
