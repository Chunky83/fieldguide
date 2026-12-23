import { OrbitControls } from "@react-three/drei";
import { useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { StageCanvas } from "@/components/demo/StageCanvas";

export default function PbrDemo() {
  const [roughness, setRoughness] = useState(0.35);
  const [metalness, setMetalness] = useState(0.9);

  return (
    <div className="flex flex-col gap-3" data-testid="pbr-demo">
      <ParamSlider label="Roughness" value={roughness} min={0} max={1} step={0.01} onChange={setRoughness} />
      <ParamSlider label="Metalness" value={metalness} min={0} max={1} step={0.01} onChange={setMetalness} />
      <StageCanvas
        fallbackTitle="PBR Material"
        fallbackDetail="The PBR specimen uses MeshStandardMaterial with roughness and metalness, which need WebGL."
      >
        <ambientLight intensity={0.25} />
        <directionalLight position={[4, 5, 3]} intensity={1.5} />
        <directionalLight position={[-3, 1, -2]} intensity={0.4} color="#93c5fd" />
        <mesh>
          <sphereGeometry args={[1.15, 64, 64]} />
          <meshStandardMaterial color="#2563eb" roughness={roughness} metalness={metalness} />
        </mesh>
        <OrbitControls enablePan={false} />
      </StageCanvas>
      <p className="text-sm text-[var(--fg-secondary)]">
        PBR material: roughness {roughness.toFixed(2)} spreads the highlight, metalness {metalness.toFixed(2)} tints reflections toward the base color. Orbit the sphere to check the same material under a new view.
      </p>
    </div>
  );
}
