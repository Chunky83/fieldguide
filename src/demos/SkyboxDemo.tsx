import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { BackSide, PerspectiveCamera, Vector3 } from "three";
import { StageCanvas, type OrbitHandle } from "@/components/demo/StageCanvas";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import { createProceduralCubemap, SKIES } from "@/lib/cubeTexture";
import { skyboxFragment, skyboxVertex } from "@/shaders/skybox";
import { cn } from "cn";

// The box folded open, as you would see it from inside, looking at -Z first.
const FACES = [
  { id: "+Y", place: "col-start-2 row-start-1", azimuth: null, polar: Math.PI },
  { id: "-X", place: "col-start-1 row-start-2", azimuth: Math.PI / 2, polar: Math.PI / 2 },
  { id: "-Z", place: "col-start-2 row-start-2", azimuth: 0, polar: Math.PI / 2 },
  { id: "+X", place: "col-start-3 row-start-2", azimuth: -Math.PI / 2, polar: Math.PI / 2 },
  { id: "+Z", place: "col-start-4 row-start-2", azimuth: Math.PI, polar: Math.PI / 2 },
  { id: "-Y", place: "col-start-2 row-start-3", azimuth: null, polar: 0 },
] as const;

type FaceId = (typeof FACES)[number]["id"];

function Sky({ onFace }: { onFace: (face: FaceId) => void }) {
  const { fov, mood } = useSandbox("cubemap-skybox").values;
  const { camera, invalidate } = useThree();
  const cubemap = useMemo(() => createProceduralCubemap(mood), [mood]);
  const direction = useMemo(() => new Vector3(), []);

  useEffect(() => () => cubemap.dispose(), [cubemap]);

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    camera.fov = fov;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, fov, invalidate]);

  useFrame(() => {
    const [x, y, z] = camera.getWorldDirection(direction).toArray();
    const longest = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
    if (longest === Math.abs(x)) onFace(x > 0 ? "+X" : "-X");
    else if (longest === Math.abs(y)) onFace(y > 0 ? "+Y" : "-Y");
    else onFace(z > 0 ? "+Z" : "-Z");
  });

  return (
    <mesh>
      <boxGeometry args={[20, 20, 20]} />
      <shaderMaterial
        vertexShader={skyboxVertex}
        fragmentShader={skyboxFragment}
        uniforms={{ uSkybox: { value: cubemap } }}
        side={BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function SkyboxDemo() {
  const { fov, mood } = useSandbox("cubemap-skybox").values;
  const [face, setFace] = useState<FaceId>("-Z");
  const orbit = useRef<OrbitHandle>(null);
  const sky = SKIES[mood];

  function lookAt({ azimuth, polar }: (typeof FACES)[number]) {
    orbit.current?.setPolarAngle(polar);
    if (azimuth !== null) orbit.current?.setAzimuthalAngle(azimuth);
  }

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas
        label={`A ${mood.toLowerCase()} sky seen from inside a box. You are looking at ${face}.`}
        hint="Drag or use the arrow keys to look around"
        camera={{ position: [0, 0, 0.1], fov: 60 }}
        orbitRef={orbit}
      >
        <Sky onFace={setFace} />
      </StageCanvas>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="grid shrink-0 grid-cols-4 grid-rows-3 gap-0.5" role="group" aria-label="Look at one side">
          {FACES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Look at ${item.id}`}
              aria-pressed={face === item.id}
              onClick={() => lookAt(item)}
              className={cn(
                "size-9 cursor-pointer rounded-[4px] font-mono text-[11px] text-white outline-none text-shadow-[0_1px_2px_rgb(0_0_0/0.7)] hover:brightness-110 focus-visible:ring-3 focus-visible:ring-ring/60 aria-pressed:outline-2 aria-pressed:outline-offset-1 aria-pressed:outline-[var(--fg-accent)] aria-pressed:outline-solid",
                item.place,
              )}
              style={{
                background: `linear-gradient(${item.id === "-Y" ? sky.bottom : sky.top}, ${item.id === "+Y" ? sky.top : sky.bottom})`,
              }}
            >
              {item.id}
            </button>
          ))}
        </div>
        <p className="fg-note flex-1 basis-60">
          The sky is six flat pictures folded into a box around the camera. This is the box laid
          open, with the side you are looking at outlined. Click a side to turn to it. At {fov}° you
          see {fov >= 75 ? "parts of several sides" : fov >= 45 ? "about one side" : "a small part of one side"} at a time.
        </p>
      </div>
    </div>
  );
}
