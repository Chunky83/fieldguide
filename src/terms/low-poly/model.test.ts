import { describe, expect, it } from "vitest";
import { lowPolyBall, triangleCount } from "./model";

describe("low poly ball", () => {
  const triangles = (detail: number) =>
    lowPolyBall({ detail, rough: 0, flat: true, base: "#3b82f6" }).getAttribute("position").count / 3;

  it.each([0, 1, 2, 3])("has the number of triangles the prompt says at detail %i", (detail) => {
    expect(triangles(detail)).toBe(triangleCount(detail));
  });

  it("gives a flat triangle one color, and keeps corners together when it is rough", () => {
    const smoothBall = lowPolyBall({ detail: 1, rough: 0, flat: true, base: "#3b82f6" });
    const roughBall = lowPolyBall({ detail: 1, rough: 0.3, flat: true, base: "#3b82f6" });
    const color = roughBall.getAttribute("color");
    for (let i = 0; i < color.count; i += 3) {
      expect([color.getX(i + 1), color.getY(i + 2)]).toEqual([color.getX(i), color.getY(i)]);
    }
    const spots = (ball: typeof smoothBall) => {
      const position = ball.getAttribute("position");
      const names = Array.from({ length: position.count }, (_, i) =>
        [position.getX(i), position.getY(i), position.getZ(i)].map((n) => Math.round(n * 1000)).join(),
      );
      return new Set(names).size;
    };
    expect(spots(roughBall)).toBe(spots(smoothBall));
  });
});
