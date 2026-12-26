import { BufferAttribute, Color, IcosahedronGeometry, SRGBColorSpace, Vector3 } from "three";
import { blend, hexToRgb } from "@/lib/color";

const SHADES = 5;

// The same corner always gets the same number, so triangles that share it stay together.
function randomAt({ x, y, z }: Vector3) {
  const value = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return value - Math.floor(value);
}

export interface LowPolyOptions {
  detail: number;
  // How far corners move in or out, as a part of the radius.
  rough: number;
  flat: boolean;
  base: string;
}

export function lowPolyBall({ detail, rough, flat, base }: LowPolyOptions): IcosahedronGeometry {
  const radius = 1.55;
  const ball = new IcosahedronGeometry(radius, detail);
  const position = ball.getAttribute("position");
  const corners = Array.from({ length: position.count }, (_, i) =>
    new Vector3().fromBufferAttribute(position, i),
  );
  const names = corners.map((corner) =>
    corner.toArray().map((part) => Math.round(part * 1000)).join(),
  );
  corners.forEach((corner, i) => {
    const seed = new Vector3(...corner.toArray().map((part) => Math.round(part * 1000) / 1000));
    corner.multiplyScalar(1 + (randomAt(seed) - 0.5) * 2 * rough);
    position.setXYZ(i, corner.x, corner.y, corner.z);
  });

  ball.computeVertexNormals();
  if (!flat) {
    const normal = ball.getAttribute("normal");
    const sums = new Map<string, Vector3>();
    names.forEach((name, i) => {
      const sum = sums.get(name) ?? new Vector3();
      sums.set(name, sum.add(new Vector3().fromBufferAttribute(normal, i)));
    });
    sums.forEach((sum) => sum.normalize());
    names.forEach((name, i) => {
      const { x, y, z } = sums.get(name)!;
      normal.setXYZ(i, x, y, z);
    });
  }

  const ink = hexToRgb(base);
  const colors = corners.flatMap((corner, i) => {
    const first = i - (i % 3);
    const y = flat ? (corners[first].y + corners[first + 1].y + corners[first + 2].y) / 3 : corner.y;
    const shade = Math.round(((y / radius + 1) / 2) * (SHADES - 1)) / (SHADES - 1);
    const mixed =
      shade > 0.5
        ? blend([255, 255, 255], ink, (shade - 0.5) * 0.7)
        : blend([8, 12, 32], ink, (0.5 - shade) * 0.9);
    const [red, green, blue] = mixed.map((channel) => channel / 255);
    return new Color().setRGB(red, green, blue, SRGBColorSpace).toArray();
  });
  ball.setAttribute("color", new BufferAttribute(new Float32Array(colors), 3));
  return ball;
}

// The ball starts with 20 sides, and each one splits into (detail + 1) squared.
export function triangleCount(detail: number): number {
  return 20 * (detail + 1) ** 2;
}
