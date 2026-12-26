import { describe, expect, it } from "vitest";
import {
  bakeOcclusion,
  bakeSunlight,
  rayBox,
  rayPlane,
  raySphere,
  type BakeOptions,
  type Solid,
  type Vec3,
} from "@/lib/occlusion";
import { bakeScene, buildScene, openShares } from "@/terms/ambient-occlusion/boxScene";

const ground: Solid = { kind: "plane", height: 0 };
// Its face stands at x = 0, and it is far taller and wider than any reach below.
const wall: Solid = { kind: "box", center: [-1, 50, 0], half: [1, 50, 50] };
const other: Solid = { kind: "box", center: [1.2, 50, 0], half: [1, 50, 50] };

const at = (x: number, solids: Solid[], reach = 2, rays = 48) =>
  bakeOcclusion([x, 0, 0], [0, 1, 0], solids, { reach, rays })[0];

describe("rays", () => {
  const center: Vec3 = [5, 0, 0];

  it("say how far away a ball begins", () => {
    expect(raySphere(0, 0, 0, 1, 0, 0, center, 1)).toBeCloseTo(4);
    expect(raySphere(0, 0, 0, -1, 0, 0, center, 1)).toBe(Infinity);
    expect(raySphere(0, 2, 0, 1, 0, 0, center, 1)).toBe(Infinity);
    expect(raySphere(5, 0, 0, 1, 0, 0, center, 1)).toBe(0);
  });

  it("say how far away a box begins, also along its sides", () => {
    const half: Vec3 = [1, 1, 1];
    expect(rayBox(0, 0, 0, 1, 0, 0, center, half)).toBeCloseTo(4);
    expect(rayBox(0, 0, 0, -1, 0, 0, center, half)).toBe(Infinity);
    expect(rayBox(0, 2, 0, 1, 0, 0, center, half)).toBe(Infinity);
    expect(rayBox(5, 0, 0, 0, 1, 0, center, half)).toBe(0);
    expect(rayBox(4, -2, 0, Math.SQRT1_2, Math.SQRT1_2, 0, center, half)).toBeCloseTo(Math.SQRT2);
  });

  it("meet the ground only on the way down", () => {
    expect(rayPlane(2, -1, 0)).toBe(2);
    expect(rayPlane(2, 0, 0)).toBe(Infinity);
    expect(rayPlane(2, 1, 0)).toBe(Infinity);
  });
});

describe("ambient occlusion bake", () => {
  it("leaves a point on open ground fully open", () => {
    expect(at(0, [ground])).toBe(1);
  });

  it("gives a point at the foot of a tall wall about half the sky", () => {
    expect(at(0, [ground, wall])).toBeGreaterThan(0.4);
    expect(at(0, [ground, wall])).toBeLessThan(0.6);
  });

  it("gives a point in a narrow gap less than that", () => {
    expect(at(0.1, [ground, wall, other])).toBeLessThan(0.2);
  });

  it("ignores a wall that is farther away than the reach", () => {
    expect(at(1, [ground, wall], 0.9)).toBe(1);
    expect(at(1, [ground, wall], 3)).toBeLessThan(1);
  });

  it("counts only the part of a wall that lies within the reach", () => {
    expect(at(1, [ground, wall], 1.1)).toBeGreaterThan(0.9);
    expect(at(1, [ground, wall], 1.1)).toBeLessThan(1);
  });

  it.each<[Vec3, Vec3]>([
    [[0, 0, -1], [1, 0, 0]],
    [[0, 0, 1], [0, 1, 0]],
    [[-1, 0, 0], [0, 0, 1]],
    [[0, -1, 0], [1, 0, 0]],
  ])("works for a face that looks along %j", (normal, side) => {
    const center: Vec3 = [side[0] * 50, side[1] * 50, side[2] * 50];
    const block: Solid = { kind: "box", center, half: [50, 50, 50] };
    const [share] = bakeOcclusion([0, 0, 0], normal, [block], { reach: 2, rays: 48 });
    expect(share).toBeGreaterThan(0.4);
    expect(share).toBeLessThan(0.6);
  });

  it("gives neighbors a turn of their own, so that few rays look blotchy and not banded", () => {
    const points = Array.from({ length: 20 }, (_, i) => [0.3, 0, i / 10]).flat();
    const normals = Array.from({ length: 20 }, () => [0, 1, 0]).flat();
    const shares = bakeOcclusion(points, normals, [ground, wall], { reach: 1, rays: 4 });
    expect(new Set(shares).size).toBeGreaterThan(1);
  });

  it("is blocked by a ball overhead and by the ground below a wall's foot", () => {
    expect(at(0, [{ kind: "sphere", center: [0, 1.1, 0], radius: 1 }])).toBeLessThan(0.3);
    const side = bakeOcclusion([0, 0, 0], [1, 0, 0], [ground], { reach: 1, rays: 48 })[0];
    expect(side).toBeGreaterThan(0.4);
    expect(side).toBeLessThan(0.6);
  });

  it("shows the gap darker than the wall's foot, and open ground fully lit", () => {
    const [open, foot, gap] = openShares({ reach: 1, rays: 24 }).map((spot) => spot.share);
    expect(open).toBe(1);
    expect(foot).toBeLessThan(0.75);
    expect(gap).toBeLessThan(foot);
  });
});

