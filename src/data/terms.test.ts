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

  it("names each concept in its definition and prompt recipe", () => {
    const required: Record<string, string[]> = {
      wireframe: ["wireframe"],
      "visual-hierarchy": ["visual hierarchy"],
      "bento-grid": ["bento"],
      "nine-patch": ["nine-patch"],
      "rice-the-design": ["rice"],
      affordance: ["affordance", "signifier"],
      "coyote-time": ["coyote time"],
      "spatial-flow": ["spatial flow"],
      "fresnel-shader": ["fresnel"],
      dithering: ["dither"],
      "pbr-material": ["pbr"],
      "fbm-terrain": ["fbm"],
      "toon-cel-shading": ["toon"],
      "phong-attenuation": ["phong", "attenuation"],
      "cubemap-skybox": ["cubemap", "skybox"],
      glassmorphism: ["glassmorphism"],
      skeuomorphism: ["skeuomorph"],
      isometric: ["isometric"],
      "low-poly": ["low poly"],
      "spring-physics": ["spring"],
      "easing-curve": ["easing"],
    };

    for (const entry of listSpecimens()) {
      const haystack = `${entry.name} ${entry.meaning} ${entry.prompt.phrase} ${entry.prompt.fullPrompt}`.toLowerCase();
      for (const token of required[entry.id]) {
        expect(haystack).toContain(token);
      }
    }

    expect(registry.affordance.prompt.fullPrompt.toLowerCase()).toContain("affordance");
    expect(registry.affordance.prompt.fullPrompt.toLowerCase()).toContain("signifier");
    expect(registry.affordance.aliases).not.toContain("signifier");
    expect(registry["coyote-time"].aliases).not.toContain("jump buffer");
  });
});
