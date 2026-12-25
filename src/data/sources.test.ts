import { describe, expect, it } from "vitest";
import { sources } from "@/data/sources";
import { specimenOrder } from "@/data/terms";

const FILE = "src/data/sources.ts";
const all = specimenOrder.flatMap((id) => (sources[id] ?? []).map((source) => ({ id, ...source })));

const TRACKER = /^(utm_|fbclid$|gclid$|mc_|ref$|ref_src$|source$|si$|srsltid$)/i;
const SHORTENERS = [
  ...["bit.ly", "t.co", "goo.gl", "tinyurl.com", "ow.ly", "buff.ly", "is.gd"],
  ...["lnkd.in", "rebrand.ly", "t.ly", "shorturl.at", "cutt.ly", "rb.gy", "tiny.cc", "youtu.be"],
];

describe("sources", () => {
  it("gives every term one to three, and none twice", () => {
    const listed = Object.keys(sources);
    expect([...listed].sort(), `${FILE} has an entry for every term, and for nothing else`).toEqual(
      [...specimenOrder].sort(),
    );
    expect(listed, `${FILE} lists the terms in the order of specimenOrder`).toEqual([...specimenOrder]);
    for (const id of specimenOrder) {
      const addresses = sources[id].map((source) => source.href);
      expect(addresses.length, id).toBeGreaterThanOrEqual(1);
      expect(addresses.length, id).toBeLessThanOrEqual(3);
      expect(new Set(addresses).size, `${id} lists the same address twice`).toBe(addresses.length);
    }
  });

  it("links to plain https addresses, written the way a browser shows them", () => {
    for (const { id, href } of all) {
      expect(URL.canParse(href), `${id}: "${href}" is no whole address, so start it with https://`).toBe(true);
      const address = new URL(href);
      expect(address.protocol, href).toBe("https:");
      expect(address.href, `${id}: copy ${href} from the address bar, where it reads ${address.href}`).toBe(href);
      expect(address.username + address.password, href).toBe("");
      expect([...address.searchParams.keys()].filter((key) => TRACKER.test(key)), href).toEqual([]);
      expect(SHORTENERS, `${id}: ${href} is a short link`).not.toContain(address.hostname.replace(/^www\./, ""));
    }
  });

  it("names each work, who it is by, and what a reader finds there", () => {
    const thisYear = new Date().getFullYear();
    for (const { id, title, by, year, note } of all) {
      for (const text of [title, by, note]) expect(text, id).toMatch(/^\S(.*\S)?$/);
      // The page writes the comma, the year and the full stop after it.
      expect(by, `${id}: end "${by}" without a full stop or a comma`).not.toMatch(/[.,;:]$/);
      // A quotation mark or a bracket may stand before the first letter and after the full stop.
      expect(note, `${id}: start with a capital or a digit, and end with a full stop: "${note}"`).toMatch(
        /^["“‘(]?[\p{Lu}\p{N}].*\.["”’)]?$/u,
      );
      const inside = note.replace(/\.["”’)]?$/, "");
      expect(inside, `${id}: one sentence, and not "${note}"`).not.toMatch(
        /(?<!\b(?:vs|e\.g|i\.e|cf|St|Dr|Mr|Mrs|Ms|Jr|Inc|No|\p{Lu}))[.!?]["”’)]?\s+["“‘(]?\p{Lu}/u,
      );
      expect(note.length, `${id}: at most 110 characters, and not "${note}"`).toBeLessThanOrEqual(110);
      if (year !== undefined) {
        expect(Number.isInteger(year), `${id}: ${year}`).toBe(true);
        expect(year, id).toBeGreaterThanOrEqual(1800);
        expect(year, id).toBeLessThanOrEqual(thisYear);
      }
    }
  });
});
