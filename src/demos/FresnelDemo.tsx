import { useCallback } from "react";
import { Color } from "three";
import { CurvePlot } from "@/components/demo/CurvePlot";
import { ShaderCode } from "@/components/demo/ShaderCode";
import { ShapeGeometry } from "@/components/demo/ShapeGeometry";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useViewPosition } from "@/components/demo/useViewPosition";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { fresnel } from "@/shaders/fresnel";

const RADIANS = Math.PI / 180;

function FresnelMaterial({ power, base, rim }: { power: number; base: string; rim: string }) {
  const view = useViewPosition();
  return (
    <shaderMaterial
      {...fresnel}
      uniforms={{
        uViewPosition: { value: view },
        uPower: { value: power },
        uBaseColor: { value: new Color(base) },
        uRimColor: { value: new Color(rim) },
      }}
    />
  );
}

export default function FresnelDemo() {
  const { values } = useSandbox("fresnel-shader");
  const { power, shape } = values;
  const glow = useCallback((angle: number) => (1 - Math.cos(angle * RADIANS)) ** power, [power]);
  const halfway = Math.acos(1 - 0.5 ** (1 / power)) / RADIANS;

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas label={`A ${shape.toLowerCase()} that glows where its surface turns away.`}>
        <mesh>
          <ShapeGeometry shape={shape} />
          <FresnelMaterial {...values} />
        </mesh>
      </StageCanvas>
      <CurvePlot
        title="Glow by viewing angle"
        curve={glow}
        domain={[0, 90]}
        max={1}
        ends={["Facing you", "Turned fully away"]}
        read={(angle, value) => `${Math.round(angle)}° away: ${Math.round(value * 100)}% glow`}
      />
      <p className="fg-note">
        The more a surface turns away from you, the more rim color it gets. Here the glow reaches
        half strength where the surface is turned {Math.round(halfway)}° away from you. Raise the power and that
        moves closer to the edge.
      </p>
      <ShaderCode parts={{ Shape: fresnel }} />
    </div>
  );
}
