import { describe, expect, it } from "vitest";
import {
  bakeNormalMap,
  brightness,
  encodeNormal,
  lightVector,
  normalAt,
  RELIEFS,
  scaleNormal,
  type Relief,
} from "@/lib/normalMap";

const reliefs = Object.keys(RELIEFS) as Relief[];
const steps = Array.from({ length: 41 }, (_, i) => i / 41);

describe("normal maps", () => {
  it("stores a flat spot as light blue", () => {
    const data = bakeNormalMap(() => 0.5, 1, 4);
    expect([...data.slice(0, 4)]).toEqual([128, 128, 255, 255]);
    expect(encodeNormal(normalAt(() => 0, 1, 0.3, 0.7))).toEqual([128, 128, 255]);
  });

  it("leans a slope that rises to the right toward the left, and one that rises upward down", () => {
    expect(encodeNormal(normalAt((u) => u, 1, 0.5, 0.5))[0]).toBeLessThan(128);
    expect(encodeNormal(normalAt((_, v) => v, 1, 0.5, 0.5))[1]).toBeLessThan(128);
  });

  it("measures the slope exactly", () => {
    const [x, y, z] = normalAt((u) => u, 1, 0.5, 0.5);
    expect([x, y, z].map((part) => part * Math.SQRT2)).toEqual([-1, 0, 1].map((part) => expect.closeTo(part)));
  });

  it("bakes the normal of each spot into its own pixel, from the bottom row up", () => {
    const size = 8;
    const height = (u: number, v: number) => u * u + 2 * v * v * v;
    const data = bakeNormalMap(height, 0.7, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const normal = normalAt(height, 0.7, (x + 0.5) / size, (y + 0.5) / size, 1 / size);
        const at = (y * size + x) * 4;
        expect([...data.slice(at, at + 4)]).toEqual([...encodeNormal(normal), 255]);
      }
    }
  });

  it("cuts mortar between bricks, and shifts every other row by half a brick", () => {
    const { height } = RELIEFS.Bricks;
    expect(height(0.25, 0.125)).toBe(1);
    expect(height(0.25, 0.25)).toBe(0);
    expect(height(0.5, 0.125)).toBe(0);
    expect(height(0.5, 0.375)).toBe(1);
    expect(height(0.25, 0.375)).toBe(0);
  });

  it("presses dimples in, deepest in the middle", () => {
    const { height } = RELIEFS.Dimples;
    expect(height(0.125, 0.125)).toBe(0);
    expect(height(0.175, 0.125)).toBeGreaterThan(0);
    expect(height(0.175, 0.125)).toBeLessThan(1);
    expect(height(0.25, 0.125)).toBe(1);
  });

  it("takes turns in the weave: the band on top changes at each crossing", () => {
    const { height } = RELIEFS.Weave;
    // The band on top runs on at full height a little way along itself, and falls off to its sides.
    const flatOnTop = (u: number, v: number) => height(u + 0.08, v) > height(u, v + 0.08);
    expect(flatOnTop(0.125, 0.125)).toBe(true);
    expect(flatOnTop(0.375, 0.125)).toBe(false);
    expect(flatOnTop(0.125, 0.375)).toBe(false);
    expect(flatOnTop(0.375, 0.375)).toBe(true);
  });

  it("puts the light where the angle says: right, above, left, below", () => {
    const spots = [0, 90, 180, 270].map((degrees) => lightVector(degrees).slice(0, 2).map(Math.sign));
    expect(lightVector(90)[0]).toBeCloseTo(0);
    expect(lightVector(180)[1]).toBeCloseTo(0);
    expect([spots[0][0], spots[1][1], spots[2][0], spots[3][1]]).toEqual([1, 1, -1, -1]);
    expect(lightVector(90)[2]).toBeGreaterThan(0);
  });

  it.each(reliefs)("keeps every %s normal at length 1, at any strength", (relief) => {
    const { height, depth } = RELIEFS[relief];
    for (const u of steps) {
      for (const v of steps) {
        const normal = normalAt(height, depth, u, v);
        expect(Math.hypot(...normal)).toBeCloseTo(1);
        expect(Math.hypot(...scaleNormal(normal, 2))).toBeCloseTo(1);
      }
    }
  });

  it.each(reliefs)("tiles %s without a seam", (relief) => {
    const { height } = RELIEFS[relief];
    for (const at of steps) {
      expect(height(1, at)).toBeCloseTo(height(0, at));
      expect(height(at, 1)).toBeCloseTo(height(at, 0));
      expect(height(0.999999, at)).toBeCloseTo(height(0, at), 3);
      expect(height(at, 0.999999)).toBeCloseTo(height(at, 0), 3);
    }
  });

  it("lights most where the surface leans toward the light", () => {
    const light = lightVector(0);
    const right = normalAt((u) => -u, 1, 0.5, 0.5);
    const left = normalAt((u) => u, 1, 0.5, 0.5);
    expect(brightness(right, light)).toBeGreaterThan(brightness(left, light));
    expect(brightness(scaleNormal(right, 0), light)).toBeCloseTo(light[2]);
  });
});
