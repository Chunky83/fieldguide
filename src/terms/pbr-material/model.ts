export function describeMaterial(roughness: number, metalness: number): string {
  if (metalness >= 0.6) {
    if (roughness < 0.15) return "polished metal";
    if (roughness < 0.5) return "satin metal";
    return roughness < 0.8 ? "brushed metal" : "rough cast metal";
  }
  if (metalness > 0.3) return "metallic paint";
  if (roughness < 0.2) return "glossy plastic";
  return roughness < 0.6 ? "satin plastic" : "matte clay";
}
