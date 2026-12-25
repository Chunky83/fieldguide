import { useEffect, useMemo } from "react";
import { Color, type ShaderMaterialParameters } from "three";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { mushroom, smoothMushroom, SPAN, voxelize, voxelMesh } from "@/lib/voxel";

const INK = "#1e3a8a";
// See-through in the middle and strong toward the outline, so the smooth shape reads as a shell.
const RIM: ShaderMaterialParameters = {
  uniforms: { ink: { value: new Color(INK) } },
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vEye;
    void main() {
      vec4 at = modelViewMatrix * vec4(position, 1.0);
      vNormal = normalMatrix * normal;
      vEye = -at.xyz;
      gl_Position = projectionMatrix * at;
    }`,
  fragmentShader: `
    uniform vec3 ink;
    varying vec3 vNormal;
    varying vec3 vEye;
    void main() {
      float edge = 1.0 - abs(dot(normalize(vNormal), normalize(vEye)));
      gl_FragColor = vec4(ink, 0.1 + 0.85 * pow(edge, 4.0));
      #include <colorspace_fragment>
    }`,
  transparent: true,
};

export default function VoxelDemo() {
  const { size, gap, ao, ghost } = useSandbox("voxel").values;
  const grid = useMemo(() => voxelize(size, mushroom), [size]);
  const mesh = useMemo(() => voxelMesh(grid, { gap: gap / 100, darken: ao }), [grid, gap, ao]);

  useEffect(
    () => () => {
      mesh.geometry.dispose();
      [mesh.material].flat().forEach((material) => material.dispose());
      mesh.dispose();
    },
    [mesh],
  );

  const count = grid.filled.toLocaleString("en-US");
  const onGrid = `on a grid of ${size} by ${size} by ${size} cells`;

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas
        label={`A mushroom on a patch of grass, built from ${count} cubes ${onGrid}.`}
        background="#f1f5f9"
        camera={{ position: [3.7, 1.5, 4.98], fov: 45 }}
        orbit={{ target: [0, -0.78, 0] }}
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[2.5, 6, 3.5]} intensity={1.9} />
        <directionalLight position={[5, 1, 0]} intensity={0.5} />
        <primitive object={mesh} />
        <gridHelper args={[SPAN, size, "#94a3b8", "#94a3b8"]} position={[0, -SPAN / 2 - 0.005, 0]} />
        {ghost && <SmoothShape />}
      </StageCanvas>
      <p className="fg-note">
        <strong>
          {count} cubes {onGrid}.
        </strong>{" "}
        {size === 8
          ? "A cell gets a cube when its center is inside the shape. With so few cells, only the rough form is left."
          : size >= 28
            ? "The steps are smaller and the shape is clearer, but you can still see each cube. Much finer, and an ordinary 3D model does the job."
            : "A cell gets a cube when its center is inside the shape. A finer grid keeps more of the shape."}
      </p>
    </div>
  );
}

// The cubes' depth is wiped first, so the whole shape lies over them. Its own depth goes in next,
// which leaves one layer to see where the stem stands in front of the grass.
function SmoothShape() {
  const shape = useMemo(() => smoothMushroom(), []);

  useEffect(() => () => shape.dispose(), [shape]);

  return (
    <>
      <mesh geometry={shape} renderOrder={1} onBeforeRender={(renderer) => renderer.clearDepth()}>
        <meshBasicMaterial transparent colorWrite={false} polygonOffset polygonOffsetFactor={1} />
      </mesh>
      <mesh geometry={shape} renderOrder={2}>
        <shaderMaterial args={[RIM]} />
      </mesh>
      <lineSegments renderOrder={3}>
        <edgesGeometry args={[shape, 20]} />
        <lineBasicMaterial color={INK} transparent opacity={0.7} toneMapped={false} />
      </lineSegments>
    </>
  );
}
