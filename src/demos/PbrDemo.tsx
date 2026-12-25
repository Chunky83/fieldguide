import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ShapeGeometry } from "@/components/demo/ShapeGeometry";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { describeMaterial } from "@/lib/material";

// Metal looks black without something to reflect, so this builds a small photo studio around it.
function StudioLight() {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const studio = generator.fromScene(room, 0.03);
    scene.environment = studio.texture;
    invalidate();
    return () => {
      scene.environment = null;
      studio.dispose();
      room.dispose();
      generator.dispose();
    };
  }, [gl, scene, invalidate]);
  return null;
}

function roughnessLesson(roughness: number) {
  if (roughness < 0.15) return "The surface is so smooth that you can see the room in it";
  if (roughness < 0.5) return "The surface is smooth enough for a soft, bright highlight";
  if (roughness < 0.8) return "Tiny bumps spread the light, so reflections turn into a wide sheen";
  return "The surface is so rough that light scatters everywhere and the shine is gone";
}

export default function PbrDemo() {
  const { values } = useSandbox("pbr-material");
  const { base, roughness, metalness, shape } = values;

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas label={`A ${shape.toLowerCase()} made of ${describeMaterial(roughness, metalness)}.`}>
        <StudioLight />
        <directionalLight position={[4, 5, 3]} intensity={0.8} />
        <mesh>
          <ShapeGeometry shape={shape} />
          <meshStandardMaterial color={base} roughness={roughness} metalness={metalness} />
        </mesh>
      </StageCanvas>
      <p className="fg-note">
        This reads as{" "}
        <strong className="font-medium text-[var(--fg-text)]">
          {describeMaterial(roughness, metalness)}
        </strong>
        . {roughnessLesson(roughness)}.{" "}
        {metalness >= 0.6
          ? "As a metal, it tints everything it reflects with its own color."
          : "As a non-metal, it keeps its own color, and its shine has the color of the light."}
      </p>
    </div>
  );
}
