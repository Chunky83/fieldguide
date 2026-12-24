import { describe, expect, it } from "vitest";
import { Color, Matrix4, Vector3, type BoxGeometry } from "three";
import {
  creaseShade,
  mushroom,
  PALETTE,
  smoothMushroom,
  SPAN,
  surface,
  voxelize,
  voxelMesh,
  voxelsOf,
  type Grid,
  type Model,
} from "@/lib/voxel";

const GRIDS = [8, 12, 16, 20, 24, 28, 32];

const ball =
  (radius: number): Model =>
  (x, y, z) => [Math.hypot(x, y, z) - radius, 0];

// Three rows of cubes that meet in one corner, each with its own length and color.
function corner(): Grid {
  const size = 5;
  const cells = new Int8Array(size ** 3).fill(-1);
  const put = (x: number, y: number, z: number, color: number) => {
    cells[x + size * (y + size * z)] = color;
  };
  put(0, 0, 0, 0);
  for (let x = 1; x < 5; x++) put(x, 0, 0, 1);
  for (let y = 1; y < 4; y++) put(0, y, 0, 2);
  for (let z = 1; z < 3; z++) put(0, 0, z, 3);
  return { size, cells, filled: 10 };
}

function drawn(...input: Parameters<typeof voxelMesh>) {
  const mesh = voxelMesh(...input);
  return Array.from({ length: mesh.count }, (_, i) => {
    const matrix = new Matrix4();
    const color = new Color();
    mesh.getMatrixAt(i, matrix);
    mesh.getColorAt(i, color);
    return { at: new Vector3().setFromMatrixPosition(matrix), color };
  });
}

describe("voxels", () => {
  it.each(GRIDS)("fills a sphere with about its volume in cells on a grid of %i", (size) => {
    const radius = 0.8;
    const cells = radius * size * 0.5;
    const volume = (4 / 3) * Math.PI * cells ** 3;
    const { filled } = voxelize(size, ball(radius), 2);
    expect(Math.abs(filled - volume) / volume).toBeLessThan(0.1);
  });

  it("drops buried cubes and keeps the outer ones", () => {
    const block = voxelize(5, () => [-1, 0]);
    expect(block.filled).toBe(125);
    const shown = surface(block);
    expect(shown).toHaveLength(125 - 27);
    expect(shown.some(({ x, y, z }) => x === 2 && y === 2 && z === 2)).toBe(false);
    expect(shown.find(({ x, y, z }) => x + y + z === 0)?.neighbors).toBe(7);
  });

  it("gives the same cubes for the same input", () => {
    expect(voxelize(16, mushroom)).toEqual(voxelize(16, mushroom));
  });

  it.each(GRIDS)("builds the mushroom in all its colors on a grid of %i", (size) => {
    const colors = new Set(surface(voxelize(size, mushroom)).map((voxel) => voxel.color));
    expect(colors.size).toBe(PALETTE.length);
  });

  it.each(GRIDS)("leaves no lone knob on top of the mushroom on a grid of %i", (size) => {
    const voxels = voxelsOf(voxelize(size, mushroom));
    const top = Math.max(...voxels.map(({ y }) => y));
    expect(voxels.filter(({ y }) => y === top).length).toBeGreaterThan(4);
  });

  it("draws the smooth shape on the surface the grid is filled from", () => {
    const shape = smoothMushroom();
    const position = shape.getAttribute("position");
    for (let i = 0; i < position.count; i++) {
      const [distance] = mushroom(position.getX(i), position.getY(i), position.getZ(i));
      expect(Math.abs(distance)).toBeLessThan(0.05);
    }
  });

  it("keeps flat sides in their own color and darkens creases", () => {
    expect(creaseShade(7)).toBe(1);
    expect(creaseShade(17)).toBe(1);
    expect(creaseShade(20)).toBeLessThan(1);
    expect(creaseShade(22)).toBeLessThan(creaseShade(20));
  });

  it("draws only the outside without a gap and every cube with one", () => {
    const grid = voxelize(16, mushroom);
    expect(voxelMesh(grid, { gap: 0, darken: true }).count).toBe(surface(grid).length);
    expect(voxelMesh(grid, { gap: 0.05, darken: true }).count).toBe(grid.filled);
    expect(surface(grid).length).toBeLessThan(grid.filled);
  });

  it.each([0, 0.2])("leaves a gap of %d of a cell between cubes", (gap) => {
    const { width, height, depth } = (
      voxelMesh(corner(), { gap, darken: false }).geometry as BoxGeometry
    ).parameters;
    for (const side of [width, height, depth]) expect(side).toBeCloseTo((SPAN / 5) * (1 - gap));
  });

  it("puts each cube in the middle of its cell, in its own color", () => {
    const cubes = drawn(corner(), { gap: 0, darken: false });
    const cell = SPAN / 5;
    const ends = [
      [4, 0, 0, 1],
      [0, 3, 0, 2],
      [0, 0, 2, 3],
    ];
    expect(cubes).toHaveLength(10);
    for (const [x, y, z, color] of ends) {
      const middle = new Vector3(x - 2, y - 2, z - 2).multiplyScalar(cell);
      const cube = cubes.find(({ at }) => at.distanceTo(middle) < 1e-5);
      expect(cube?.color.getHexString()).toBe(PALETTE[color].slice(1));
    }
  });

  it("darkens cubes only when asked to", () => {
    const grid = voxelize(5, () => [-1, 0]);
    const light = (darken: boolean) => drawn(grid, { gap: 0.1, darken }).map(({ color }) => color.r);
    const full = new Color(PALETTE[0]).r;
    for (const red of light(false)) expect(red).toBeCloseTo(full);
    expect(light(true)[0]).toBeCloseTo(full);
    expect(Math.min(...light(true))).toBeLessThan(full * 0.9);
  });
});
