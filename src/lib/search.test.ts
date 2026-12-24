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

  it("returns an empty list when nothing matches", () => {
    const hits = filterSpecimens(specimens, {
      query: "zzzz-not-a-specimen",
      category: "all",
    });
    expect(hits).toHaveLength(0);
  });
});
