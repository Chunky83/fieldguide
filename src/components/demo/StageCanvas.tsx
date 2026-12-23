import { OrbitControls, type OrbitControlsProps } from "@react-three/drei";
import { Canvas, type CanvasProps } from "@react-three/fiber";
import {
  useEffect,
  useMemo,
  useRef,
  type ComponentProps,
  type ComponentRef,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { setConsoleFunction } from "three";
import { useSandboxState } from "@/components/sandbox/SandboxProvider";
import { readableOn } from "@/lib/color";
import { detectWebGL } from "@/lib/webgl";
import { cn } from "cn";

// React Three Fiber 9 makes a clock that three.js has retired. Version 10 won't, and then this can go.
setConsoleFunction((type, message, ...rest) => {
  if (!message.startsWith("THREE.Clock: This module")) console[type](message, ...rest);
});

export type OrbitHandle = ComponentRef<typeof OrbitControls>;

interface StageCanvasProps extends Omit<ComponentProps<"div">, "children"> {
  children: ReactNode;
  label: string;
  hint?: string;
  camera?: CanvasProps["camera"];
  orthographic?: boolean;
  shadows?: boolean;
  background?: string;
  orbit?: OrbitControlsProps | false;
  orbitRef?: RefObject<OrbitHandle | null>;
  // Draws every frame, which costs battery. Leave it off when nothing moves on its own.
  animated?: boolean;
}

const TURNS: Record<string, [azimuth: number, polar: number]> = {
  ArrowLeft: [-0.25, 0],
  ArrowRight: [0.25, 0],
  ArrowUp: [0, -0.2],
  ArrowDown: [0, 0.2],
};

export function StageCanvas({
  children,
  label,
  hint = "Drag or use the arrow keys to turn it",
  camera = { position: [3.3, 2.5, 4.3], fov: 45 },
  orthographic,
  shadows,
  background = "#0b1220",
  orbit = {},
  orbitRef,
  animated = false,
  className,
  ...props
}: StageCanvasProps) {
  const { resets } = useSandboxState();
  const webgl = useMemo(() => detectWebGL(), []);
  const ownRef = useRef<OrbitHandle>(null);
  const controls = orbitRef ?? ownRef;

  useEffect(() => {
    if (resets > 0) controls.current?.reset();
  }, [resets, controls]);

  if (!webgl) return <WebGLFallback />;

  function turn(event: KeyboardEvent) {
    const step = TURNS[event.key];
    const view = controls.current;
    if (!step || !view) return;
    event.preventDefault();
    if (step[0]) view.setAzimuthalAngle(view.getAzimuthalAngle() + step[0]);
    if (step[1]) view.setPolarAngle(view.getPolarAngle() + step[1]);
  }

  return (
    <div
      role="application"
      aria-roledescription="3D view"
      aria-label={`${label} ${hint}.`}
      tabIndex={0}
      onKeyDown={orbit ? turn : undefined}
      className={cn(
        "fg-stage relative h-80 outline-none focus-visible:ring-3 focus-visible:ring-ring/60 [&_canvas]:touch-pan-y!",
        orbit && "cursor-grab active:cursor-grabbing",
        className,
      )}
      style={{ background }}
      {...props}
    >
      <Canvas
        dpr={[1, 2]}
        frameloop={animated ? "always" : "demand"}
        orthographic={orthographic}
        shadows={shadows && "percentage"}
        camera={camera}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[background]} />
        {children}
        {orbit && <Orbit controls={controls} {...orbit} />}
      </Canvas>
      <p
        aria-hidden
        className={cn(
          "pointer-events-none absolute bottom-2 left-2 rounded-md px-2 py-1 text-xs",
          readableOn(background) === "#ffffff"
            ? "bg-black/55 text-white"
            : "bg-white/75 text-slate-700",
        )}
      >
        {hint}
      </p>
    </div>
  );
}

function Orbit({ controls, ...props }: OrbitControlsProps & { controls: RefObject<OrbitHandle | null> }) {
  // The controls note where to go back to before their target is set, so note it again here.
  useEffect(() => controls.current?.saveState(), [controls]);

  return <OrbitControls ref={controls} enablePan={false} enableZoom={false} {...props} />;
}

function WebGLFallback() {
  return (
    <div role="status" className="fg-stage flex min-h-80 flex-col justify-center gap-1.5 p-6">
      <p className="text-lg font-semibold text-white">This demo needs WebGL</p>
      <p className="max-w-prose text-sm leading-6 text-zinc-300">
        Your browser has it turned off, so the picture can’t be drawn. The controls and the prompt
        still work together.
      </p>
    </div>
  );
}
