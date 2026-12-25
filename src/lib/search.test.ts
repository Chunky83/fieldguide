import { describe, expect, it } from "vitest";
import { listSpecimens } from "@/data/catalog";
import { filterSpecimens } from "@/lib/search";

describe("search and filter", () => {
  const specimens = listSpecimens();

  it("filters by category", () => {
    const shaders = filterSpecimens(specimens, { query: "", category: "shaders" });
    expect(shaders.length).toBeGreaterThan(0);
    expect(shaders).toEqual(specimens.filter((item) => item.category === "shaders"));
  });

  it("finds coyote time by alias and meaning", () => {
    const hits = filterSpecimens(specimens, { query: "coyote", category: "all" });
    expect(hits.some((item) => item.id === "coyote-time")).toBe(true);
  });

  const first = (query: string) => filterSpecimens(specimens, { query, category: "all" })[0]?.id;
  const named = specimens.flatMap((item) => item.aliases.map((alias) => [alias, item.id]));

  it.each(named)("puts the term first that is also called %s", (alias, id) => {
    expect(first(alias)).toBe(id);
  });

  // These name a part, a tool or one kind of the thing, so no page calls them another name for it.
  it.each([
    ["squint test", "visual-hierarchy"],
    ["8-bit", "pixel-art"],
    ["frosted glass", "glassmorphism"],
    ["cubic-bezier", "easing-curve"],
    ["normal map", "normal-mapping"],
    ["jump buffering", "input-buffering"],
  ])("still finds %s, a looser word that is only a tag", (word, id) => {
    expect(first(word)).toBe(id);
  });

  it("returns an empty list when nothing matches", () => {
    const hits = filterSpecimens(specimens, {
      query: "zzzz-not-a-specimen",
      category: "all",
    });
    expect(hits).toHaveLength(0);
  });
});
