import { describe, expect, it } from "vitest";
import { listSpecimens } from "@/data/catalog";
import type { SpecimenId } from "@/data/terms";
import { createSearch } from "@/lib/search";

// What someone types who has seen it and does not know the word. An AI wrote these without seeing the pages.
// The words of a real person are worth more, so put those in when you hear some.
const described: Record<SpecimenId, string> = {
  wireframe: "rough sketch of a page",
  "visual-hierarchy": "make the title stand out",
  "type-scale": "too many font sizes",
  "bento-grid": "boxes of different sizes",
  "skeleton-screen": "gray boxes while loading",
  "nine-patch": "stretch a button without squishing the corners",
  "rice-the-design": "make my terminal pretty",
  "empty-state": "what to show when a list is empty",
  affordance: "can't tell what is clickable",
  "progressive-disclosure": "hide advanced settings until needed",
  "coyote-time": "jump too late and it still works",
  "input-buffering": "pressed jump too early",
  hitstop: "game freezes for a moment when you hit someone",
  "information-scent": "people click the wrong link and go back",
  "graceful-degradation": "one part breaks and the rest still works",
  "perceived-latency": "make waiting feel shorter",
  "spatial-flow": "screens slide in and out",
  "optimistic-ui": "like shows instantly",
  sandbox: "try something without breaking it",
  parallax: "background moves slower",
  "impact-frame": "picture turns black and white for a split second on a punch",
  shader: "wavy water effect in a game",
  "fresnel-shader": "glowing edge like a force field",
  dithering: "few colors look like many",
  halftone: "newspaper dots",
  "pbr-material": "looks like real gold",
  "normal-mapping": "fake bumps on a flat wall",
  "fbm-terrain": "random mountains",
  "ambient-occlusion": "darker where two walls meet",
  "specular-occlusion": "cracks glow that should be dark",
  "toon-cel-shading": "3d that looks like a cartoon",
  "phong-attenuation": "lamp gets weaker far away",
  bloom: "neon lights glow",
  "cubemap-skybox": "sky all around a game",
  "mesh-gradient": "blurry color blobs",
  glassmorphism: "blurry see through panel",
  neumorphism: "soft buttons pushed out of the background",
  skeuomorphism: "looks like real leather",
  "neo-brutalism": "thick black borders and loud colors",
  isometric: "seen from above at an angle",
  "pixel-art": "old game graphics",
  "low-poly": "simple 3d shapes made of triangles",
  voxel: "minecraft blocks",
  "spring-physics": "bouncy menu",
  stagger: "list appears one by one",
  "easing-curve": "slows down at the end",
  "squash-and-stretch": "ball gets flat when it lands",
};

describe("search and filter", () => {
  const specimens = listSpecimens();
  const search = createSearch(specimens);
  const find = (query: string) => search({ query, category: "all" }).map((item) => item.id);

  it("filters by category", () => {
    const shaders = search({ query: "", category: "shaders" });
    expect(shaders.length).toBeGreaterThan(0);
    expect(shaders).toEqual(specimens.filter((item) => item.category === "shaders"));
  });

  it("searches inside the category that is picked", () => {
    expect(find("glow")[0]).toBe("bloom");
    const motion = search({ query: "bouncy ball", category: "motion" });
    expect(motion.length).toBeGreaterThan(0);
    expect(motion.every((item) => item.category === "motion")).toBe(true);
  });

  const named = specimens.flatMap(({ id, name, aliases }) => [name, ...aliases].map((word) => [word, id]));

  it.each(named)("puts the term first that is called %s", (word, id) => {
    expect(find(word)[0]).toBe(id);
  });

  // These name a part, a tool or one kind of the thing, so no page calls them another name for it.
  // Nothing but the tag brings the page up first, so a tag that gets lost shows here.
  it.each([
    ["squint test", "visual-hierarchy"],
    ["border image", "nine-patch"],
    ["test mode", "sandbox"],
    ["SSAO", "ambient-occlusion"],
    ["faceted", "low-poly"],
    ["cascade", "stagger"],
    ["elastic deformation", "squash-and-stretch"],
    ["multiplane", "parallax"],
  ])("still finds %s, a looser word that is only a tag", (word, id) => {
    expect(find(word)[0]).toBe(id);
    expect(specimens.find((item) => item.id === id)?.aliases).not.toContain(word);
  });

  it.each(Object.entries(described).map(([id, words]) => [words, id]))(
    "finds “%s” among the first three",
    (words, id) => {
      const found = find(words);
      expect(found.slice(0, 3)).toContain(id);
      expect(found.length).toBeLessThan(specimens.length / 3);
    },
  );

  it.each([
    ["glasmorphism", "glassmorphism"],
    ["parralax", "parallax"],
    ["skeumorphic", "skeuomorphism"],
    ["blury panle", "glassmorphism"],
    ["bouncey anmation", "spring-physics"],
    ["pixelart", "pixel-art"],
    ["ninepatch", "nine-patch"],
    ["cellshading", "toon-cel-shading"],
  ])("forgives a slip like %s", (typed, id) => {
    expect(find(typed)[0]).toBe(id);
  });

  it("finds a word that is still being typed", () => {
    for (const typed of ["fro", "fros", "froste", "frosted g", "frosted gla"]) {
      expect(find(typed), typed).toContain("glassmorphism");
    }
  });

  it("lists a category for its name, and takes a shade for no shader", () => {
    const shaders = specimens.filter((item) => item.category === "shaders").map((item) => item.id);
    expect(find("shaders")).toEqual(expect.arrayContaining(shaders));
    expect(find("flat shades")).not.toContain("shader");
  });

  it("returns an empty list when nothing matches", () => {
    expect(find("zzzz-not-a-specimen")).toHaveLength(0);
  });
});
