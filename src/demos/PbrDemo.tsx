import { OrbitControls } from "@react-three/drei";
import { useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { StageCanvas } from "@/components/demo/StageCanvas";

export default function PbrDemo() {
  const [roughness, setRoughness] = useState(0.35);
  const [metalness, setMetalness] = useState(0.9);

  return (
    <div className="flex flex-col gap-3">
      <ParamSlider label="Roughness" value={roughness} min={0} max={1} step={0.01} onChange={setRoughness} />
      <ParamSlider label="Metalness" value={metalness} min={0} max={1} step={0.01} onChange={setMetalness} />
      <StageCanvas
        fallbackTitle="PBR Material"
        fallbackDetail="The PBR specimen uses MeshStandardMaterial with roughness and metalness, which need WebGL."
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 5, 3]} intensity={1.4} />
        <directionalLight position={[-3, 1, -2]} intensity={0.35} color="#9eb6d4" />
        <mesh>
          <sphereGeometry args={[1.15, 64, 64]} />
          <meshStandardMaterial color="#C87832" roughness={roughness} metalness={metalness} />
        </mesh>
        <OrbitControls enablePan={false} />
      </StageCanvas>
    </div>
  );
}
