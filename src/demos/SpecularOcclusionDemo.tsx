import { useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo } from "react";
import { Color, CubeTexture, Quaternion, SRGBColorSpace, Vector3 } from "three";
import { CurvePlot } from "@/components/demo/CurvePlot";
import { ShaderCode } from "@/components/demo/ShaderCode";
import { Sky } from "@/components/demo/Sky";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useViewPosition } from "@/components/demo/useViewPosition";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { paintSky, SKIES, type Side, type SkySides } from "@/lib/cubeTexture";
import { OCCLUSIONS, reflectionKept, type Occlusion } from "@/lib/specularOcclusion";
import { detectWebGL } from "@/lib/webgl";
import { RADIUS, RAYS, ringedBall } from "@/models/ringedBall";
import { occludedMetal } from "@/shaders/specularOcclusion";

// What silver reflects seen straight on. These are linear values, not an sRGB color.
const SILVER = new Vector3(0.95, 0.93, 0.88);
const SUN = new Vector3(...SKIES.Day.lightFrom).normalize();
const SUNLIGHT = new Color(SKIES.Day.light).multiplyScalar(2);
const CAMERA = { position: [2.7, 2, 3.5] as const, fov: 45 };
// The rings are cut around the ball's up axis. This turns that axis to nearly face the camera.
const FACING = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(2.7, 1, 3.5).normalize());
const HALF_OPEN = 0.5;
const DEGREE = Math.PI / 180;

const NAMES: Record<Occlusion, string> = { Ambient: "Ambient occlusion", Specular: "Specular occlusion" };
const COPIES = ["None", ...OCCLUSIONS] as const;
// How tall the ball is on the screen before it is scaled, as a share of the stage.
const EDGE = RADIUS / Math.sqrt(Math.hypot(...CAMERA.position) ** 2 - RADIUS ** 2);
const BALL_HEIGHT = EDGE / Math.tan((CAMERA.fov / 2) * DEGREE);
const MAX_SCALE = 0.92 / BALL_HEIGHT;

// Casts the rays as the page loads, so that they don't hold up the first drawing as well.
if (detectWebGL()) ringedBall();

// The Day sky with a second sky in place of its water. Half the walls of a groove face down, and
// over dark water they would look blocked already, before any occlusion.
function skyAllRound(): SkySides {
  const day = paintSky("Day");
  const sides = (Object.keys(day) as Side[]).map((side) => {
    const source = day[side === "-Y" ? "+Y" : side];
    const canvas = Object.assign(document.createElement("canvas"), { width: source.width, height: source.height });
    const pen = canvas.getContext("2d");
    pen?.drawImage(source, 0, 0);
    if (pen && side !== "+Y") {
      // The bottom face takes the whole top one. A wall is only water below its middle.
      const height = side === "-Y" ? source.height : source.height / 2;
      pen.setTransform(1, 0, 0, -1, 0, source.height);
      pen.drawImage(source, 0, 0, source.width, height, 0, 0, source.width, height);
    }
    return [side, canvas];
  });
  return Object.fromEntries(sides) as SkySides;
}

function Scene() {
  const { occlusion, roughness, strength, multiplier } = useSandbox("specular-occlusion").values;
  const view = useViewPosition();
  const aspect = useThree(({ size }) => size.width / size.height);
  const sides = useMemo(skyAllRound, []);
  // Read as sRGB, so that the light adds up in linear values.
  const sky = useMemo(() => {
    const texture = new CubeTexture(Object.values(sides));
    texture.colorSpace = SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }, [sides]);
  useEffect(() => () => sky.dispose(), [sky]);

  const copies = occlusion === "All three" ? COPIES : [occlusion];
  const scale = Math.min(MAX_SCALE, (0.94 * aspect) / copies.length / BALL_HEIGHT);

  return (
    <>
      <Sky sides={sides} />
      {copies.map((kind, i) => (
        // Moved on the screen, a copy can be in view when the mesh itself is not.
        <mesh key={kind} quaternion={FACING} frustumCulled={false}>
          <primitive object={ringedBall()} attach="geometry" />
          <shaderMaterial
            {...occludedMetal}
            uniforms={{
              uViewPosition: { value: view },
              uAcross: { value: (2 * i + 1) / copies.length - 1 },
              uScale: { value: scale },
              uSky: { value: sky },
              uSunDirection: { value: SUN },
              uSunColor: { value: SUNLIGHT },
              uF0: { value: SILVER },
              uRoughness: { value: roughness },
              uStrength: { value: kind === "None" ? 0 : strength / 100 },
              uSpecular: { value: kind === "Specular" },
              uShowMultiplier: { value: multiplier },
            }}
          />
        </mesh>
      ))}
    </>
  );
}

