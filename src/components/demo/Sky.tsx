import { useEffect, useMemo } from "react";
import { BackSide, CubeTexture } from "three";
import type { SkySides } from "@/lib/cubeTexture";
import { skybox } from "@/shaders/skybox";

export function Sky({ sides }: { sides: SkySides }) {
  const cubemap = useMemo(() => {
    const texture = new CubeTexture(Object.values(sides));
    texture.needsUpdate = true;
    return texture;
  }, [sides]);

  useEffect(() => () => cubemap.dispose(), [cubemap]);

  return (
    <mesh frustumCulled={false}>
      <boxGeometry args={[20, 20, 20]} />
      <shaderMaterial
        {...skybox}
        uniforms={{ uSkybox: { value: cubemap } }}
        side={BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}
