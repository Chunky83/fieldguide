import { describe, expect, it } from "vitest";
import { hexToRgb } from "@/lib/color";
import {
  bestInk,
  colorAt,
  exponentFor,
  grainPixels,
  keepInside,
  MESH_FIELD,
  MESH_HOME,
  meshPixels,
  placeName,
  toLinear,
  toSrgb,
  turnsMuddy,
  weightsAt,
  type Point,
} from "@/lib/meshGradient";

const COLORS = ["#ff6b6b", "#ffd166", "#4d96ff", "#b388ff"];
const MUD = ["#d62828", "#2a9d3a", "#1d4ed8", "#f77f00"];
const ASPECT = 2;

function fieldAt([x, y]: Point, softness: number) {
  const { width, height } = MESH_FIELD;
  const i = (Math.floor(y * height) * width + Math.floor(x * width)) * 4;
  return [...meshPixels(MESH_HOME, COLORS, softness, ASPECT).slice(i, i + 4)];
}

describe("the mesh gradient", () => {
  it("shows a point's own color at its place", () => {
    for (const exponent of [2, 6]) {
      MESH_HOME.forEach((point, i) => {
        const found = colorAt(point, MESH_HOME, COLORS, exponent, ASPECT);
        hexToRgb(COLORS[i]).forEach((level, k) => expect(Math.abs(found[k] - level)).toBeLessThanOrEqual(1));
      });
    }
  });

  it("keeps a point's own color with another point close by", () => {
    const points: Point[] = [[0.3, 0.5], [0.35, 0.5], [0.9, 0.1], [0.9, 0.9]];
    for (const exponent of [2, 6]) {
      expect(weightsAt(points[0], points, exponent, ASPECT)[0]).toBeGreaterThan(0.95);
    }
  });

  it("goes by the distance on the screen, not by the share of the width", () => {
    const [across, below] = weightsAt([0.5, 0.5], [[0.7, 0.5], [0.5, 0.8]], 4, ASPECT);
    expect(below).toBeGreaterThan(across);
  });

  it("paints each color under its own point", () => {
    MESH_HOME.forEach((point, i) => {
      const found = fieldAt(point, 0);
      [...hexToRgb(COLORS[i]), 255].forEach((level, k) =>
        expect(Math.abs(found[k] - level)).toBeLessThanOrEqual(3),
      );
    });
  });

  it("lets a color reach less far when softness is low", () => {
    const at: Point = [0.3, 0.3];
    const reach = (softness: number) => weightsAt(at, MESH_HOME, exponentFor(softness), ASPECT)[0];
    expect(reach(0)).toBeGreaterThan(reach(100) + 0.1);
    expect(fieldAt(at, 0)).not.toEqual(fieldAt(at, 100));
  });

  it("mixes two near points in linear light, with the others far away", () => {
    const points: Point[] = [
      [0.4, 0.5],
      [0.6, 0.5],
      [40, 0.5],
      [-40, 0.5],
    ];
    const found = colorAt([0.5, 0.5], points, ["#ff0000", "#00ff00", "#0000ff", "#0000ff"], 4, 1);
    const half = toSrgb(0.5);
    expect(half).toBeGreaterThan(180);
    [half, half, 0].forEach((level, i) => expect(Math.abs(found[i] - level)).toBeLessThanOrEqual(2));
  });

  it("gives weights that add up to 1", () => {
    for (const softness of [0, 60, 100]) {
      for (const at of [[0, 0], [0.5, 0.5], MESH_HOME[0]] as Point[]) {
        const weights = weightsAt(at, MESH_HOME, exponentFor(softness), ASPECT);
        expect(weights.reduce((sum, weight) => sum + weight, 0)).toBeCloseTo(1, 10);
      }
    }
  });

  it("goes to linear light and back", () => {
    for (const level of [0, 10, 128, 255]) expect(toSrgb(toLinear(level))).toBe(level);
  });

  it("is widest at full softness", () => {
    expect(exponentFor(100)).toBe(2);
    expect(exponentFor(0)).toBe(6);
  });

  it("picks the ink that holds up at its weakest spot", () => {
    const pale = bestInk(meshPixels(MESH_HOME, ["#ffffff", "#fde68a", "#bae6fd", "#ddd6fe"], 60, ASPECT));
    expect(pale.name).toBe("Dark");
    expect(pale.ratio).toBeGreaterThan(4.5);
    const mud = bestInk(meshPixels(MESH_HOME, MUD, 80, ASPECT));
    expect(mud.ratio).toBeLessThan(4.5);
  });

  it("fails both inks on a field that runs from black to white", () => {
    expect(bestInk(Uint8ClampedArray.from([0, 0, 0, 255, 255, 255, 255, 255])).ratio).toBeCloseTo(1);
  });

  it("counts the film grain in the contrast", () => {
    const white = Uint8ClampedArray.from([255, 255, 255, 255]);
    expect(bestInk(white, true).ratio).toBeLessThan(bestInk(white).ratio - 1);
  });

  it("tells mud from colors that stay clean", () => {
    for (const softness of [0, 60, 100]) {
      expect(turnsMuddy(MESH_HOME, MUD, softness, ASPECT)).toBe(true);
      expect(turnsMuddy(MESH_HOME, COLORS, softness, ASPECT)).toBe(false);
    }
  });

  it("names places in plain words", () => {
    expect(MESH_HOME.map(placeName)).toEqual(["top left", "top right", "bottom left", "bottom right"]);
    expect(placeName([0.5, 0.5])).toBe("center");
    expect(placeName([0.5, 0.1])).toBe("top center");
    expect(placeName([0.1, 0.5])).toBe("middle left");
  });

  it("keeps points on the panel", () => {
    const [x, y] = keepInside([-1, 2], { width: 440, height: 220 });
    expect(x).toBeCloseTo(0.05);
    expect(y).toBeCloseTo(0.9);
  });

  it("makes the same fine, thin grain every time", () => {
    const grain = grainPixels(16);
    expect(grain).toEqual(grainPixels(16));
    expect(new Set(grain.filter((_, i) => i % 4 === 0)).size).toBeGreaterThan(100);
    expect(new Set(grain.filter((_, i) => i % 4 === 3)).size).toBe(1);
  });
});
