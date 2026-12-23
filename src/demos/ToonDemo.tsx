import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { toonFragment, toonVertex } from "@/shaders/toon";

function ToonMesh({
  numLayers,
  rimThreshold,
  lightAngle,
}: {
  numLayers: number;
  rimThreshold: number;
  lightAngle: number;
}) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const { camera } = useThree();
  const uniforms = useMemo(
    () => ({
      uViewPosition: { value: new THREE.Vector3() },
      uNumLayers: { value: numLayers },
      uRimThreshold: { value: rimThreshold },
      uLightPosition: { value: new THREE.Vector3(4, 3, 4) },
      uBaseColor: { value: new THREE.Color("#c84a32") },
      uShininess: { value: 32 },
    }),
    [numLayers, rimThreshold],
  );

  useFrame(() => {
    if (!material.current) return;
    const rad = (lightAngle * Math.PI) / 180;
    material.current.uniforms.uViewPosition.value.copy(camera.position);
    material.current.uniforms.uNumLayers.value = numLayers;
    material.current.uniforms.uRimThreshold.value = rimThreshold;
    material.current.uniforms.uLightPosition.value.set(Math.cos(rad) * 5, 2.4, Math.sin(rad) * 5);
  });

  return (
    <mesh>
      <torusKnotGeometry args={[1.05, 0.34, 180, 24]} />
      <shaderMaterial
        ref={material}
        vertexShader={toonVertex}
        fragmentShader={toonFragment}
        uniforms={uniforms}
      />
    </mesh>
  );
}

export default function ToonDemo() {
  const [numLayers, setNumLayers] = useState(3);
  const [rimThreshold, setRimThreshold] = useState(0.7);
  const [lightAngle, setLightAngle] = useState(40);

  return (
    <div className="flex flex-col gap-3" data-testid="toon-demo">
      <ParamSlider label="numLayers" value={numLayers} min={2} max={6} step={1} onChange={setNumLayers} />
      <ParamSlider label="Rim threshold" value={rimThreshold} min={0.3} max={0.95} step={0.01} onChange={setRimThreshold} />
      <ParamSlider label="Light angle" value={lightAngle} min={0} max={360} step={1} unit="deg" onChange={setLightAngle} />
      <StageCanvas
        fallbackTitle="Toon / Cel Shading"
        fallbackDetail="The ported toon shader needs WebGL to step diffuse light, specular and rim lighting."
      >
        <ToonMesh numLayers={numLayers} rimThreshold={rimThreshold} lightAngle={lightAngle} />
        <OrbitControls enablePan={false} />
      </StageCanvas>
      <p className="text-sm text-[var(--fg-secondary)]">
        Toon / cel shading: diffuse light is quantized into {numLayers} bands, specular is stepped, and the rim appears where 1.0 - dot(V, N) passes {rimThreshold.toFixed(2)}. Orbit the knot and move the light angle.
      </p>
    </div>
  );
}
