import { describe, expect, it } from "vitest";
import { listSpecimens } from "@/data/catalog";
import { filterSpecimens } from "@/lib/search";

describe("search and filter", () => {
  const specimens = listSpecimens();

  it("filters by category", () => {
    const shaders = filterSpecimens(specimens, { query: "", category: "shaders" });
    expect(shaders.length).toBe(8);
    expect(shaders.every((item) => item.category === "shaders")).toBe(true);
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
