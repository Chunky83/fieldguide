import { describe, expect, it } from "vitest";
import { sources } from "@/data/sources";
import { specimenOrder } from "@/data/terms";

const all = specimenOrder.flatMap((id) => sources[id].map((source) => ({ id, ...source })));

const TRACKER = /^(utm_|fbclid$|gclid$|mc_|ref$|ref_src$|source$)/;
const SHORTENERS = ["bit.ly", "t.co", "goo.gl", "tinyurl.com", "ow.ly", "buff.ly", "is.gd"];

describe("sources", () => {
  it("gives every term one to three, and none twice", () => {
    expect(Object.keys(sources)).toEqual([...specimenOrder]);
    for (const id of specimenOrder) {
      const addresses = sources[id].map((source) => source.href);
      expect(addresses.length, id).toBeGreaterThanOrEqual(1);
      expect(addresses.length, id).toBeLessThanOrEqual(3);
      expect(new Set(addresses).size, id).toBe(addresses.length);
    }
  });

  it("links to plain https addresses, written the way a browser shows them", () => {
    for (const { id, href } of all) {
      const address = new URL(href);
      expect(address.protocol, href).toBe("https:");
      expect(address.href, `${id}: ${href}`).toBe(href);
      expect(address.username + address.password, href).toBe("");
      expect([...address.searchParams.keys()].filter((key) => TRACKER.test(key)), href).toEqual([]);
      expect(SHORTENERS, href).not.toContain(address.hostname);
    }
  });

  it("names each work, who it is by, and what a reader finds there", () => {
    const thisYear = new Date().getFullYear();
    for (const { id, title, by, year, note } of all) {
      for (const text of [title, by, note]) expect(text, id).toMatch(/^\S(.*\S)?$/);
      // The page writes the comma, the year and the full stop after it.
      expect(by, `${id}: ${by}`).not.toMatch(/[.,;:]$/);
      expect(note, `${id}: ${note}`).toMatch(/^[A-Z0-9].*\.$/);
      expect(note.length, `${id}: ${note}`).toBeLessThanOrEqual(110);
      if (year !== undefined) {
        expect(Number.isInteger(year), `${id}: ${year}`).toBe(true);
        expect(year, id).toBeGreaterThanOrEqual(1800);
        expect(year, id).toBeLessThanOrEqual(thisYear);
      }
    }
  });
});
