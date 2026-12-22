import { useMemo, useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { ditherFragment, ditherVertex } from "@/shaders/dither";

function DitherQuad({ levels, mode }: { levels: number; mode: number }) {
  const uniforms = useMemo(
    () => ({
      uLevels: { value: levels },
      uMode: { value: mode },
      uResolution: { value: [320, 180] },
    }),
    [levels, mode],
  );
  uniforms.uLevels.value = levels;
  uniforms.uMode.value = mode;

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
  const modeValue = mode === "Noise" ? 2 : mode === "Bayer 4x4" ? 1 : 0;

  return (
    <div className="flex flex-col gap-3">
      <ModeSwitch
        label="Dither mode"
        options={["No dither", "Bayer 4x4", "Noise"]}
        value={mode}
        onChange={setMode}
      />
      <ParamSlider label="Levels" value={levels} min={2} max={8} step={1} onChange={setLevels} />
      <StageCanvas
        fallbackTitle="Dithering"
        fallbackDetail="Ordered Bayer dithering runs as a GLSL fragment shader and needs WebGL."
        camera={{ position: [0, 0, 1], fov: 50 }}
      >
        <DitherQuad levels={levels} mode={modeValue} />
      </StageCanvas>
    </div>
  );
}
