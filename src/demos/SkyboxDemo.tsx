import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { ModeSwitch } from "@/components/demo/ModeSwitch";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { createProceduralCubemap, type SkyMood } from "@/lib/cubeTexture";
import { skyboxFragment, skyboxVertex } from "@/shaders/skybox";

function Skybox({ mood }: { mood: SkyMood }) {
  const cubemap = useMemo(() => createProceduralCubemap(mood), [mood]);
  const uniforms = useMemo(() => ({ uSkybox: { value: cubemap } }), [cubemap]);

  useEffect(() => () => cubemap.dispose(), [cubemap]);

  return (
    <mesh>
      <boxGeometry args={[20, 20, 20]} />
      <shaderMaterial
        vertexShader={skyboxVertex}
        fragmentShader={skyboxFragment}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function FovRig({ fov }: { fov: number }) {
  const { camera } = useThree();
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, fov]);
  return null;
}

export default function SkyboxDemo() {
  const [fov, setFov] = useState(60);
  const [mood, setMood] = useState<SkyMood>("dusk");

  return (
    <div className="flex flex-col gap-3" data-testid="skybox-demo">
      <ParamSlider label="FOV" value={fov} min={30} max={90} step={1} unit="deg" onChange={setFov} />
      <ModeSwitch
        label="Environment"
        options={["day", "dusk", "night"]}
        value={mood}
        onChange={(value) => setMood(value as SkyMood)}
      />
      <StageCanvas
        fallbackTitle="Cubemap Skybox"
        fallbackDetail="The skybox specimen samples a generated samplerCube with the view direction. WebGL is required."
        camera={{ position: [0, 0, 0.1], fov: 60 }}
      >
        <Skybox mood={mood} />
        <FovRig fov={fov} />
        <OrbitControls enablePan={false} enableZoom={false} />
      </StageCanvas>
      <p className="text-sm text-[var(--fg-secondary)]">
        Cubemap skybox: six faces live in a samplerCube. Drag to look around; the fragment shader samples the matching face with the view direction. FOV {fov}° changes how much of that cube you see.
      </p>
    </div>
  );
}
