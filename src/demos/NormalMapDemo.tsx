import { useFrame, useThree } from "@react-three/fiber";
import { cn } from "cn";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  DataTexture,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  type DirectionalLight,
} from "three";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useSandbox } from "@/components/sandbox/useSandbox";
import {
  bakeNormalMap,
  brightness,
  lightVector,
  MAP_SIZE,
  normalAt,
  RELIEFS,
  scaleNormal,
  type Relief,
} from "@/lib/normalMap";

const PAINT: Record<Relief, string> = { Bricks: "#c96f52", Dimples: "#d9d6cc", Weave: "#5f83bd" };

// The slice runs through the middle of a row of bricks, dents or bands.
const SLICE_AT = 0.125;
const WIDTH = 600;
const FLOOR = 70;

function makeTexture(data: Uint8Array<ArrayBuffer>, asColor: boolean) {
  const texture = new DataTexture(data, MAP_SIZE, MAP_SIZE);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  if (asColor) texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

// Twice around for once from pole to pole, so a brick has the same shape as on the panel.
function makeBall() {
  const ball = new SphereGeometry(1.15, 96, 64);
  const uv = ball.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 2);
  return ball;
}

// The lamp keeps its place beside the camera, so "from the top right" stays true as the view turns.
function Lamp({ angle }: { angle: number }) {
  const lamp = useRef<DirectionalLight>(null);
  const toward = useMemo(() => new Vector3(...lightVector(angle)), [angle]);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => invalidate(), [toward, invalidate]);
  useFrame(({ camera }) => {
    lamp.current?.position.copy(toward).applyQuaternion(camera.quaternion);
  });

  return <directionalLight ref={lamp} intensity={2.6} />;
}

function Surfaces() {
  const { pattern, strength, repeat, map } = useSandbox("normal-mapping").values;
  const fit = useThree((state) => Math.min(1, state.size.width / state.size.height / 1.75));
  const invalidate = useThree((state) => state.invalidate);
  const data = useMemo(() => bakeNormalMap(RELIEFS[pattern].height, RELIEFS[pattern].depth), [pattern]);
  const texture = useMemo(() => makeTexture(data, map), [data, map]);
  const ball = useMemo(makeBall, []);

  useLayoutEffect(() => {
    texture.repeat.set(repeat, repeat);
    invalidate();
  }, [texture, repeat, invalidate]);
  useEffect(() => () => texture.dispose(), [texture]);
  useEffect(() => () => ball.dispose(), [ball]);

  // The stored picture is shown as it is, with no light on it.
  const material = map ? (
    <meshBasicMaterial key="map" map={texture} toneMapped={false} side={DoubleSide} />
  ) : (
    <meshStandardMaterial
      key="lit"
      color={PAINT[pattern]}
      roughness={0.55}
      normalMap={texture}
      normalScale={[strength, strength]}
      side={DoubleSide}
    />
  );

  return (
    <group scale={fit}>
      <mesh geometry={ball} position-x={-1.4}>
        {material}
      </mesh>
      <mesh position-x={1.4} rotation-y={0.2}>
        <planeGeometry args={[2.2, 2.2]} />
        {material}
      </mesh>
    </group>
  );
}

function LightMark({ angle }: { angle: number }) {
  const turn = (angle * Math.PI) / 180;
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-2 right-2 flex items-center gap-2 rounded-md",
        "bg-white/85 py-1 pr-1.5 pl-2 text-xs text-slate-700",
      )}
    >
      Light from
      <svg viewBox="-12 -12 24 24" className="size-6">
        <circle r="8.5" fill="none" stroke="currentColor" strokeOpacity="0.35" />
        <circle cx={8.5 * Math.cos(turn)} cy={-8.5 * Math.sin(turn)} r="3.2" fill="#b45309" />
      </svg>
    </div>
  );
}

