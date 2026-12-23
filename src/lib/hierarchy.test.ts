import { describe, expect, it } from "vitest";
import { readingOrder } from "@/lib/hierarchy";

const headline = { name: "headline", fontSize: 24, weight: 600, strength: 1 };
const text = { name: "text", fontSize: 15, weight: 400, strength: 0.7 };
const button = { name: "button", fontSize: 14, weight: 500, strength: 1, filled: true };

describe("reading order", () => {
  it("puts size and weight first, then a filled button, then quiet text", () => {
    expect(readingOrder([text, button, headline])).toEqual({
      names: ["headline", "button", "text"],
      clear: true,
    });
  });

  it("is not clear when two pieces pull about as hard", () => {
    const small = { ...headline, fontSize: 18, weight: 700 };
    expect(readingOrder([small, button]).clear).toBe(false);
  });

  it("lets a filled button beat a headline that is no bigger than the text", () => {
    const plain = { ...headline, fontSize: 15, weight: 400 };
    expect(readingOrder([plain, button]).names[0]).toBe("button");
  });
});
