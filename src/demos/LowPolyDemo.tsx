import { OrbitControls } from "@react-three/drei";
import { useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { StageCanvas } from "@/components/demo/StageCanvas";

export default function LowPolyDemo() {
  const [detail, setDetail] = useState(1);
  return (
    <div className="flex flex-col gap-3">
      <ParamSlider label="Detail" value={detail} min={0} max={3} step={1} onChange={setDetail} />
      <StageCanvas
        fallbackTitle="Low Poly"
        fallbackDetail="The low poly specimen renders a flat-shaded icosahedron and needs WebGL."
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 4, 2]} intensity={1.2} />
        <mesh>
          <icosahedronGeometry args={[1.3, detail]} />
          <meshStandardMaterial color="#3b82f6" flatShading roughness={0.85} />
        </mesh>
        <OrbitControls enablePan={false} />
      </StageCanvas>
    </div>
  );
}