function Slice({ pattern, strength, light }: { pattern: Relief; strength: number; light: number }) {
  const { height, depth } = RELIEFS[pattern];
  const toward = lightVector(light);
  const normal = (u: number) => scaleNormal(normalAt(height, depth, u, SLICE_AT), strength);
  const top = Math.max(...Array.from({ length: 201 }, (_, i) => height(i / 200, SLICE_AT)));
  const pretend = Array.from({ length: 201 }, (_, i) => {
    const y = FLOOR - 1 - (height(i / 200, SLICE_AT) - top + 1) * depth * strength * WIDTH;
    return `${i ? "L" : "M"}${(i * WIDTH) / 200} ${y.toFixed(1)}`;
  }).join("");

  // Room for this relief at full strength, so the chart does not jump while the slider moves.
  const roof = FLOOR - 6 - Math.max(22, depth * 2 * WIDTH);

  return (
    <figure className="m-0 flex flex-col gap-1.5">
      <figcaption className="text-[0.8125rem] font-medium text-[var(--fg-text)]">
        One repeat of the pattern, cut through and seen from the side
      </figcaption>
      <svg
        viewBox={`0 ${roof} ${WIDTH} ${108 - roof}`}
        className="w-full"
        role="img"
        aria-label={
          "The real surface is a straight line. " +
          (strength === 0
            ? "At strength 0 every direction the light uses points straight out."
            : "The directions the light uses lean as if it had the bumps of " +
              `${pattern.toLowerCase()} at strength ${strength}.`)
        }
      >
        <path d={pretend} fill="none" stroke="var(--fg-secondary)" strokeWidth="1.5" strokeDasharray="4 3" />
        {Array.from({ length: 36 }, (_, i) => {
          const u = (i + 0.5) / 36;
          const [x, , z] = normal(u);
          const across = x / Math.hypot(x, z);
          const up = z / Math.hypot(x, z);
          const [fromX, toX, toY] = [u * WIDTH, u * WIDTH + across * 22, FLOOR - up * 22];
          return (
            <g key={u} stroke="var(--fg-accent)" strokeWidth="2.25" strokeLinecap="round">
              <line x1={fromX} y1={FLOOR} x2={toX} y2={toY} />
              <circle cx={toX} cy={toY} r="2.4" fill="var(--fg-accent)" />
            </g>
          );
        })}
        <line x1="0" y1={FLOOR} x2={WIDTH} y2={FLOOR} stroke="var(--fg-text)" strokeWidth="2.5" />
        {Array.from({ length: 150 }, (_, i) => {
          const tone = Math.round(255 * brightness(normal((i + 0.5) / 150), toward) ** (1 / 1.6));
          return (
            <rect
              key={i}
              x={i * 4}
              y="80"
              width="4.4"
              height="26"
              fill={`rgb(${tone} ${tone} ${tone})`}
              shapeRendering="crispEdges"
            />
          );
        })}
        <rect x="0.5" y="80" width={WIDTH - 1} height="26" fill="none" stroke="var(--fg-edge)" />
      </svg>
      <p className="fg-note">
        Solid line: the real surface, flat. Arrows: the direction the light uses at each spot,
        after Strength. Dashes: the bumps it imitates. Strip: how much of the light each spot catches, seen
        face on.
      </p>
    </figure>
  );
}

export default function NormalMapDemo() {
  const { pattern, strength, light, map } = useSandbox("normal-mapping").values;
  const name = pattern.toLowerCase();

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <StageCanvas
          label={
            map
              ? `A sphere and a flat panel painted with the blue and purple normal map of ${name}.`
              : `A smooth sphere and a flat panel that look as if they had a relief of ${name}.`
          }
          camera={{ position: [0, 0, 6], fov: 34 }}
          background="#e8edf3"
        >
          <ambientLight intensity={0.7} />
          <Lamp angle={light} />
          <Surfaces />
        </StageCanvas>
        <LightMark angle={light} />
      </div>
      <p className="fg-note">
        {map ? (
          <>
            This is the map itself: each color is a direction. The even blue-violet points straight out,
            pinker leans right, greener leans up. Strength and light are applied later, so they leave these
            colors alone.
          </>
        ) : strength === 0 ? (
          <>
            At strength 0 the map is ignored, and you see what is really there:{" "}
            <strong className="font-medium text-[var(--fg-text)]">a smooth ball and a flat panel</strong>.
          </>
        ) : (
          <>
            The bumps are only in the lighting. Turn the view and look at the edges:{" "}
            <strong className="font-medium text-[var(--fg-text)]">
              the ball stays perfectly round and the panel stays flat
            </strong>
            .{strength >= 1.6 &&
              " This strong, the light and shade turn harsh and start to look painted on."}
          </>
        )}
      </p>
      <Slice pattern={pattern} strength={strength} light={light} />
    </div>
  );
}
