import { useCallback } from "react";
import { Color, Vector3 } from "three";
import { CurvePlot } from "@/components/demo/CurvePlot";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useViewPosition } from "@/components/demo/useViewPosition";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import { shadeCount, steppedLight } from "@/lib/toon";
import { toonFragment, toonVertex } from "@/shaders/toon";

const SMOOTH = { label: "Smooth light", curves: [(facing: number) => facing] };

function ToonMaterial() {
  const { values } = useSandbox("toon-cel-shading");
  const view = useViewPosition();
  const angle = (values.angle * Math.PI) / 180;
  return (
    <shaderMaterial
      vertexShader={toonVertex}
      fragmentShader={toonFragment}
      uniforms={{
        uViewPosition: { value: view },
        uNumLayers: { value: values.layers },
        uRimThreshold: { value: values.rim },
        uLightPosition: { value: new Vector3(Math.cos(angle) * 5, 2.4, Math.sin(angle) * 5) },
        uBaseColor: { value: new Color(values.base) },
        uShininess: { value: 32 },
      }}
    />
  );
}

export default function ToonDemo() {
  const { layers } = useSandbox("toon-cel-shading").values;
  const stepped = useCallback((facing: number) => steppedLight(facing, layers), [layers]);
  const shades = shadeCount(layers);

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas label={`A knot lit in ${shades} flat shades, like a cartoon.`}>
        <mesh>
          <torusKnotGeometry args={[1.05, 0.38, 220, 32]} />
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
        Real light fades smoothly. The toon shader snaps it to {shades} flat shades
        {layers > 2 && `, one fewer than the ${layers} layers you set, because its brightest step is never reached`}
        . The highlight and the rim are extra steps on top.
      </p>
    </div>
  );
}
