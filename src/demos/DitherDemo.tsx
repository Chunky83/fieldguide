import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { ditherFragment, ditherVertex } from "@/shaders/dither";

function DitherQuad({
  levels,
  mode,
  pointer,
}: {
  levels: number;
  mode: number;
  pointer: { x: number; y: number };
}) {
  const { size, gl } = useThree();
  const uniforms = useMemo(
    () => ({
      uLevels: { value: levels },
      uMode: { value: mode },
      uResolution: { value: [size.width, size.height] },
      uPointer: { value: [pointer.x, pointer.y] },
      uPixel: { value: gl.getPixelRatio() },
    }),
    [levels, mode, size.width, size.height, pointer.x, pointer.y, gl],
  );
  uniforms.uLevels.value = levels;
  uniforms.uMode.value = mode;
  uniforms.uResolution.value = [size.width * gl.getPixelRatio(), size.height * gl.getPixelRatio()];
  uniforms.uPointer.value = [pointer.x, pointer.y];
  uniforms.uPixel.value = 3;

  useFrame(() => {
    uniforms.uResolution.value = [size.width * gl.getPixelRatio(), size.height * gl.getPixelRatio()];
  });

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial vertexShader={ditherVertex} fragmentShader={ditherFragment} uniforms={uniforms} />
    </mesh>
  );
}

export default function DitherDemo() {
  const [mode, setMode] = useState("Bayer 4x4");
  const [levels, setLevels] = useState(4);
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.5 });
  const modeValue = mode === "Noise" ? 2 : mode === "Bayer 4x4" ? 1 : 0;

  return (
    <div className="flex flex-col gap-3" data-testid="dither-demo">
      <ModeSwitch
        label="Dither mode"
        options={["No dither", "Bayer 4x4", "Noise"]}
        value={mode}
        onChange={setMode}
      />
      <ParamSlider label="Levels" value={levels} min={2} max={8} step={1} onChange={setLevels} />
      <div
        data-testid="dither-stage"
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setPointer({
            x: (event.clientX - rect.left) / rect.width,
            y: 1 - (event.clientY - rect.top) / rect.height,
          });
        }}
      >
        <StageCanvas
          fallbackTitle="Dithering"
          fallbackDetail="Ordered Bayer dithering runs as a GLSL fragment shader and needs WebGL."
          camera={{ position: [0, 0, 1], fov: 50 }}
        >
          <DitherQuad levels={levels} mode={modeValue} pointer={pointer} />
        </StageCanvas>
      </div>
      <p className="text-sm text-[var(--fg-secondary)]">
        Ordered Bayer dithering with {levels} levels per channel. Move the pointer across the gradient to inspect a cell. {mode === "No dither" ? "Without dither the bands stay hard." : `${mode} trades those bands for a crisp pattern.`}
      </p>
    </div>
  );
}
