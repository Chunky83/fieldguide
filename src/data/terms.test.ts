import { describe, expect, it } from "vitest";
import { listSpecimens } from "@/data/catalog";
import { registry, specimenOrder } from "@/data/terms";
import { demoModules } from "@/demos/registry";
import { CATEGORY_ORDER } from "@/types/fieldguide";

describe("specimen registry", () => {
  it("has every specimen, across 6 categories", () => {
    const specimens = listSpecimens();
    expect(specimens.map((item) => item.id).sort()).toEqual([...specimenOrder].sort());
    expect(new Set(specimens.map((item) => item.category))).toEqual(
      new Set(CATEGORY_ORDER),
    );
  });

  it("lists the menu category by category, in the order of the tabs", () => {
    const categories = listSpecimens().map((item) => item.category);
    const hint = "In specimenOrder, put a new id beside the others of its category.";
    expect(categories.filter((category, i) => category !== categories[i - 1]), hint).toEqual(CATEGORY_ORDER);
  });

  it("includes the required named specimens", () => {
    expect(registry.wireframe.name).toBe("Wireframe");
    expect(registry["nine-patch"].name).toBe("Nine-patch");
    expect(registry["coyote-time"].name).toBe("Coyote Time");
    expect(registry["rice-the-design"].name).toBe("Rice the Design");
    expect(registry.sandbox.name).toBe("Sandbox");
  });

  it("keeps related ids valid and prompt recipes populated", () => {
    for (const entry of listSpecimens()) {
      expect(entry.prompt.fullPrompt.length).toBeGreaterThan(20);
      const { module } = entry.demo;
      for (const name of [module, entry.illustration ?? module]) {
        expect(demoModules[name], `List "${name}" of ${entry.id} in src/demos/registry.ts`).toBeDefined();
      }
      for (const related of entry.related) {
        expect(registry[related]).toBeDefined();
      }
    }
  });

  it("links each term to at most four others, none twice and never to itself", () => {
    for (const { id, related } of listSpecimens()) {
      expect(related, id).not.toContain(id);
      expect(new Set(related).size, id).toBe(related.length);
      expect(related.length, id).toBeLessThanOrEqual(4);
    }
  });

  it("opens every page in plain words: three sentences at most, 260 characters, no formulas", () => {
    for (const { id, meaning } of listSpecimens()) {
      expect(meaning.split(/(?<=[.!?]) /).length, id).toBeLessThanOrEqual(3);
      expect(meaning.length, id).toBeLessThanOrEqual(260);
      expect(meaning, id).not.toMatch(/[=^*/_{}<>]|\w\(/);
    }
  });

  it("names each concept in its definition and prompt recipe", () => {
    const required: Record<string, string[]> = {
      wireframe: ["wireframe"],
      "visual-hierarchy": ["visual hierarchy"],
      "type-scale": ["modular scale"],
      "bento-grid": ["bento"],
      "skeleton-screen": ["skeleton"],
      "nine-patch": ["nine-patch"],
      "rice-the-design": ["rice"],
      "empty-state": ["empty state"],
      affordance: ["affordance", "signifier"],
      "progressive-disclosure": ["progressive disclosure"],
      "coyote-time": ["coyote time"],
      "input-buffering": ["input buffering"],
      hitstop: ["hitstop"],
      "information-scent": ["information scent"],
      "graceful-degradation": ["graceful degradation"],
      "perceived-latency": ["perceived latency"],
      "spatial-flow": ["spatial flow"],
      "optimistic-ui": ["optimistic"],
      sandbox: ["sandbox"],
      parallax: ["parallax"],
      "impact-frame": ["impact frame"],
      shader: ["shader", "vertex", "fragment"],
      "fresnel-shader": ["fresnel"],
      dithering: ["dither"],
      halftone: ["halftone"],
      "pbr-material": ["pbr"],
      "normal-mapping": ["normal map"],
      "fbm-terrain": ["fbm"],
      "ambient-occlusion": ["ambient occlusion"],
      "toon-cel-shading": ["toon"],
      "phong-attenuation": ["phong", "attenuation"],
      bloom: ["bloom"],
      "cubemap-skybox": ["cubemap", "skybox"],
      "mesh-gradient": ["mesh gradient"],
      "specular-occlusion": ["specular occlusion", "ambient occlusion"],
      glassmorphism: ["glassmorphism"],
      neumorphism: ["neumorphism"],
      skeuomorphism: ["skeuomorph"],
      "neo-brutalism": ["neo-brutalism"],
      isometric: ["isometric"],
      "pixel-art": ["pixel art"],
      "low-poly": ["low poly"],
      voxel: ["voxel"],
      "spring-physics": ["spring"],
      stagger: ["stagger"],
      "easing-curve": ["easing"],
      "squash-and-stretch": ["squash"],
    };

    for (const entry of listSpecimens()) {
      const haystack = `${entry.name} ${entry.meaning} ${entry.prompt.phrase} ${entry.prompt.fullPrompt}`.toLowerCase();
      const tokens: string[] | undefined = required[entry.id];
      const missing = `Add ${entry.id} to the list above, with a word that its text must hold.`;
      expect(tokens, missing).toBeDefined();
      for (const token of tokens ?? []) {
        expect(haystack, entry.id).toContain(token.toLowerCase());
      }
    }

    expect(registry.affordance.prompt.fullPrompt.toLowerCase()).toContain("affordance");
    expect(registry.affordance.prompt.fullPrompt.toLowerCase()).toContain("signifier");
    expect(registry.affordance.aliases).not.toContain("signifier");
    expect(registry["coyote-time"].aliases).not.toContain("jump buffer");
  });
});
