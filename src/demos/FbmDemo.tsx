import { useCallback, useMemo } from "react";
import { DoubleSide } from "three";
import { CurvePlot } from "@/components/demo/CurvePlot";
import { ShaderCode } from "@/components/demo/ShaderCode";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import { fbmAt, octaveAt } from "@/lib/noise";
import { fbm } from "@/shaders/fbm";

const SIZE = 48;

export default function FbmDemo() {
  const { values } = useSandbox("fbm-terrain");
  const { octaves, scale, height, biome, wire } = values;
  const cut = useCallback(
    (x: number) => fbmAt(x * scale, 0, octaves) * height,
    [scale, octaves, height],
  );
  const layers = useMemo(
    () => ({
      label: "One octave each",
      curves: Array.from(
        { length: octaves },
        (_, i) => (x: number) => octaveAt(x * scale, 0, i) * height,
      ),
    }),
    [scale, octaves, height],
  );

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas
        label={`Hills made from ${octaves === 1 ? "1 layer" : `${octaves} layers`} of noise.`}
        camera={{ position: [25, 34, 31], fov: 40 }}
        orbit={{ target: [0, height * 0.55 - 3.5, 0], maxPolarAngle: Math.PI / 2.15 }}
      >
        <mesh rotation-x={-Math.PI / 2} frustumCulled={false}>
          <planeGeometry args={[SIZE, SIZE, 160, 160]} />
          <shaderMaterial
            {...fbm}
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
          " Added layers bunch up around the middle height, so the shader spreads them out before it picks a color. Without that you would hardly ever see deep water or snow."}
      </p>
      <ShaderCode parts={{ Ground: fbm }} first="Vertex" />
    </div>
  );
}
