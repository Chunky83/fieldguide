import { useCallback } from "react";
import { Color, Vector3 } from "three";
import { CurvePlot } from "@/components/demo/CurvePlot";
import { ShaderCode } from "@/components/demo/ShaderCode";
import { ShapeGeometry } from "@/components/demo/ShapeGeometry";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useViewPosition } from "@/components/demo/useViewPosition";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import { steppedLight } from "@/lib/toon";
import { toon } from "@/shaders/toon";

const SMOOTH = { label: "Smooth light", curves: [(facing: number) => facing] };

function ToonMaterial() {
  const { values } = useSandbox("toon-cel-shading");
  const view = useViewPosition();
  const angle = (values.angle * Math.PI) / 180;
  return (
    <shaderMaterial
      {...toon}
      uniforms={{
        uViewPosition: { value: view },
        uNumLayers: { value: values.layers },
        uRimThreshold: { value: values.rim },
        uLightPosition: { value: new Vector3(Math.cos(angle) * 5, 2.4, Math.sin(angle) * 5) },
        uBaseColor: { value: new Color(values.base) },
        uTexture: { value: null },
        uHasTexture: { value: false },
        uShininess: { value: 32 },
      }}
    />
  );
}

export default function ToonDemo() {
  const { layers, shape } = useSandbox("toon-cel-shading").values;
  const stepped = useCallback((facing: number) => steppedLight(facing, layers), [layers]);

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas label={`A ${shape.toLowerCase()} lit in ${layers} flat shades, like a cartoon.`}>
        <mesh rotation-y={shape === "Monkey" ? 0.65 : 0} scale={1.1}>
          <ShapeGeometry shape={shape} />
          <ToonMaterial />
        </mesh>
      </StageCanvas>
      <CurvePlot
        title="Light on the surface"
        curve={stepped}
        label="Toon light"
        compare={SMOOTH}
        domain={[0, 1]}
        max={1}
        ends={["Turned away from the light", "Facing the light"]}
        read={(facing, value) =>
          `${Math.round(facing * 100)}% light becomes ${Math.round(value * 100)}%`
        }
      />
      <p className="fg-note">
        Real light fades smoothly. The toon shader snaps it to {layers} flat shades, from shadow to
        full light. The highlight and the rim are extra steps on top.
      </p>
      <ShaderCode parts={{ Shape: toon }} />
    </div>
  );
}
