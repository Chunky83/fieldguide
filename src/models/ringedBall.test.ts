import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { RADIUS, ringedBall } from "@/models/ringedBall";

describe("ringed ball", () => {
  it("is open on its ridges and closed in down its grooves", () => {
    const ball = ringedBall();
    const [position, normal, ao] = ["position", "normal", "ao"].map((name) => ball.getAttribute(name));
    const [at, way] = [new Vector3(), new Vector3()];
    const ridges: number[] = [];
    const floors: number[] = [];
    for (let i = 0; i < position.count; i++) {
      at.fromBufferAttribute(position, i);
      // Walls face along the ball. Ridges and floors face straight out of it.
      if (way.fromBufferAttribute(normal, i).dot(at) < 0.99 * at.length()) continue;
      if (at.length() > RADIUS - 0.001) ridges.push(ao.getX(i));
      if (at.length() < RADIUS - 0.49) floors.push(ao.getX(i));
    }
    expect(floors.length).toBeGreaterThan(0);
    expect(Math.min(...ridges)).toBeGreaterThan(0.95);
    expect(Math.max(...floors)).toBeLessThan(0.9);
    // The floor at the pole sees the sky through a round hole 0.475 wide each way and 0.423 above it.
    expect(floors[0]).toBeCloseTo(0.475 ** 2 / (0.475 ** 2 + 0.423 ** 2), 1);
  });

  it("is as open below as it is above", () => {
    const ao = [...ringedBall().getAttribute("ao").array];
    expect(ao).toEqual(ao.slice().reverse());
  });
});
