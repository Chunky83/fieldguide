import { useEffect, useMemo } from "react";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import { triangleCount } from "@/data/sandboxes";
import { lowPolyBall } from "@/lib/lowPoly";

export default function LowPolyDemo() {
  const { detail, rough, base, flat } = useSandbox("low-poly").values;
  const triangles = triangleCount(detail);
  const ball = useMemo(
    () => lowPolyBall({ detail, rough: rough / 100, flat, base }),
    [detail, rough, flat, base],
  );

  useEffect(() => () => ball.dispose(), [ball]);

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas label={`A ball made of ${triangles} triangles.`} background="#f1f5f9">
        <ambientLight intensity={1.2} />
        <directionalLight position={[4, 5, 2]} intensity={2.4} />
        <mesh geometry={ball}>
          <meshStandardMaterial vertexColors roughness={0.9} />
        </mesh>
      </StageCanvas>
      <p className="fg-note">
        {triangles} triangles.{" "}
        {flat
          ? detail === 3
            ? "At this size the facets almost disappear, and the low poly look goes with them."
            : "Each one is a single flat color, so you can count the facets."
          : "Smooth shading blends the light across the edges. The same triangles now look like a soft blob, which is why low poly art turns it off."}
      </p>
    </div>
  );
}
