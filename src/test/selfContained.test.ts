import { expect, it } from "vitest";

const files = import.meta.glob<string>(["/index.html", "/public/**", "/src/**", "!/src/**/*.test.*"], {
  query: "?raw",
  import: "default",
  eager: true,
});

it("needs nothing from outside: no file of the app holds a web address", () => {
  expect(Object.keys(files).length).toBeGreaterThan(80);
  for (const [file, text] of Object.entries(files)) {
    // Only the name of a file format. Nothing ever loads it.
    const addresses = text.replaceAll("http://www.w3.org/2000/svg", "").match(/https?:\/\/\S+/g);
    expect(addresses, `${file} has a web address`).toBeNull();
  }
});
