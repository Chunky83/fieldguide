import { describe, expect, it } from "vitest";
import { OCCLUSIONS, reflectionKept, specularOcclusion } from "@/lib/specularOcclusion";
import { occludedMetal } from "@/shaders/specularOcclusion";

const FACINGS = [0.05, 0.2, 0.5, 0.8, 1];
const ALPHAS = [0, 0.01, 0.0625, 0.36, 1];

describe("specular occlusion", () => {
  it("leaves an open spot alone, blacks out a closed one and never adds light", () => {
    for (const facing of FACINGS) {
      for (const alpha of ALPHAS) {
        expect(specularOcclusion(facing, 1, alpha)).toBe(1);
        expect(specularOcclusion(facing, 0, alpha)).toBe(0);
        for (const ao of [0.25, 0.5, 0.75]) {
          expect(specularOcclusion(facing, ao, alpha)).toBeGreaterThanOrEqual(0);
          expect(specularOcclusion(facing, ao, alpha)).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it("gives a rough surface its ambient occlusion, from any angle", () => {
    for (const facing of FACINGS) {
      for (const ao of [0.2, 0.5, 0.8]) expect(specularOcclusion(facing, ao, 1)).toBeCloseTo(ao, 3);
    }
  });

  // The two agree where the cosine of the viewing angle is 1 - ao.
  it("keeps more than a plain multiply on a smooth surface facing you, and less at a slant", () => {
    for (const ao of [0.3, 0.5, 0.7]) {
      for (const alpha of [0, 0.01, 0.0625]) {
        expect(specularOcclusion(1 - ao, ao, alpha)).toBeCloseTo(ao);
        expect(specularOcclusion(1, ao, alpha)).toBeGreaterThan(ao);
        expect(specularOcclusion((1 - ao) / 2, ao, alpha)).toBeLessThan(ao);
      }
    }
  });

  // The formula takes the roughness squared. Fed the roughness itself, this would give 51%.
  it("squares the roughness that the controls set", () => {
    expect(reflectionKept("Specular", 1, 0.5, 0.25, 1)).toBeCloseTo(1.5 ** 0.25 - 0.5);
  });

  it("blocks as much of the baked occlusion as the strength says", () => {
    expect(reflectionKept("Ambient", 0.3, 0.5, 0.25, 0.5)).toBe(0.75);
    expect(reflectionKept("Specular", 0.3, 0.5, 0.25, 0)).toBe(1);
    expect(reflectionKept("Specular", 1, 0.5, 0.25, 0.5)).toBe(specularOcclusion(1, 0.75, 0.0625));
  });

  it("is worked out in the shader just as it is here", () => {
    const find = (part: RegExp) => {
      const [, found] = part.exec(occludedMetal.fragmentShader) ?? [];
      expect(found, String(part)).toBeDefined();
      return found;
    };
    const formula = find(
      /float specularOcclusion\(float NdotV, float ao, float alpha\) \{\s*return (.+?);/,
    );
    // These few lines of GLSL are also JavaScript, once the functions they call exist.
    const inShader = new Function(
      "uSpecular", "NdotV", "vAo", "uRoughness", "uStrength",
      `const { pow } = Math;
      const exp2 = (x) => 2 ** x;
      const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
      const mix = (a, b, part) => a + (b - a) * part;
      const specularOcclusion = (NdotV, ao, alpha) => ${formula};
      const alpha = ${find(/float alpha = (.+?);/)};
      const ao = ${find(/float ao = (.+?);/)};
      return ${find(/float kept = (.+?);/)};`,
    );
    for (const kind of OCCLUSIONS) {
      for (const facing of FACINGS) {
        for (const open of [0, 0.3, 0.5, 1]) {
          for (const roughness of [0, 0.25, 0.5, 1]) {
            for (const strength of [0, 0.5, 1]) {
              const kept = reflectionKept(kind, facing, open, roughness, strength);
              expect(inShader(kind === "Specular", facing, open, roughness, strength)).toBeCloseTo(kept, 10);
            }
          }
        }
      }
    }
  });
});
