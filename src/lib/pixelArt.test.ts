import { describe, expect, it } from "vitest";
import { hexToRgb, type Rgb } from "@/lib/color";
import { dithered, nearest, PALETTES, pixelArt, sampleScene, wholeScale, type PaletteName } from "@/lib/pixelArt";

const names = Object.keys(PALETTES) as PaletteName[];
const plain = { outline: false, dither: false };

describe("pixel art", () => {
  it("picks the closest palette color", () => {
    const palette: Rgb[] = [[0, 0, 0], [255, 255, 255], [200, 30, 30]];
    expect(nearest([10, 20, 5], palette)).toBe(0);
    expect(nearest([240, 250, 235], palette)).toBe(1);
    expect(nearest([180, 60, 50], palette)).toBe(2);
  });

  it("holds only palette colors, with every setting", () => {
    for (const colors of names) {
      const allowed = new Set(PALETTES[colors].map((hex) => String(hexToRgb(hex))));
      expect(allowed.size).toBe(Number(colors.split(" ")[0]));
      for (const width of [16, 32]) {
        const scene = sampleScene(width);
        for (const on of [false, true]) {
          const pixels = pixelArt(scene, { colors, outline: on, dither: on });
          expect(pixels).toHaveLength(width * scene.height);
          expect(pixels.every((pixel) => allowed.has(String(pixel)))).toBe(true);
        }
      }
    }
  });

  it("outlines with thin lines of the darkest color", () => {
    const scene = sampleScene(48);
    for (const colors of names) {
      const before = pixelArt(scene, { ...plain, colors });
      const after = pixelArt(scene, { ...plain, colors, outline: true });
      const darkest = String(hexToRgb(PALETTES[colors][0]));
      const changed = after.map((pixel, i) => String(pixel) !== String(before[i]));
      const lines = changed.filter(Boolean).length;
      expect(lines).toBeGreaterThan(80);
      expect(lines).toBeLessThan(after.length / 5);
      expect(after.every((pixel, i) => !changed[i] || String(pixel) === darkest)).toBe(true);
      const buried = changed.filter(
        (is, i) => is && [i - 1, i + 1, i - 48, i + 48].every((other) => changed[other] ?? true),
      );
      expect(buried).toHaveLength(0);
    }
  });

  it("dithers from one color to the next without ever stepping back", () => {
    const share = (palette: Rgb[], last: number, level: number) =>
      [0, 1, 2, 3].map((i) => Number(dithered([level, level, level], palette, i % 2, i >> 1) === last));
    const [black, white]: Rgb[] = [[0, 0, 0], [255, 255, 255]];
    for (const [palette, last] of [[[black, white], 1], [[white, black], 0]] as [Rgb[], number][]) {
      let before = 0;
      for (let level = 0; level <= 255; level++) {
        const now = share(palette, last, level).reduce((sum, on) => sum + on);
        expect(now).toBeGreaterThanOrEqual(before);
        before = now;
      }
      expect(share(palette, last, 0)).toEqual([0, 0, 0, 0]);
      expect(share(palette, last, 255)).toEqual([1, 1, 1, 1]);
      const [a, b, c, d] = share(palette, last, 127);
      expect([a === d, b === c, a !== b]).toEqual([true, true, true]);
    }
  });

  it("does not dither with a color of another hue", () => {
    const palette: Rgb[] = [[60, 120, 90], [150, 50, 90], [70, 40, 90]];
    for (let i = 0; i < 4; i++) expect(dithered([80, 150, 80], palette, i % 2, i >> 1)).toBe(0);
  });

  it("changes the picture with dithering, in every palette and at every grid width", () => {
    for (let width = 16; width <= 96; width += 8) {
      const scene = sampleScene(width);
      for (const colors of names) {
        const pixels = String(pixelArt(scene, { ...plain, colors }));
        expect(String(pixelArt(scene, { ...plain, colors, dither: true }))).not.toBe(pixels);
      }
    }
  });

  it("scales by the largest whole number that fits", () => {
    expect(wholeScale(48, 36, 460, 312)).toBe(8);
    expect(wholeScale(48, 36, 200, 312)).toBe(4);
    expect(wholeScale(96, 72, 600, 400)).toBe(5);
    expect(wholeScale(16, 12, 160, 120)).toBe(10);
    expect(wholeScale(96, 72, 50, 50)).toBe(1);
  });
});
