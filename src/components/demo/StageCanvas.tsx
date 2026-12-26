import { OrbitControls, type OrbitControlsProps } from "@react-three/drei";
import { Canvas, type CanvasProps } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ComponentRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { setConsoleFunction } from "three";
import { useSandboxState } from "@/components/sandbox/useSandbox";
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

// How far a finger has to go before its direction means something, in pixels. Chrome reads a stroke
// at 15 to decide whether it scrolls, and a reading made any sooner can come out the other way.
const WOBBLE = 16;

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
  const [restores, setRestores] = useState(0);
  const finger = useRef<{ id: number; x: number; y: number; scrolls?: boolean }>(null);

  useEffect(() => {
    const view = controls.current;
    if (resets === 0 || !view) return;
    // A view that was just dragged still coasts. Left alone, it would coast on from home.
    const coasts = view.enableDamping;
    view.enableDamping = false;
    view.update();
    view.enableDamping = coasts;
    view.reset();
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

  function touch(event: PointerEvent) {
    const first = event.pointerType === "touch" && event.isPrimary;
    finger.current = first ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null;
  }

  // A finger that sets off up or down is scrolling past. The browser takes that stroke over a
  // moment later, and what it lets through until then would turn the picture on every pass.
  function stroke(event: PointerEvent) {
    const from = finger.current;
    if (from?.id !== event.pointerId || from.scrolls === false) return;
    const across = Math.abs(event.clientX - from.x);
    const along = Math.abs(event.clientY - from.y);
    const far = Math.hypot(across, along);
    if (from.scrolls === undefined) {
      if (far >= WOBBLE) from.scrolls = along >= across;
    } else if (far >= 2 * WOBBLE) {
      // Still arriving this far out, the stroke was not taken over, whatever it looked like.
      from.scrolls = false;
    }
    if (from.scrolls !== false) event.stopPropagation();
  }

  return (
    <div
      role="application"
      aria-roledescription="3D view"
      aria-label={`${label} ${hint}.`}
      tabIndex={0}
      onKeyDown={orbit ? turn : undefined}
      className={cn(
        // The orbit controls switch touch off on a box around the canvas. A finger moving up or down
        // has to scroll the page all the same, because on a phone the picture fills half the screen.
        "h-80 rounded-[1rem] outline-none focus-visible:ring-3 focus-visible:ring-ring/60 [&_*]:touch-pan-y!",
        orbit && "cursor-grab active:cursor-grabbing",
        className,
      )}
      {...props}
      onPointerDownCapture={touch}
      onPointerMoveCapture={stroke}
    >
      {/* A layer of its own. Chrome repaints only what changed, and where that ends on a round corner
          it leaves a stray pixel. So the ring around the stage may come and go, and the corners stay.
          For the same reason a new canvas gets a new stage. */}
      <div key={restores} className="fg-stage relative h-full will-change-transform" style={{ background }}>
        <Canvas
          dpr={[1, 2]}
          frameloop={animated ? "always" : "demand"}
          orthographic={orthographic}
          shadows={shadows && "percentage"}
          camera={camera}
          gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
          // A phone takes the graphics away from a page it puts in the background. What it gives
          // back is empty, so the picture is built again from the start.
          onCreated={({ gl }) =>
            gl.domElement.addEventListener("webglcontextrestored", () => {
              // The old picture's parts can no longer be freed one by one, so they go as a whole. Its
              // canvas does the same once more as it leaves, and a second time only fills the console.
              gl.forceContextLoss();
              gl.forceContextLoss = () => undefined;
              setRestores((count) => count + 1);
            })
          }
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
    </div>
  );
}

function Orbit({ controls, ...props }: OrbitControlsProps & { controls: RefObject<OrbitHandle | null> }) {
  const still = useReducedMotion();
  // The controls note where to go back to before their target is set, so note it again here.
  useEffect(() => controls.current?.saveState(), [controls]);

  return (
    <OrbitControls ref={controls} enableDamping={!still} enablePan={false} enableZoom={false} {...props} />
  );
}

function WebGLFallback() {
  return (
    <div role="status" className="fg-stage flex min-h-80 flex-col justify-center gap-1.5 p-6">
      <p className="text-lg font-semibold text-white">This demo needs WebGL 2</p>
      <p className="max-w-prose text-sm leading-6 text-zinc-300">
        This browser doesn’t have it, or has it turned off, so the picture can’t be drawn. The
        controls and the prompt still work together.
      </p>
    </div>
  );
}
