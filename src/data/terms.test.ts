import { describe, expect, it } from "vitest";
import { listSpecimens } from "@/data/catalog";
import { registry, specimenOrder } from "@/data/terms";
import { CATEGORY_ORDER } from "@/types/fieldguide";

describe("specimen registry", () => {
  it("seeds 21 specimens across 6 categories", () => {
    const specimens = listSpecimens();
    expect(specimens).toHaveLength(21);
    expect(specimenOrder).toHaveLength(21);
    expect(new Set(specimens.map((item) => item.category))).toEqual(
      new Set(CATEGORY_ORDER),
    );
  });

  it("includes the required named specimens and shader sources", () => {
    expect(registry.wireframe.name).toBe("Wireframe");
    expect(registry["nine-patch"].name).toBe("Nine-patch");
    expect(registry["coyote-time"].name).toBe("Coyote Time");
    expect(registry["rice-the-design"].name).toBe("Rice the Design");
    expect(registry["fbm-terrain"].source?.label).toBe("Chunky83/stress");
    expect(registry["toon-cel-shading"].source?.label).toBe("Chunky83/stress");
    expect(registry["phong-attenuation"].source?.label).toBe("Chunky83/stress");
    expect(registry["cubemap-skybox"].source?.label).toBe("Chunky83/stress");
  });

  it("keeps related ids valid and prompt recipes populated", () => {
    for (const entry of listSpecimens()) {
      expect(entry.prompt.fullPrompt.length).toBeGreaterThan(20);
      for (const related of entry.related) {
        expect(registry[related]).toBeDefined();
      }
    }
  });
});
