import { describe, expect, it } from "vitest";
import { sandboxes } from "@/data/sandboxes";
import { describeMaterial } from "./model";

describe("PBR materials", () => {
  it("calls each preset what its name promises", () => {
    const { presets } = sandboxes["pbr-material"];
    const names = Object.entries(presets ?? {}).map(([name, { roughness = 0, metalness = 0 }]) => [
      name,
      describeMaterial(roughness, metalness),
    ]);
    expect(names).toEqual([
      ["Chrome", "polished metal"],
      ["Brushed gold", "brushed metal"],
      ["Toy plastic", "glossy plastic"],
      ["Matte clay", "matte clay"],
    ]);
  });
});
