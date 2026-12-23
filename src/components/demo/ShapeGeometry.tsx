export function ShapeGeometry({ shape }: { shape: "Sphere" | "Knot" | "Cube" }) {
  if (shape === "Knot") return <torusKnotGeometry args={[0.95, 0.34, 200, 32]} />;
  if (shape === "Cube") return <boxGeometry args={[1.9, 1.9, 1.9]} />;
  return <sphereGeometry args={[1.45, 96, 96]} />;
}
