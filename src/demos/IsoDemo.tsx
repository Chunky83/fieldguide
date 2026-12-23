import { OrbitControls } from "@react-three/drei";
import { useState } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

function IsoCity({
  height,
  selected,
  onSelect,
}: {
  height: number;
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const cubes = [];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const id = `${i}-${j}`;
      const h = (((i * 3 + j * 2) % 4) * height) / 2 + 0.5;
      const active = selected === id;
      cubes.push(
        <mesh
          key={id}
          position={[i - 1.5, h / 2, j - 1.5]}
          onClick={(event: ThreeEvent<MouseEvent>) => {
            event.stopPropagation();
            onSelect(id);
          }}
          onPointerOver={(event: ThreeEvent<PointerEvent>) => {
            event.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "";
          }}
        >
          <boxGeometry args={[0.92, h, 0.92]} />
          <meshStandardMaterial color={active ? "#1d4ed8" : "#3b82f6"} flatShading />
        </mesh>,
      );
    }
  }
  return <group>{cubes}</group>;
}

export default function IsoDemo() {
  const [height, setHeight] = useState(1);
  const [view, setView] = useState("Isometric");
  const [selected, setSelected] = useState<string | null>(null);
  const iso = view === "Isometric";

  return (
    <div className="flex flex-col gap-3" data-testid="iso-demo">
      <ModeSwitch
        label="Projection"
        options={["Isometric", "Perspective"]}
        value={view}
        onChange={setView}
      />
      <ParamSlider label="Height scale" value={height} min={0.5} max={2} step={0.1} unit="x" onChange={setHeight} />
      <StageCanvas
        key={view}
        fallbackTitle="Isometric"
        fallbackDetail="The isometric specimen uses an orthographic camera in React Three Fiber and needs WebGL."
        orthographic={iso}
        camera={iso ? { position: [6, 6, 6], zoom: 48 } : { position: [6, 5, 6], fov: 40 }}
        background="#f8fafc"
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 8, 2]} intensity={1.15} />
        <IsoCity height={height} selected={selected} onSelect={setSelected} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <planeGeometry args={[8, 8]} />
          <meshStandardMaterial color="#e5e7eb" />
        </mesh>
        <OrbitControls enablePan={false} enableRotate={!iso} />
      </StageCanvas>
      <p className="text-sm text-[var(--fg-secondary)]">
        {iso
          ? "Isometric projection: orthographic camera, 30 degree axes, no perspective. Size stays constant with distance. Click a cube to select it."
          : "Perspective view: nearer cubes look larger. Switch back to Isometric to lock the angles."}
        {selected ? ` Selected cube ${selected}.` : ""}
      </p>
    </div>
  );
}
