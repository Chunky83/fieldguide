import { OrbitControls } from "@react-three/drei";
import { useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { StageCanvas } from "@/components/demo/StageCanvas";

function IsoCity({ height }: { height: number }) {
  const cubes = [];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const h = (((i * 3 + j * 2) % 4) * height) / 2 + 0.5;
      cubes.push(
        <mesh key={`${i}-${j}`} position={[i - 1.5, h / 2, j - 1.5]}>
          <boxGeometry args={[0.92, h, 0.92]} />
          <meshStandardMaterial color="#3f6b52" flatShading />
        </mesh>,
      );
    }
  }
  return <group>{cubes}</group>;
}

export default function IsoDemo() {
  const [height, setHeight] = useState(1);
  return (
    <div className="flex flex-col gap-3">
      <ParamSlider label="Height scale" value={height} min={0.5} max={2} step={0.1} unit="x" onChange={setHeight} />
      <StageCanvas
        fallbackTitle="Isometric"
        fallbackDetail="The isometric specimen uses an orthographic camera in React Three Fiber and needs WebGL."
        orthographic
        camera={{ position: [6, 6, 6], zoom: 48 }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 8, 2]} intensity={1.1} />
        <IsoCity height={height} />
        <OrbitControls enablePan={false} enableRotate={false} />
      </StageCanvas>
    </div>
  );
}
