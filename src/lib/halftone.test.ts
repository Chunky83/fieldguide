import { describe, expect, it } from "vitest";
import {
  darkness,
  dotRadius,
  gridPoints,
  INKS,
  lineHalf,
  screenAngles,
  sourceColor,
  toCmyk,
} from "@/lib/halftone";

describe("dotRadius", () => {
  it("is nothing for white and grows with the square root of the darkness", () => {
    expect(dotRadius(10, 0)).toBe(0);
    expect(dotRadius(10, 0.8)).toBeCloseTo(2 * dotRadius(10, 0.2));
    expect(Math.PI * dotRadius(10, 0.5) ** 2).toBeCloseTo(50);
  });
});

describe("lineHalf", () => {
  it("runs from nothing for white to half the spacing for black", () => {
    expect(lineHalf(10, 0)).toBe(0);
    expect(lineHalf(10, 0.5)).toBe(2.5);
    expect(lineHalf(10, 1)).toBe(5);
    expect(lineHalf(10, 1.2)).toBe(5);
  });
});

describe("gridPoints", () => {
  const near = (points: { x: number; y: number }[], x: number, y: number) =>
    points.some((point) => Math.hypot(point.x - x, point.y - y) < 1e-6);

  it("steps by the spacing from the middle", () => {
    const points = gridPoints(100, 60, 10, 0);
    expect(near(points, 50, 30)).toBe(true);
    expect(near(points, 60, 30)).toBe(true);
    expect(near(points, 50, 40)).toBe(true);
  });

  it("turns the rows counterclockwise on screen", () => {
    const step = 10 * Math.SQRT1_2;
    const points = gridPoints(100, 60, 10, 45);
    expect(near(points, 50 + step, 30 - step)).toBe(true);
    expect(near(points, 60, 30)).toBe(false);
  });

  it.each([0, 15, 30, 45, 60, 75, 90, 135, 165])("covers the corners of a wide frame at %i degrees", (degrees) => {
    const points = gridPoints(760, 320, 4, degrees);
    for (const [x, y] of [[0, 0], [760, 0], [0, 320], [760, 320]]) {
      expect(points.some((point) => Math.hypot(point.x - x, point.y - y) <= 4)).toBe(true);
    }
  });
});

describe("inks", () => {
  it("needs no ink for white and full black for black", () => {
    expect(toCmyk([255, 255, 255])).toEqual({ c: 0, m: 0, y: 0, k: 0 });
    expect(toCmyk([0, 0, 0])).toEqual({ c: 0, m: 0, y: 0, k: 1 });
  });

  it("splits a color into its own inks and takes the black out first", () => {
    expect(toCmyk([255, 0, 0])).toEqual({ c: 0, m: 1, y: 1, k: 0 });
    expect(toCmyk([0, 255, 255])).toEqual({ c: 1, m: 0, y: 0, k: 0 });
    const maroon = toCmyk([128, 0, 0]);
    expect(maroon).toMatchObject({ c: 0, m: 1, y: 1 });
    expect(maroon.k).toBeCloseTo(0.5, 2);
  });

  it("prints nothing on white and each ink where its color is", () => {
    for (const { need } of Object.values(INKS).flat()) expect(need([255, 255, 255])).toBeCloseTo(0);
    const needs = (set: keyof typeof INKS, rgb: [number, number, number]) =>
      INKS[set].map(({ need }) => Math.round(need(rgb)));
    expect(needs("Black", [0, 0, 0])).toEqual([1]);
    expect(needs("Two colors", [0, 255, 255])).toEqual([1, 0]);
    expect(needs("Two colors", [255, 255, 0])).toEqual([0, 1]);
    expect(needs("Four colors", [0, 255, 255])).toEqual([1, 0, 0, 0]);
    expect(needs("Four colors", [255, 0, 255])).toEqual([0, 1, 0, 0]);
    expect(needs("Four colors", [255, 255, 0])).toEqual([0, 0, 1, 0]);
    expect(needs("Four colors", [0, 0, 0])).toEqual([0, 0, 0, 1]);
  });

  it("turns the four color grids with the screen angle", () => {
    expect(screenAngles("Four colors", 45)).toEqual([15, 75, 0, 45]);
    expect(screenAngles("Four colors", 0)).toEqual([150, 30, 135, 0]);
    expect(screenAngles("Two colors", 45)).toEqual([45, 75]);
  });
});

describe("sourceColor", () => {
  it("runs from nearly white to nearly black", () => {
    const tones: number[] = [];
    for (let y = 0; y < 320; y += 2) {
      for (let x = 0; x < 640; x += 2) tones.push(darkness(sourceColor(x, y, 640, 320)));
    }
    expect(Math.min(...tones)).toBeLessThan(0.05);
    expect(Math.max(...tones)).toBeGreaterThan(0.85);
  });
});