function lesson(occlusion: Occlusion | "All three", smooth: boolean) {
  if (occlusion === "Ambient") {
    return "Every reflection is multiplied by the ambient occlusion, the same from every angle and at every roughness. So the round floor in the middle turns dull, although it faces you and reflects open sky.";
  }
  if (occlusion === "All three") {
    return smooth
      ? "The same ball three times. None: the grooves glow with sky they cannot see. Ambient: every groove turns dull, even the round floor in the middle, which faces you and still reflects open sky. Specular: that floor and the wide outer slope stay brighter, and the steep walls around the middle go darker."
      : "The same ball three times. None: the grooves glow with sky they cannot see. Ambient and Specular match, because on metal this rough specular occlusion gives back the ambient occlusion itself.";
  }
  return smooth
    ? "The round floor in the middle faces you and reflects open sky, so it stays brighter than a plain multiply would leave it. The steep walls around it go darker."
    : "On metal this rough the formula gives back the ambient occlusion itself, so it matches the plain multiply.";
}

export default function SpecularOcclusionDemo() {
  const { occlusion, roughness, strength, multiplier } = useSandbox("specular-occlusion").values;
  const share = strength / 100;
  const smooth = roughness < 0.45;
  const compares = occlusion === "All three";
  // The two kinds of occlusion agree where NdotV is 1 - ao, at any roughness.
  const crossing = Math.round(Math.acos(share * (1 - HALF_OPEN)) / DEGREE);
  const shown: Occlusion = compares ? "Specular" : occlusion;
  const other: Occlusion = shown === "Specular" ? "Ambient" : "Specular";

  const curveOf = useCallback(
    (kind: Occlusion) => (angle: number) =>
      reflectionKept(kind, Math.cos(angle * DEGREE), HALF_OPEN, roughness, share),
    [roughness, share],
  );
  const kept = useMemo(() => curveOf(shown), [curveOf, shown]);
  const subject = compares
    ? "Three copies of a silver ball cut with rings, from the same angle: with no occlusion, ambient occlusion and specular occlusion."
    : `A silver ball cut with rings, reflecting a painted sky, with ${share === 0 ? "no occlusion" : NAMES[occlusion].toLowerCase()}.`;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <StageCanvas
          camera={CAMERA}
          label={multiplier ? `${subject} Shaded from black to white by how much of each reflection is kept.` : subject}
        >
          <Scene />
        </StageCanvas>
        {compares && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-2 grid grid-cols-3 justify-items-center"
          >
            {COPIES.map((name) => (
              <span key={name} className="rounded-md bg-black/65 px-2 py-1 text-xs text-white">
                {name}
              </span>
            ))}
          </div>
        )}
      </div>
      <p className="fg-note">
        {share === 0
          ? "At 0% strength nothing is blocked, so the grooves glow with sky they cannot see. That is the light leak, and neither kind of occlusion has anything to work with."
          : lesson(occlusion, smooth)}
        {multiplier && " White keeps the whole reflection, black none of it."}
      </p>
      <CurvePlot
        title="Reflection a half-blocked spot keeps"
        curve={kept}
        label={NAMES[shown]}
        compare={{ label: NAMES[other], curves: [curveOf(other)] }}
        domain={[0, 90]}
        max={1}
        ends={["Facing you", "Seen edge-on"]}
        read={(angle, value) => `Turned ${Math.round(angle)}° away: keeps ${Math.round(value * 100)}%`}
      />
      <p className="fg-note">
        {share > 0 &&
          (smooth
            ? `The curves cross where the surface is turned ${crossing}° away from you. Before that, specular occlusion keeps more of the reflection, after it less. `
            : "The rougher the metal, the closer the two curves get, and here they are almost one line. ")}
        The ambient occlusion is baked, which means measured once ahead of time: when this page opened, spots across
        the ball each sent out {RAYS} rays. The more of them hit the ball again, the darker the spot. The sun’s
        highlight comes from a direct light, so occlusion never touches it.
      </p>
      <ShaderCode parts={{ Shape: occludedMetal }} />
    </div>
  );
}
