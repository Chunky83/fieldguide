import { expect, it } from "vitest";
import { sources } from "@/data/sources";

const files = import.meta.glob<string>(["/index.html", "/public/**", "/src/**", "!/src/**/*.test.*"], {
  query: "?raw",
  import: "default",
  eager: true,
});

// The sources of each term, in its own folder.
const isLinks = (file: string) => /^\/src\/terms\/[^/]+\/sources\.ts$/.test(file);

it("needs nothing from outside: no file of the app holds a web address, but the sources of the terms", () => {
  expect(Object.keys(files).length).toBeGreaterThan(80);
  for (const [file, text] of Object.entries(files)) {
    if (isLinks(file)) continue;
    // Only the name of a file format. Nothing ever loads it.
    const addresses = text.replaceAll("http://www.w3.org/2000/svg", "").match(/https?:\/\/\S+/gi);
    expect(addresses, `${file} has a web address`).toBeNull();
  }
});

it.each(Object.entries(sources))("holds in the sources of a term nothing but their links: %s", (id, list) => {
  const file = `/src/terms/${id}/sources.ts`;
  const linked = new Set(list.map((source) => source.href));
  const written = files[file].match(/https?:\/\/[^\s"`]+/gi) ?? [];
  // An address may hold an apostrophe, so one in single quotes still has the quote that closes it.
  const plain = written.map((address) => (linked.has(address) ? address : address.replace(/'[,;)\]}]*$/, "")));
  const strays = plain.filter((address) => !linked.has(address));
  expect(strays, `${file} holds an address that is no link of a source`).toEqual([]);
  const unread = [...linked].filter((address) => !plain.includes(address));
  expect(unread, `${file} needs each address written out in one piece, from https:// on`).toEqual([]);
});

it("has no file with sources but those of the terms", () => {
  expect(Object.keys(files).filter(isLinks).sort()).toEqual(
    Object.keys(sources).map((id) => `/src/terms/${id}/sources.ts`).sort(),
  );
});
