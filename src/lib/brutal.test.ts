import { describe, expect, it } from "vitest";
import {
  BRUTAL_CARD,
  BRUTAL_HINT,
  BRUTAL_INK,
  BRUTAL_PALETTES,
  brutalNote,
  fillNames,
  hardShadow,
} from "@/lib/brutal";
import { contrast, hexToRgb } from "@/lib/color";

const ratio = (a: string, b: string) => contrast(hexToRgb(a), hexToRgb(b));

describe.each(Object.entries(BRUTAL_PALETTES))("%s", (_, palette) => {
  it("keeps dark text readable on every fill", () => {
    for (const fill of [palette.back, palette.main, palette.extra]) {
      expect(ratio(BRUTAL_INK, fill.color), fill.name).toBeGreaterThanOrEqual(4.5);
    }
  });
});

it("keeps the card's text and hint readable", () => {
  expect(ratio(BRUTAL_INK, BRUTAL_CARD)).toBeGreaterThanOrEqual(4.5);
  expect(ratio(BRUTAL_HINT, BRUTAL_CARD)).toBeGreaterThanOrEqual(4.5);
});

it("names the three fills the way a sentence does", () => {
  expect(fillNames("Lemon")).toBe("lemon yellow, hot pink and sky blue");
});

it("draws a shadow with no blur", () => {
  expect(hardShadow(6)).toBe(`6px 6px 0 ${BRUTAL_INK}`);
});

it("says what the current settings do to the style", () => {
  expect(brutalNote(3, 6)).toContain("a 3px outline, one flat color inside and a 6px shadow");
  expect(brutalNote(3, 0)).toContain("nowhere to go");
  expect(brutalNote(2, 3)).toContain("Tamed");
  expect(brutalNote(1, 4)).toContain("too thin");
  expect(brutalNote(3, 2)).toContain("A 2px shadow hardly shows");
  expect(brutalNote(5, 9)).toContain("Turned up this far");
});

it.each([
  [3, 3],
  [2, 4],
  [2, 12],
  [6, 4],
  [4, 9],
  [5, 8],
])("still calls a %ipx outline with a %ipx shadow the recipe", (border, offset) => {
  expect(brutalNote(border, offset)).toContain("The recipe");
});
