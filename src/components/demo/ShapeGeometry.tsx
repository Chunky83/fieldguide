import { suzanne } from "@/models/suzanne";

export type Shape = "Sphere" | "Knot" | "Cube" | "Monkey" | "Pill";

export function ShapeGeometry({ shape }: { shape: Shape }) {
  if (shape === "Knot") return <torusKnotGeometry args={[0.95, 0.34, 200, 32]} />;
  if (shape === "Cube") return <boxGeometry args={[1.9, 1.9, 1.9]} />;
  if (shape === "Monkey") return <primitive object={suzanne} attach="geometry" />;
  if (shape === "Pill") return <capsuleGeometry args={[0.95, 0.95, 24, 96]} />;
  return <sphereGeometry args={[1.45, 96, 96]} />;
}