describe("sunlight bake", () => {
  const sun = (point: Vec3, normal: Vec3, toSun: Vec3) =>
    bakeSunlight(point, normal, [ground, wall], { toSun, spread: 0.05, rays: 16 })[0];

  it("is blocked by a wall in the way and by nothing else", () => {
    expect(sun([1, 0, 0], [0, 1, 0], [-0.8, 0.6, 0])).toBe(0);
    expect(sun([1, 0, 0], [0, 1, 0], [0.8, 0.6, 0])).toBe(1);
  });

  it("doesn't reach a face turned away from it", () => {
    expect(sun([0, 1, 0], [1, 0, 0], [-0.8, 0.6, 0])).toBe(0);
  });
});

describe("the baked scene", () => {
  const scene = buildScene();
  const bake = (options: BakeOptions) => {
    bakeScene(scene, options);
    return scene.map(({ geometry }) => [...geometry.getAttribute("occlusion").array]);
  };
  const [floor] = scene;
  const nearest = (x: number, z: number) => {
    const { array } = floor.geometry.getAttribute("position");
    const away = (i: number) => (floor.buried[i] ? Infinity : Math.hypot(array[3 * i] - x, array[3 * i + 2] - z));
    return floor.buried.reduce((best, _, i) => (away(i) < away(best) ? i : best), 0);
  };

  it("gives the same output for the same input", () => {
    expect(bake({ reach: 1, rays: 8 })).toEqual(bake({ reach: 1, rays: 8 }));
  });

  it("is white on open ground and dark at the foot of the wall and in the gap", () => {
    const values = bake({ reach: 1, rays: 24 });
    expect(values.flat().every((value) => value >= 0 && value <= 1)).toBe(true);
    expect(values[0][nearest(3, 3)]).toBe(1);
    expect(values[0][nearest(0.7, -0.4)]).toBeLessThan(0.6);
    expect(values[0][nearest(-0.615, 0.1)]).toBeLessThan(0.4);
  });

  it("is smooth at the start value: close to what a thousand rays give", () => {
    const many = bake({ reach: 1, rays: 1000 })[0];
    const error = (rays: number) => {
      const values = bake({ reach: 1, rays })[0];
      const off = values.map((value, i) => (value - many[i]) ** 2).filter((_, i) => many[i] < 0.98);
      return Math.sqrt(off.reduce((sum, value) => sum + value, 0) / off.length);
    };
    expect(error(24)).toBeLessThan(0.012);
    expect(error(4)).toBeGreaterThan(0.025);
  });
});
