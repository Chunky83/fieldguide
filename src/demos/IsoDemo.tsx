import { useState, type KeyboardEvent } from "react";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { cn } from "cn";

const SIDE = 4;
const MOST_FLOORS = 4;
const FLOOR = 0.5;
const STEPS: Record<string, [column: number, row: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export default function IsoDemo() {
  const { values, set } = useSandbox("isometric");
  const { view, height, base, floors } = values;
  const [picked, setPicked] = useState<number | null>(null);
  const flat = view === "Isometric";

  function addFloor(index: number) {
    set({ floors: floors.map((extra, i) => (i === index ? (extra + 1) % MOST_FLOORS : extra)) });
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = STEPS[event.key];
    if (step) {
      event.preventDefault();
      const from = picked ?? 0;
      const column = Math.min(SIDE - 1, Math.max(0, (from % SIDE) + step[0]));
      const row = Math.min(SIDE - 1, Math.max(0, Math.floor(from / SIDE) + step[1]));
      setPicked(row * SIDE + column);
    } else if ((event.key === "Enter" || event.key === " ") && picked !== null) {
      event.preventDefault();
      addFloor(picked);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas
        key={view}
        label={`A block city in ${flat ? "isometric" : "perspective"} view.`}
        hint="Click a block to change its floors, or use the arrow keys and Enter"
        orthographic={flat}
        shadows
        camera={flat ? { position: [8, 9.1, 8], zoom: 46 } : { position: [4.6, 4.8, 4.6], fov: 48 }}
        orbit={{ target: [0, 1.1, 0], enableRotate: !flat }}
        background="#f1f5f9"
        onKeyDown={onKeyDown}
        className={cn(picked === null ? "cursor-default" : "cursor-pointer", "active:cursor-pointer")}
      >
        <ambientLight intensity={1.1} />
        <directionalLight
          castShadow
          position={[1.5, 8, 6]}
          intensity={2.2}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
        />
        {floors.map((extra, index) => (
          <group
            key={index}
            position={[(index % SIDE) - 1.5, 0, Math.floor(index / SIDE) - 1.5]}
            onClick={(event) => {
              event.stopPropagation();
              addFloor(index);
            }}
            onPointerOver={(event) => {
              event.stopPropagation();
              setPicked(index);
            }}
            onPointerOut={() => setPicked(null)}
          >
            {Array.from({ length: extra + 1 }, (_, floor) => (
              <mesh key={floor} castShadow receiveShadow position={[0, (floor + 0.5) * FLOOR * height, 0]}>
                <boxGeometry args={[0.9, FLOOR * height - 0.035, 0.9]} />
                <meshStandardMaterial
                  color={base}
                  emissive={base}
                  emissiveIntensity={picked === index ? 0.45 : 0}
                />
              </mesh>
            ))}
          </group>
        ))}
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[40, 40]} />
          <shadowMaterial opacity={0.16} />
        </mesh>
      </StageCanvas>
      <p className="fg-note">
        {flat
          ? "Isometric view has no vanishing point, the spot in the distance where train tracks seem to meet. A block at the back is drawn exactly as big as one at the front, so you can compare any two of them."
          : "In perspective, blocks shrink as they get farther away. It looks natural, but you can no longer compare their sizes. Drag to turn the city."}
      </p>
    </div>
  );
}
