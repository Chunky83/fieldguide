import { expect, it } from "vitest";
import { sources } from "@/data/sources";

const files = import.meta.glob<string>(["/index.html", "/public/**", "/src/**", "!/src/**/*.test.*"], {
  query: "?raw",
  import: "default",
  eager: true,
});

const LINKS = "/src/data/sources.ts";

it("needs nothing from outside: no file of the app holds a web address, but the one with the sources", () => {
  expect(Object.keys(files).length).toBeGreaterThan(80);
  for (const [file, text] of Object.entries(files)) {
    if (file === LINKS) continue;
    // Only the name of a file format. Nothing ever loads it.
    const addresses = text.replaceAll("http://www.w3.org/2000/svg", "").match(/https?:\/\/\S+/gi);
    expect(addresses, `${file} has a web address`).toBeNull();
  }
});

it("holds in that one file nothing but the links of the sources", () => {
  const linked = new Set(Object.values(sources).flatMap((list) => list.map((source) => source.href)));
  const written = files[LINKS].match(/https?:\/\/[^\s"`]+/gi) ?? [];
  // An address may hold an apostrophe, so one in single quotes still has the quote that closes it.
  const plain = written.map((address) => (linked.has(address) ? address : address.replace(/'[,;)\]}]*$/, "")));
  const strays = plain.filter((address) => !linked.has(address));
  expect(strays, `${LINKS} holds an address that is no link of a source`).toEqual([]);
  const unread = [...linked].filter((address) => !plain.includes(address));
  expect(unread, `${LINKS} needs each address written out in one piece, from https:// on`).toEqual([]);
});
