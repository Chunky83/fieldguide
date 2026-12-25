import { useEffect, useMemo } from "react";
import { BackSide, CanvasTexture, Color, DoubleSide, NoColorSpace, SRGBColorSpace, Vector3 } from "three";
import { ShaderCode } from "@/components/demo/ShaderCode";
import { ShapeGeometry } from "@/components/demo/ShapeGeometry";
import { Sky } from "@/components/demo/Sky";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useViewPosition } from "@/components/demo/useViewPosition";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { shaderColor } from "@/lib/color";
import { paintSky, SKIES } from "@/lib/cubeTexture";
import { paintTestGrid } from "@/lib/testGrid";
import { fbm } from "@/shaders/fbm";
import { phong } from "@/shaders/phong";
import { skybox } from "@/shaders/skybox";
import { toon } from "@/shaders/toon";
import { unlit } from "@/shaders/unlit";

const SHADERS = { Unlit: unlit, Phong: phong, Toon: toon, fBm: fbm, Cubemap: skybox };

const LESSONS = {
  Unlit: "The models get no light, so all you see is their colors and their outline.",
  Phong: "One warm sun lights the models, with soft shades and a small highlight.",
  Toon: "The same sun lights the models, but snapped to three flat shades.",
};

const SUN = new Vector3(...SKIES.Day.lightFrom).multiplyScalar(320);
const RAINBOW = ["#ff0000", "#ff8000", "#ffff00", "#00ff00", "#0000ff", "#6600cc", "#cc00ff"];
// This land has a lake right under the models.
const LAKE = "85040u";

const plain = (hex: string) => ({
  uBaseColor: { value: shaderColor(hex) },
  uTexture: { value: null },
  uHasTexture: { value: false },
});

function Models() {
  const { models, wire } = useSandbox("shader").values;
  const view = useViewPosition();
  // Toon shading works in light and turns it into screen colors at the end. The others never leave them.
  const inLight = models === "Toon";
  const grid = useMemo(() => {
    const texture = new CanvasTexture(paintTestGrid());
    texture.colorSpace = inLight ? SRGBColorSpace : NoColorSpace;
    texture.anisotropy = 8;
    return texture;
  }, [inLight]);
  useEffect(() => () => grid.dispose(), [grid]);

  const look = (color?: string) => ({
    ...SHADERS[models],
    wireframe: wire,
    uniforms: {
      uBaseColor: { value: color && inLight ? new Color(color) : shaderColor(color ?? "#ffffff") },
      uTexture: { value: color ? null : grid },
      uHasTexture: { value: !color },
      uViewPosition: { value: view },
      uLightPosition: { value: SUN },
      uShininess: { value: 32 },
      uNumLayers: { value: 3 },
      uRimThreshold: { value: 0.7 },
      uLightAmbient: { value: [0.3, 0.285, 0.27] },
      uLightDiffuse: { value: [0.8, 0.76, 0.72] },
      uLightSpecular: { value: [1, 1, 1] },
      uSpecularStrength: { value: 0.8 },
      uConstant: { value: 1 },
      uLinear: { value: 0.0003 },
      uQuadratic: { value: 0.000001 },
    },
  });

  return (
    <>
      <mesh position={[-3, 4.5, -3]} scale={1.6}>
        <ShapeGeometry shape="Monkey" />
        {RAINBOW.map((color, i) => (
          <shaderMaterial key={`${models} ${color}`} attach={`material-${i}`} {...look(color)} />
        ))}
      </mesh>
      <mesh position={[3.2, 1.2, -5]} rotation={[0.3, -0.25, -0.5]} scale={2}>
        <ShapeGeometry shape="Pill" />
        <shaderMaterial key={models} {...look()} />
      </mesh>
    </>
  );
}

function Ground() {
  const { ground, wire } = useSandbox("shader").values;
  return (
    <mesh position-y={-10} rotation-x={-Math.PI / 2} frustumCulled={false}>
      <planeGeometry args={[200, 200, 150, 150]} />
      {ground === "fBm" ? (
        <shaderMaterial
          key="fBm"
          {...fbm}
          defines={{ SEED: LAKE }}
          uniforms={{
            uScale: { value: 0.02 },
            uHeightScale: { value: 30 },
            uOctaves: { value: 6 },
            uBiome: { value: 1 },
          }}
          wireframe={wire}
          side={DoubleSide}
        />
      ) : (
        <shaderMaterial key="Unlit" {...unlit} uniforms={plain("#4c8a45")} wireframe={wire} side={DoubleSide} />
      )}
    </mesh>
  );
}

function PlainSky() {
  return (
    <mesh scale={600}>
      <boxGeometry />
      <shaderMaterial {...unlit} uniforms={plain("#a9c3d6")} side={BackSide} />
    </mesh>
  );
}

export default function ShaderDemo() {
  const { models, ground, sky } = useSandbox("shader").values;

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas
        label={`A monkey head and a pill in a landscape. Models: ${models}. Ground: ${ground}. Sky: ${sky}.`}
        className="md:fg-tall"
        camera={{ position: [0, 6.5, 13.5], fov: 45 }}
        orbit={{ target: [0, 2.6, -4], minPolarAngle: 0.6, maxPolarAngle: 1.4 }}
      >
        {sky === "Cubemap" ? <Sky sides={paintSky("Day")} /> : <PlainSky />}
        <Ground />
        <Models />
      </StageCanvas>
      <p className="fg-note">
        {ground === "fBm"
          ? "The hills are not in the model. The ground is a flat sheet of many small triangles, and its shader lifts their corners."
          : "This is what the ground really is: a flat sheet. The hills and the lake only exist in the other shader."}{" "}
        {LESSONS[models]}
      </p>
      <ShaderCode parts={{ Models: SHADERS[models], Ground: SHADERS[ground], Sky: SHADERS[sky] }} />
    </div>
  );
}
