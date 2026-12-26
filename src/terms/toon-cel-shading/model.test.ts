import { describe, expect, it } from "vitest";
import { steppedLight } from "./model";

describe("toon shading", () => {
  it.each([2, 3, 4, 5, 6])("gives %i layers as many even shades, from none to full light", (layers) => {
    const shades = new Set(Array.from({ length: 1001 }, (_, i) => steppedLight(i / 1000, layers)));
    expect([...shades]).toEqual(Array.from({ length: layers }, (_, i) => i / (layers - 1)));
  });
});
