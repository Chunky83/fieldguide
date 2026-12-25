import { useThree } from "@react-three/fiber";
import { useEffect, useId, useLayoutEffect, useMemo } from "react";
import { Color, MathUtils, PerspectiveCamera, Vector3 } from "three";
import { ShaderCode } from "@/components/demo/ShaderCode";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { bakeScene, buildScene, FEW_RAYS, openShares, TO_SUN } from "@/lib/occlusionScene";
import { ambientOcclusion } from "@/shaders/ambientOcclusion";

const FOV = 34;
// Enough rays to be taken for the truth.
const MANY = 1000;

// A narrow window would cut off the ball, so the camera takes in more the narrower the stage gets.
function FitWidth() {
  const camera = useThree((state) => state.camera);
  const aspect = useThree((state) => state.size.width / state.size.height);
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const half = Math.tan(MathUtils.degToRad(FOV / 2)) * Math.max(1, 1.5 / aspect);
    camera.fov = 2 * MathUtils.radToDeg(Math.atan(half));
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, aspect, invalidate]);
  return null;
}

interface ShapesProps {
  strength: number;
  reach: number;
  rays: number;
  sun: boolean;
  only: boolean;
}

function Shapes({ strength, reach, rays, sun, only }: ShapesProps) {
  const invalidate = useThree((state) => state.invalidate);
  const scene = useMemo(() => buildScene(), []);

  useEffect(() => () => scene.forEach(({ geometry }) => geometry.dispose()), [scene]);

  useLayoutEffect(() => {
    bakeScene(scene, { reach, rays });
    invalidate();
  }, [scene, reach, rays, invalidate]);

  return scene.map(({ id, color, geometry }) => (
    <mesh key={id} geometry={geometry}>
      <shaderMaterial
        {...ambientOcclusion}
        uniforms={{
          uAlbedo: { value: new Color(color) },
          uStrength: { value: strength },
          uSun: { value: sun ? 0.42 : 0 },
          uToSun: { value: new Vector3(...TO_SUN) },
          uAlone: { value: only ? 1 : 0 },
        }}
      />
    </mesh>
  ));
}

export default function AoDemo() {
  const { strength, reach, rays, sun, only } = useSandbox("ambient-occlusion").values;
  const countId = useId();
  const spots = useMemo(() => openShares({ reach, rays }), [reach, rays]);
  const foot = spots.findIndex((spot) => spot.id === "wall");
  const truth = useMemo(() => openShares({ reach, rays: MANY })[foot].share, [reach, foot]);
  const count = (spot: number) => Math.round(spots[spot].share * rays);

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas
        label="A wall, two boxes and a ball on the ground, darker where they meet."
        background="#dde6f0"
        camera={{ position: [1, 3.5, 5.4], fov: FOV }}
        orbit={{ target: [-0.1, 0.62, 0], maxPolarAngle: Math.PI / 2.15 }}
      >
        <FitWidth />
        <Shapes strength={strength / 100} reach={reach} rays={rays} sun={sun} only={only} />
      </StageCanvas>
      <p className="fg-note">
        {strength === 0
          ? only
            ? "Strength is 0, so the occlusion is switched off and everything stays white. Turn it up to see it."
            : sun
              ? "With no occlusion only the sun's shadows hold the shapes down. Creases it doesn't shade stay flat."
              : "With no occlusion the shapes seem to float, because nothing shows where they touch."
          : only
            ? "This is the occlusion alone on a white model. White is fully open, " +
              "and the darker a spot, the more of its sky is blocked."
            : "Creases and contact points see less of the sky, so they get darker. " +
              "That is what sets the shapes on the ground."}
        {rays <= FEW_RAYS &&
          strength > 0 &&
          ` With only ${rays} rays, neighbors guess differently and the shading turns blotchy.`}
        {strength === 100 &&
          reach >= 1.6 &&
          " This is overdone: far surfaces count too, and dirty halos spread around the shapes."}
        {sun &&
          !only &&
          strength > 0 &&
          " The sun adds its light and its own shadows on top, and occlusion leaves both alone."}
      </p>
      <div className="flex flex-col gap-2">
        <p id={countId} className="fg-note">
          Each spot sends out {rays} rays to test how open it is. Those that hit nothing within{" "}
          {reach.toFixed(1)} units get away.
          {rays <= FEW_RAYS &&
            ` With so few, each count is a rough guess: at the foot of the wall it is ${count(foot)} of ${rays}, ` +
              `when about ${Math.round(truth * 100)}% really get away.`}
        </p>
        <dl aria-labelledby={countId} className="fg-note grid grid-cols-3 gap-4">
          {spots.map(({ id, name, share }, i) => (
            <div key={id} className="flex flex-col gap-1">
              <dt>{name}</dt>
              <dd className="flex flex-col gap-1">
                <span className="font-medium text-[var(--fg-text)] tabular-nums">
                  {count(i)} of {rays} rays get away
                </span>
                <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-[var(--fg-track)]">
                  <span className="block h-full bg-[var(--fg-accent)]" style={{ width: `${share * 100}%` }} />
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <ShaderCode parts={{ Scene: ambientOcclusion }} />
    </div>
  );
}
