import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { phongFragment, phongVertex } from "@/shaders/phong";

function PhongMesh({
  distance,
  constant,
  linear,
  quadratic,
}: {
  distance: number;
  constant: number;
  linear: number;
  quadratic: number;
}) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const light = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  const uniforms = useMemo(
    () => ({
      uViewPosition: { value: new THREE.Vector3() },
      uLightPosition: { value: new THREE.Vector3(distance, distance * 0.6, distance) },
      uBaseColor: { value: new THREE.Color("#3d78c8") },
      uShininess: { value: 32 },
      uConstant: { value: constant },
      uLinear: { value: linear },
      uQuadratic: { value: quadratic },
      uLightAmbient: { value: new THREE.Color("#333333") },
      uLightDiffuse: { value: new THREE.Color("#ffffff") },
      uLightSpecular: { value: new THREE.Color("#ffffff") },
      uSpecularStrength: { value: 0.8 },
    }),
    [distance, constant, linear, quadratic],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.4;
    const pos = new THREE.Vector3(Math.cos(t) * distance, 1.6, Math.sin(t) * distance);
    if (material.current) {
      material.current.uniforms.uViewPosition.value.copy(camera.position);
      material.current.uniforms.uLightPosition.value.copy(pos);
      material.current.uniforms.uConstant.value = constant;
      material.current.uniforms.uLinear.value = linear;
      material.current.uniforms.uQuadratic.value = quadratic;
    }
    light.current?.position.copy(pos);
  });

  return (
    <>
      <mesh>
        <sphereGeometry args={[1.15, 64, 64]} />
        <shaderMaterial
          ref={material}
          vertexShader={phongVertex}
          fragmentShader={phongFragment}
          uniforms={uniforms}
        />
      </mesh>
      <mesh ref={light}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshBasicMaterial color="#fbbf24" />
      </mesh>
    </>
  );
}

export default function PhongDemo() {
  const [distance, setDistance] = useState(4);
  const [constant, setConstant] = useState(1);
  const [linear, setLinear] = useState(0.09);
  const [quadratic, setQuadratic] = useState(0.032);
  const attenuation = 1 / (constant + linear * distance + quadratic * distance * distance);

  return (
    <div className="flex flex-col gap-3" data-testid="phong-demo">
      <ParamSlider label="Light distance" value={distance} min={1.5} max={12} step={0.1} onChange={setDistance} />
      <ParamSlider label="Constant" value={constant} min={0.1} max={2} step={0.05} onChange={setConstant} />
      <ParamSlider label="Linear" value={linear} min={0} max={0.4} step={0.01} onChange={setLinear} />
      <ParamSlider label="Quadratic" value={quadratic} min={0} max={0.2} step={0.001} onChange={setQuadratic} />
      <p className="font-mono text-xs text-[var(--fg-muted)]">
        attenuation ≈ {attenuation.toFixed(3)} at the current light distance
      </p>
      <StageCanvas
        fallbackTitle="Phong + Attenuation"
        fallbackDetail="The Phong specimen needs WebGL to show ambient, diffuse, specular and inverse-quadratic falloff."
      >
        <PhongMesh distance={distance} constant={constant} linear={linear} quadratic={quadratic} />
        <OrbitControls enablePan={false} />
      </StageCanvas>
      <p className="text-sm text-[var(--fg-secondary)]">
        Phong lighting is ambient + diffuse + specular, then multiplied by attenuation 1 / (constant + linear × d + quadratic × d²). The yellow point light orbits so distance falloff stays visible.
      </p>
    </div>
  );
}
