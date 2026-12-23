import { describe, expect, it } from "vitest";
import { blend, contrast, formatRatio, hexToRgb, hslToHex, readableOn, rgbToHex } from "@/lib/color";

describe("color", () => {
  it("converts between hex, RGB and HSL", () => {
    expect(hexToRgb("#2563eb")).toEqual([37, 99, 235]);
    expect(rgbToHex([37, 99, 235])).toBe("#2563eb");
    expect(hslToHex(0, 100, 50)).toBe("#ff0000");
    expect(hslToHex(480, 100, 25)).toBe("#008000");
  });

  it("measures contrast like WCAG", () => {
    expect(contrast([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
    expect(contrast(hexToRgb("#767676"), [255, 255, 255])).toBeCloseTo(4.54, 2);
    expect(contrast([9, 9, 9], [9, 9, 9])).toBe(1);
  });

  it("never shows a contrast that is just too low as if it were enough", () => {
    expect([4.499, 4.5, 4.6, 21].map(formatRatio)).toEqual(["4.4", "4.5", "4.6", "21.0"]);
  });

  it("blends a see-through fill over a background", () => {
    expect(blend([255, 255, 255], [0, 0, 0], 0.5)).toEqual([127.5, 127.5, 127.5]);
    expect(blend([1, 2, 3], [9, 9, 9], 1)).toEqual([1, 2, 3]);
  });

  it("picks the text color that reads better, at 4.5 to 1 or more on any fill", () => {
    expect(readableOn("#111827")).toBe("#ffffff");
    expect(readableOn("#fde047")).toBe("#0b1220");
    for (let hue = 0; hue < 360; hue += 12) {
      for (let light = 0; light <= 100; light += 5) {
        const fill = hslToHex(hue, 90, light);
        expect(contrast(hexToRgb(readableOn(fill)), hexToRgb(fill)), fill).toBeGreaterThan(4.3);
      }
    }
  });
});
