import { describe, expect, it } from "vitest";
import { contrast, hexToRgb } from "@/lib/color";
import {
  accentOn,
  edgeContrast,
  faceEnds,
  faceFill,
  inkOn,
  shades,
  shadesUnderIcon,
  smallDepth,
  softShadow,
} from "@/lib/neumorph";

const SURFACE = "#e0e5ec";

const edge = (surface: string, strength: number, distance: number, blur: number, inset = false) =>
  edgeContrast(surface, shades(surface, strength), { radius: 40, depth: { distance, blur }, inset });

describe("neumorph shadows", () => {
  it("makes one shade lighter and one darker than the surface", () => {
    expect(shades(SURFACE, 18)).toEqual({ light: "#ffffff", dark: "#a7b5c9" });
    expect(shades("#808080", 20)).toEqual({ light: "#b3b3b3", dark: "#4d4d4d" });
  });

  it("keeps the hue of the surface", () => {
    expect(shades("#ff0000", 18)).toEqual({ light: "#ff5c5c", dark: "#a30000" });
    expect(shades("#00ff00", 18)).toEqual({ light: "#5cff5c", dark: "#00a300" });
    expect(shades("#ff0080", 18)).toEqual({ light: "#ff5cae", dark: "#a30052" });
  });

  it("stops at black and white", () => {
    expect(shades("#000000", 30).dark).toBe("#000000");
    expect(shades("#ffffff", 30).light).toBe("#ffffff");
  });

  // The expected numbers were read from the pixels of the real button in Chrome.
  it.each([
    { strength: 18, distance: 8, blur: 16, drawn: 1.52 },
    { strength: 28, distance: 4, blur: 8, drawn: 1.89 },
    { strength: 6, distance: 14, blur: 32, drawn: 1.14 },
    { strength: 40, distance: 8, blur: 16, drawn: 2.75 },
    { strength: 40, distance: 2, blur: 40, drawn: 1.49 },
    { strength: 40, distance: 20, blur: 40, drawn: 2.58 },
    { strength: 40, distance: 20, blur: 4, drawn: 3.42 },
    { strength: 40, distance: 20, blur: 40, inset: true, drawn: 3.08 },
  ])("measures the edge as drawn: $strength%, $distance px, $blur px", (at) => {
    expect(Math.abs(edge(SURFACE, at.strength, at.distance, at.blur, at.inset) - at.drawn)).toBeLessThan(0.1);
  });

  it("measures the light shadow where that is the stronger one", () => {
    expect(Math.abs(edge("#20242c", 40, 8, 16) - 3.27)).toBeLessThan(0.1);
  });

  it("picks text that reads on any gray surface", () => {
    for (let level = 0; level < 256; level++) {
      const surface = `#${level.toString(16).padStart(2, "0").repeat(3)}`;
      expect(contrast(hexToRgb(inkOn(surface)), hexToRgb(surface))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps the accent blue where a blue reads", () => {
    expect(accentOn(SURFACE)).toBe("#1d4ed8");
  });

  it("turns both shadows inward when pressed", () => {
    const pair = { light: "#fff", dark: "#000" };
    expect(softShadow({ distance: 8, blur: 16 }, pair, false)).toBe("8px 8px 16px #000, -8px -8px 16px #fff");
    expect(softShadow({ distance: 8, blur: 16 }, pair, true)).toBe(
      "inset 8px 8px 16px #000, inset -8px -8px 16px #fff",
    );
  });

  it("gives small parts smaller shadows", () => {
    expect(smallDepth({ distance: 20, blur: 40 })).toEqual({ distance: 8, blur: 16 });
    expect(smallDepth({ distance: 2, blur: 4 })).toEqual({ distance: 1, blur: 2 });
    expect(smallDepth({ distance: 1, blur: 4 }).distance).toBe(1);
  });

  it("lights convex faces at the top left and concave ones at the bottom right", () => {
    expect(faceFill(faceEnds("Flat", SURFACE, 18))).toBe(SURFACE);
    expect(faceFill(faceEnds("Pressed", SURFACE, 18))).toBe(SURFACE);
    expect(faceFill(faceEnds("Convex", SURFACE, 18))).toBe("linear-gradient(135deg, #f1f3f6, #cfd7e2)");
    expect(faceFill(faceEnds("Concave", SURFACE, 18))).toBe("linear-gradient(135deg, #cfd7e2, #f1f3f6)");
  });

  const surfaces = ["#0f766e", "#00875a", "#808080", "#767676", "#3b82f6", SURFACE];
  it.each(surfaces)("keeps text readable across a face on %s", (surface) => {
    for (const shape of ["Convex", "Concave"] as const) {
      const faces = [surface, ...faceEnds(shape, surface, 40)];
      for (const color of [inkOn(...faces), accentOn(...faces)]) {
        for (const face of faces) {
          expect(contrast(hexToRgb(color), hexToRgb(face))).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it("darkens a pressed button under its icon, most at the top left", () => {
    const button = { radius: 40, depth: { distance: 20, blur: 40 }, inset: true };
    const [topLeft, bottomRight] = shadesUnderIcon(SURFACE, shades(SURFACE, 40), button, 12).map(
      (shade) => contrast([0, 0, 0], hexToRgb(shade)),
    );
    expect(topLeft).toBeLessThan(bottomRight);
    expect(bottomRight).toBeLessThan(contrast([0, 0, 0], hexToRgb(SURFACE)));
  });
});
