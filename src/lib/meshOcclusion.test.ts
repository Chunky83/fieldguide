import { describe, expect, it } from "vitest";
import { meshOcclusion, type Spot, type Surface, type Vec } from "@/lib/meshOcclusion";

type Quad = [Vec, Vec, Vec, Vec];

function surfaceOf(quads: Quad[]): Surface {
  const positions = Float32Array.from(quads.flat(2));
  const triangles = Uint32Array.from(quads.flatMap((_, i) => [0, 1, 2, 0, 2, 3].map((corner) => i * 4 + corner)));
  return { positions, triangles };
}

const floor: Quad = [[-50, 0, -50], [50, 0, -50], [50, 0, 50], [-50, 0, 50]];
const upAt = (x: number): Spot => ({ at: [x, 0, 0], normal: [0, 1, 0] });

describe("ambient occlusion of a mesh", () => {
  it("finds an open floor fully open", () => {
    expect(meshOcclusion(surfaceOf([floor]), [upAt(0)])).toEqual([1]);
  });

  it("finds half the sky gone at the foot of a tall wall", () => {
    const wall: Quad = [[0, 0, -50], [0, 50, -50], [0, 50, 50], [0, 0, 50]];
    const [open] = meshOcclusion(surfaceOf([floor, wall]), [upAt(0.001)]);
    expect(open).toBeCloseTo(0.5, 1);
  });

  it("lets nothing out of a closed box", () => {
    const [a, b, c, d]: Vec[] = [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1]];
    const [e, f, g, h] = [a, b, c, d].map(([x, , z]): Vec => [x, 2, z]);
    const box = surfaceOf([[a, b, c, d], [e, f, g, h], [a, b, f, e], [b, c, g, f], [c, d, h, g], [d, a, e, h]]);
    expect(meshOcclusion(box, [upAt(0)])).toEqual([0]);
  });

  // Spread evenly instead of by the cosine, the rays would find 0.67 open.
  it("counts what is overhead for more than what is low at the side", () => {
    const lid: Quad = [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]];
    const [open] = meshOcclusion(surfaceOf([lid]), [upAt(0)]);
    const blocked = (4 / Math.PI) * Math.SQRT1_2 * Math.atan(Math.SQRT1_2);
    expect(open).toBeCloseTo(1 - blocked, 1);
  });
});
