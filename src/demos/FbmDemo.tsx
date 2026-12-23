import { useCallback, useEffect, useMemo } from "react";
import { DoubleSide, PlaneGeometry } from "three";
import { CurvePlot } from "@/components/demo/CurvePlot";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import { fbmAt, octaveAt } from "@/lib/noise";
import { fbmFragment, fbmVertex } from "@/shaders/fbm";

const SIZE = 48;
// The noise is always zero at the world origin, which leaves a pit there, so the hills stand elsewhere.
const PLACE = { x: 62, z: 47 };

export default function FbmDemo() {
  const { values } = useSandbox("fbm-terrain");
  const { octaves, scale, height, biome, wire } = values;
  const cut = useCallback(
    (x: number) => fbmAt((PLACE.x + x) * scale, PLACE.z * scale, octaves) * height,
    [scale, octaves, height],
  );
  const layers = useMemo(
    () => ({
      label: "One octave each",
      curves: Array.from(
        { length: octaves },
        (_, i) => (x: number) =>
          octaveAt((PLACE.x + x) * scale, PLACE.z * scale, i) * height,
      ),
    }),
    [scale, octaves, height],
  );
  // Laid flat here and not on the mesh, because the shader works out its normals in world space.
  const ground = useMemo(() => new PlaneGeometry(SIZE, SIZE, 160, 160).rotateX(-Math.PI / 2), []);

  useEffect(() => () => ground.dispose(), [ground]);

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas
        label={`Hills made from ${octaves} layers of noise.`}
        camera={{ position: [PLACE.x + 25, 34, PLACE.z + 31], fov: 40 }}
        orbit={{ target: [PLACE.x, 11, PLACE.z], maxPolarAngle: Math.PI / 2.15 }}
      >
        <mesh geometry={ground} position={[PLACE.x, 0, PLACE.z]} frustumCulled={false}>
          <shaderMaterial
            vertexShader={fbmVertex}
            fragmentShader={fbmFragment}
            uniforms={{
              uScale: { value: scale },
              uHeightScale: { value: height },
              uOctaves: { value: octaves },
              uBiome: { value: biome ? 1 : 0 },
            }}
            wireframe={wire}
            side={DoubleSide}
          />
        </mesh>
      </StageCanvas>
      <CurvePlot
        title="A cut through the hills"
        curve={cut}
        label="All added up"
        compare={layers}
        domain={[-SIZE / 2, SIZE / 2]}
        max={SIZE}
        ends={["West edge", "East edge"]}
        read={(_, value) => `Height here: ${value.toFixed(1)}`}
      />
      <p className="fg-note">
        {octaves === 1
          ? "One octave gives smooth, round hills. Add more and the detail builds up."
          : `Each of the ${octaves} octaves is twice as fine and half as tall as the one before it. Added together, they look like real ground.`}
        {biome &&
          " This shader's noise never drops below zero, so even its lowest ground is grass. Water and sand only show up once you stretch the height to the full range, and the prompt asks for that."}
      </p>
    </div>
  );
}
