export const OCCLUSIONS = ["Ambient", "Specular"] as const;

export type Occlusion = (typeof OCCLUSIONS)[number];

const clamp = (value: number) => Math.min(1, Math.max(0, value));

// Lagarde and de Rousiers, "Moving Frostbite to Physically Based Rendering", 2014.
// Their roughness is the squared one, which is alpha here. The shader runs the same line.
export function specularOcclusion(facing: number, ao: number, alpha: number) {
  return clamp((facing + ao) ** (2 ** (-16 * alpha - 1)) - 1 + ao);
}

// The share of its reflection that a spot keeps. `facing` is the cosine of the viewing angle,
// `open` the ambient occlusion baked into the spot, and `strength` runs from 0 to 1.
export function reflectionKept(
  occlusion: Occlusion,
  facing: number,
  open: number,
  roughness: number,
  strength: number,
) {
  const ao = 1 + strength * (open - 1);
  return occlusion === "Ambient" ? ao : specularOcclusion(facing, ao, roughness * roughness);
}
