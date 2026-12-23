import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { fresnelFragment, fresnelVertex } from "@/shaders/fresnel";

function FresnelMesh({ power }: { power: number }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const { camera } = useThree();
  const uniforms = useMemo(
    () => ({
      uViewPosition: { value: new THREE.Vector3() },
      uPower: { value: power },
      uBaseColor: { value: new THREE.Color("#1d4ed8") },
      uRimColor: { value: new THREE.Color("#bfdbfe") },
    }),
    [power],
  );

  useFrame(() => {
    if (!material.current) return;
    material.current.uniforms.uViewPosition.value.copy(camera.position);
    material.current.uniforms.uPower.value = power;
  });

  return (
    <mesh>
      <sphereGeometry args={[1.2, 64, 64]} />
      <shaderMaterial
        ref={material}
        vertexShader={fresnelVertex}
        fragmentShader={fresnelFragment}
        uniforms={uniforms}
      />
    </mesh>
  );
}

export default function FresnelDemo() {
  const [power, setPower] = useState(3);
  return (
    <div className="flex flex-col gap-3" data-testid="fresnel-demo">
      <ParamSlider label="Fresnel power" value={power} min={0.5} max={8} step={0.1} onChange={setPower} />
      <StageCanvas
        fallbackTitle="Fresnel Shader"
        fallbackDetail="The Fresnel rim needs WebGL so glancing angles can brighten the sphere."
      >
        <FresnelMesh power={power} />
        <OrbitControls enablePan={false} />
      </StageCanvas>
      <p className="text-sm text-[var(--fg-secondary)]">
        Fresnel shader: rim intensity is pow(1.0 - dot(normal, viewDir), {power.toFixed(1)}). Orbit the sphere to see glancing angles brighten, and drag the power slider to tighten the rim.
      </p>
    </div>
  );
}
