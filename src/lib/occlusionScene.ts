import { BoxGeometry, BufferAttribute, PlaneGeometry, SphereGeometry, type BufferGeometry } from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  bakeOcclusion,
  bakeSunlight,
  isBuried,
  LIFT,
  type BakeOptions,
  type Solid,
  type Vec3,
} from "@/lib/occlusion";

// Vertices about this far apart keep the baked shading smooth.
const SPACING = 0.075;
const GROUND = 7;
// Up to this many rays the bake is left rough, so that the picture shows what so few are worth.
export const FEW_RAYS = 8;
// From there on neighbors even out what noise is left. More passes would blur the creases as well.
const PASSES = 4;

const SUN = [0.7, 0.65, 0.35];
export const TO_SUN = SUN.map((part) => part / Math.hypot(...SUN)) as unknown as Vec3;

interface Part {
  id: string;
  color: string;
  solid: Solid;
}

function box(id: string, color: string, [x, z]: [number, number], [width, height, depth]: Vec3): Part {
  return {
    id,
    color,
    solid: { kind: "box", center: [x, height / 2, z], half: [width / 2, height / 2, depth / 2] },
  };
}

// A wall, a box pushed against it, a second box that leaves a narrow gap, and a ball.
export const PARTS: readonly Part[] = [
  { id: "ground", color: "#efebe3", solid: { kind: "plane", height: 0 } },
  box("wall", "#c3cddd", [-0.4, -0.7], [3, 1.9, 0.5]),
  box("box", "#e8a87c", [-1.15, 0], [0.9, 0.9, 0.9]),
  box("post", "#8fbfae", [-0.22, -0.1], [0.62, 1.25, 0.7]),
  { id: "ball", color: "#e6c86e", solid: { kind: "sphere", center: [1.3, 0.62, 0.55], radius: 0.62 } },
];

const SOLIDS = PARTS.map((part) => part.solid);

export const SPOTS: readonly { id: string; name: string; point: Vec3 }[] = [
  { id: "open", name: "Open ground", point: [2.6, 0, 2.4] },
  { id: "wall", name: "Foot of the wall", point: [0.7, 0, -0.42] },
  { id: "gap", name: "In the narrow gap", point: [-0.615, 0, 0.1] },
];

function shapeOf(solid: Solid): BufferGeometry {
  if (solid.kind === "plane") {
    const cells = Math.round(GROUND / SPACING);
    return new PlaneGeometry(GROUND, GROUND, cells, cells).rotateX(-Math.PI / 2).translate(0, solid.height, 0);
  }
  if (solid.kind === "sphere") {
    // A ball is sewn together along one side, and the seam would show once neighbors are averaged.
    const ball = new SphereGeometry(solid.radius, 64, 48).deleteAttribute("uv");
    return mergeVertices(ball).translate(...solid.center);
  }
  const [width, height, depth] = solid.half.map((half) => half * 2);
  const cells = [width, height, depth].map((side) => Math.max(12, Math.round(side / SPACING)));
  return new BoxGeometry(width, height, depth, ...cells).translate(...solid.center);
}

// Averages each vertex with its neighbors. A buried vertex has no value of its own to add, so it takes
// theirs, and its darkness doesn't leak out along the foot of a shape.
function soften(values: Float32Array, buried: readonly boolean[], corners: ArrayLike<number>, passes: number) {
  const known = Uint8Array.from(buried, (is) => (is ? 0 : 1));
  const from = values.slice();
  const sum = new Float32Array(values.length);
  const count = new Uint16Array(values.length);
  for (let pass = 0; pass < passes; pass++) {
    sum.fill(0);
    count.fill(0);
    for (let i = 0; i < corners.length; i++) {
      const one = corners[i];
      const other = corners[i % 3 === 2 ? i - 2 : i + 1];
      sum[one] += from[other] * known[other];
      count[one] += known[other];
      sum[other] += from[one] * known[one];
      count[other] += known[one];
    }
    for (let i = 0; i < from.length; i++) {
      if (count[i] === 0) continue;
      from[i] = known[i] ? (from[i] + sum[i] / count[i]) / 2 : sum[i] / count[i];
      known[i] = 1;
    }
  }
  return from;
}

// The shapes, with their sunlight baked in and room for the occlusion.
export function buildScene() {
  return PARTS.map(({ id, color, solid }) => {
    const geometry = shapeOf(solid);
    const points = geometry.getAttribute("position").array;
    const normals = geometry.getAttribute("normal").array;
    const corners = geometry.getIndex()!.array;
    const buried = Array.from({ length: points.length / 3 }, (_, i) =>
      isBuried(
        SOLIDS,
        points[3 * i] + normals[3 * i] * LIFT,
        points[3 * i + 1] + normals[3 * i + 1] * LIFT,
        points[3 * i + 2] + normals[3 * i + 2] * LIFT,
      ),
    );
    const sunlight = bakeSunlight(points, normals, SOLIDS, { toSun: TO_SUN, spread: 0.08, rays: 16 });
    geometry.setAttribute("sunlight", new BufferAttribute(soften(sunlight, buried, corners, 1), 1));
    geometry.setAttribute("occlusion", new BufferAttribute(new Float32Array(buried.length), 1));
    return { id, color, geometry, buried };
  });
}

export type BuiltScene = ReturnType<typeof buildScene>;

// Fills in the attribute `occlusion` of every shape. The shapes themselves stay as they are.
export function bakeScene(scene: BuiltScene, options: BakeOptions) {
  for (const { geometry, buried } of scene) {
    const open = bakeOcclusion(
      geometry.getAttribute("position").array,
      geometry.getAttribute("normal").array,
      SOLIDS,
      options,
    );
    const smooth = soften(open, buried, geometry.getIndex()!.array, options.rays <= FEW_RAYS ? 1 : PASSES);
    const occlusion = geometry.getAttribute("occlusion") as BufferAttribute;
    occlusion.copyArray(smooth).needsUpdate = true;
  }
}

// For each spot, the share of its rays that meet nothing within the reach.
export function openShares(options: BakeOptions) {
  const open = bakeOcclusion(
    SPOTS.flatMap((spot) => [...spot.point]),
    SPOTS.flatMap(() => [0, 1, 0]),
    SOLIDS,
    options,
  );
  return SPOTS.map(({ id, name }, i) => ({ id, name, share: open[i] }));
}
