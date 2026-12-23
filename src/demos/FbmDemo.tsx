import { OrbitControls } from "@react-three/drei";
import { useMemo, useState } from "react";
import * as THREE from "three";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { fbmFragment, fbmVertex } from "@/shaders/fbm";

function Terrain({
  octaves,
  scale,
  heightScale,
  wireframe,
  biome,
}: {
  octaves: number;
  scale: number;
  heightScale: number;
  wireframe: boolean;
  biome: boolean;
}) {
  const uniforms = useMemo(
    () => ({
      uScale: { value: scale },
      uHeightScale: { value: heightScale },
      uOctaves: { value: octaves },
      uBiome: { value: biome ? 1 : 0 },
    }),
    [scale, heightScale, octaves, biome],
  );

  uniforms.uScale.value = scale;
  uniforms.uHeightScale.value = heightScale;
  uniforms.uOctaves.value = octaves;
  uniforms.uBiome.value = biome ? 1 : 0;

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[48, 48, 160, 160]} />
      <shaderMaterial
        vertexShader={fbmVertex}
        fragmentShader={fbmFragment}
        uniforms={uniforms}
        wireframe={wireframe}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function FbmDemo() {
  const [octaves, setOctaves] = useState(6);
  const [scale, setScale] = useState(0.02);
  const [heightScale, setHeightScale] = useState(30);
  const [wireframe, setWireframe] = useState(false);
  const [biome, setBiome] = useState(true);

  return (
    <div className="flex flex-col gap-3" data-testid="fbm-demo">
      <ParamSlider label="Octaves" value={octaves} min={1} max={6} step={1} onChange={setOctaves} />
      <ParamSlider label="Frequency / scale" value={scale} min={0.008} max={0.06} step={0.001} onChange={setScale} />
      <ParamSlider label="Height scale" value={heightScale} min={4} max={48} step={1} onChange={setHeightScale} />
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <Switch checked={wireframe} onCheckedChange={setWireframe} id="fbm-wire" />
          <Label htmlFor="fbm-wire">Wireframe</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch checked={biome} onCheckedChange={setBiome} id="fbm-biome" />
          <Label htmlFor="fbm-biome">Biome color</Label>
        </div>
      </div>
      <StageCanvas
        fallbackTitle="fBm Terrain"
        fallbackDetail="This specimen displaces a mesh with 6-octave value noise. A WebGL canvas is required to run the ported GLSL."
        camera={{ position: [20, 26, 24], fov: 40 }}
      >
        <Terrain
          octaves={octaves}
          scale={scale}
          heightScale={heightScale}
          wireframe={wireframe}
          biome={biome}
        />
        <OrbitControls enablePan={false} target={[0, 10, 0]} maxPolarAngle={Math.PI / 2.15} />
      </StageCanvas>
      <p className="text-sm text-[var(--fg-secondary)]">
        fBm terrain stacks {octaves} octaves of value noise, displaces the mesh, and rebuilds normals from finite differences. Orbit to read the height field. Biome color maps deep water through snow.
      </p>
    </div>
  );
}
