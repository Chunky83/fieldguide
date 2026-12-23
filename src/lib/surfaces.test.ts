import { describe, expect, it } from "vitest";
import { sandboxes, triangleCount } from "@/data/sandboxes";
import { GLASS_STAGE, worstContrast } from "@/lib/glass";
import { lowPolyBall } from "@/lib/lowPoly";
import { describeMaterial } from "@/lib/material";
import { fbmAt, octaveAt } from "@/lib/noise";
import { shadeCount, steppedLight } from "@/lib/toon";

describe("toon shading", () => {
  it.each([2, 3, 4, 5, 6])("counts the flat shades for %i layers", (layers) => {
    const shades = new Set(Array.from({ length: 1001 }, (_, i) => steppedLight(i / 1000, layers)));
    expect(shades.size).toBe(shadeCount(layers));
  });
});

describe("PBR materials", () => {
  it("calls each preset what its name promises", () => {
    const { presets } = sandboxes["pbr-material"];
    const names = Object.entries(presets ?? {}).map(([name, { roughness = 0, metalness = 0 }]) => [
      name,
      describeMaterial(roughness, metalness),
    ]);
    expect(names).toEqual([
      ["Chrome", "polished metal"],
      ["Brushed gold", "brushed metal"],
      ["Toy plastic", "glossy plastic"],
      ["Matte clay", "matte clay"],
    ]);
  });
});

describe("terrain noise", () => {
  it("never drops below zero, which is why the lowest ground is grass", () => {
    for (let i = 0; i < 2000; i++) {
      const height = fbmAt(i * 0.173, i * 0.311, 6);
      expect(height).toBeGreaterThanOrEqual(0);
      expect(height).toBeLessThan(1);
    }
  });

  it("halves the height of each octave", () => {
    for (let octave = 0; octave < 6; octave++) {
      const tallest = Math.max(...Array.from({ length: 4000 }, (_, i) => octaveAt(i * 0.21, i * 0.13, octave)));
      expect(tallest).toBeLessThanOrEqual(0.5 ** (octave + 1));
      expect(tallest).toBeGreaterThan(0.5 ** (octave + 1) * 0.8);
    }
  });
});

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

describe("glass contrast", () => {
  const spot = { width: 620, blur: 0, fill: 0 } as const;
  const { pane } = GLASS_STAGE;

  it("drops when dark text sits on the blue circle, and more white fill brings it back", () => {
    const pale = worstContrast({ ...spot, x: 330, y: 62, text: "Dark" });
    const overBlue = { ...spot, x: 72 - pane.width / 2, y: 68 - pane.height / 2, text: "Dark" } as const;
    expect(pale).toBeGreaterThan(12);
    expect(worstContrast(overBlue)).toBeLessThan(4.5);
    expect(worstContrast({ ...overBlue, fill: 0.6 })).toBeGreaterThan(4.5);
  });

  it("shows why light text on frosted glass is a trap", () => {
    expect(worstContrast({ x: 168, y: 62, width: 620, blur: 16, fill: 0.18, text: "Light" })).toBeLessThan(2);
  });
});
