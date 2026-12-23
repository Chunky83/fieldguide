import { useFrame } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { useCallback, useMemo, useRef } from "react";
import { Vector3, type Mesh } from "three";
import { CurvePlot } from "@/components/demo/CurvePlot";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useViewPosition } from "@/components/demo/useViewPosition";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import { hexToRgb } from "@/lib/color";
import { phongFragment, phongVertex } from "@/shaders/phong";

const FARTHEST = 12;
const LAMP_TILT = 0.38;

// This shader does its math on screen colors, so they go in without a conversion.
const raw = (hex: string) => hexToRgb(hex).map((channel) => channel / 255);

function LitBall({ moving }: { moving: boolean }) {
  const { values } = useSandbox("phong-attenuation");
  const { distance, constant, linear, quadratic, shininess } = values;
  const view = useViewPosition();
  const light = useMemo(() => new Vector3(), []);
  const bulb = useRef<Mesh>(null);
  const angle = useRef(0.7);

  useFrame((_, seconds) => {
    if (moving) angle.current += Math.min(seconds, 0.05) * 0.4;
    light.setFromSphericalCoords(distance, Math.PI / 2 - LAMP_TILT, angle.current);
    bulb.current?.position.copy(light);
  });

  return (
    <>
      <mesh>
        <sphereGeometry args={[1.45, 96, 96]} />
        <shaderMaterial
          vertexShader={phongVertex}
          fragmentShader={phongFragment}
          uniforms={{
            uViewPosition: { value: view },
            uLightPosition: { value: light },
            uBaseColor: { value: raw("#3d78c8") },
            uShininess: { value: shininess },
            uConstant: { value: constant },
            uLinear: { value: linear },
            uQuadratic: { value: quadratic },
            uLightAmbient: { value: raw("#333333") },
            uLightDiffuse: { value: raw("#ffffff") },
            uLightSpecular: { value: raw("#ffffff") },
            uSpecularStrength: { value: 0.8 },
          }}
        />
      </mesh>
      <mesh ref={bulb}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color="#fbbf24" />
      </mesh>
    </>
  );
}

export default function PhongDemo() {
  const { values } = useSandbox("phong-attenuation");
  const { distance, constant, linear, quadratic, orbit } = values;
  const calm = useReducedMotion();
  const moving = orbit && !calm;
  const brightness = useCallback(
    (d: number) => 1 / (constant + linear * d + quadratic * d * d),
    [constant, linear, quadratic],
  );

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas label="A ball lit by one small lamp." animated={moving}>
        <LitBall moving={moving} />
      </StageCanvas>
      <CurvePlot
        title="Brightness by distance"
        curve={brightness}
        domain={[0, FARTHEST]}
        max={1}
        ends={["At the lamp", `${FARTHEST} units away`]}
        marker={distance}
        read={(d, value) => `At ${d.toFixed(1)} units: ${Math.round(value * 100)}% of the light`}
      />
      <p className="fg-note">
        The dot is where the lamp is now. {linear === 0 && quadratic === 0
          ? "With no linear or quadratic part, distance makes no difference at all, which never happens in real life."
          : "Move the lamp away and the ball gets darker along this curve."}
        {orbit && calm && " Your system asks for less motion, so the lamp stands still."}
      </p>
    </div>
  );
}
