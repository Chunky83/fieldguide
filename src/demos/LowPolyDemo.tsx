import { OrbitControls } from "@react-three/drei";
import { useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { StageCanvas } from "@/components/demo/StageCanvas";

export default function LowPolyDemo() {
  const [detail, setDetail] = useState(1);
  const [hot, setHot] = useState(false);
  const faces = 20 * 4 ** detail;

  return (
    <div className="flex flex-col gap-3" data-testid="lowpoly-demo">
      <ParamSlider label="Detail" value={detail} min={0} max={3} step={1} onChange={setDetail} />
      <StageCanvas
        fallbackTitle="Low Poly"
        fallbackDetail="The low poly specimen renders a flat-shaded icosahedron and needs WebGL."
        background="#f8fafc"
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 4, 2]} intensity={1.25} />
        <mesh
          onPointerOver={() => setHot(true)}
          onPointerOut={() => setHot(false)}
          scale={hot ? 1.04 : 1}
        >
          <icosahedronGeometry args={[1.3, detail]} />
          <meshStandardMaterial color={hot ? "#1d4ed8" : "#3b82f6"} flatShading roughness={0.85} />
        </mesh>
        <OrbitControls enablePan={false} />
      </StageCanvas>
      <p className="text-sm text-[var(--fg-secondary)]">
        Low poly: detail {detail} builds an icosahedron from {faces} flat-shaded triangles. Hover the mesh and orbit to read each facet.
      </p>
    </div>
  );
}
