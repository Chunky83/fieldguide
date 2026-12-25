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
    const addresses = text.replaceAll("http://www.w3.org/2000/svg", "").match(/https?:\/\/\S+/g);
    expect(addresses, `${file} has a web address`).toBeNull();
  }
});

it("holds in that one file nothing but the links of the sources", () => {
  const written = files[LINKS].match(/https?:\/\/[^\s"]+/g) ?? [];
  const linked = Object.values(sources).flatMap((list) => list.map((source) => source.href));
  expect(written.sort()).toEqual(linked.sort());
});
