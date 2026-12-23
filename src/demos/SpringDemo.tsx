import { Slider, SliderControl, SliderThumb, SliderTrack } from "@ui-sdk/react/slider";
import { MoveHorizontal } from "lucide-react";
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { CurvePlot } from "@/components/demo/CurvePlot";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import { Button } from "@/components/ui/button";
import { springAt, springFeel, type Spring } from "@/lib/spring";

const SECONDS = 2;
const LEFT = 28;
const RIGHT = 72;
const TARGET = { label: "Target", curves: [() => 1] };

export default function SpringDemo() {
  const { stiffness, damping, mass } = useSandbox("spring-physics").values;
  const spring = useMemo<Spring>(() => ({ stiffness, damping, mass }), [stiffness, damping, mass]);
  const curve = useMemo(() => (seconds: number) => springAt(spring, seconds), [spring]);
  const still = useReducedMotion();
  const [target, setTarget] = useState(LEFT);
  const [elapsed, setElapsed] = useState<number>();
  const launched = useRef<number>(undefined);
  const position = useSpring(LEFT, spring);
  const left = useMotionTemplate`${position}%`;
  const coil = useTransform(position, (at) => coilPath(at, target));

  function send(next: number) {
    setTarget(next);
    launched.current = performance.now();
    if (still) position.jump(next);
    else position.set(next);
  }

  // Changing a setting plays the new spring once the slider rests.
  const replay = useEffectEvent(() => {
    if (!still) send(target < 50 ? RIGHT : LEFT);
  });
  useEffect(() => {
    const timer = setTimeout(replay, 350);
    return () => clearTimeout(timer);
  }, [spring]);

  useAnimationFrame(() => {
    if (launched.current === undefined) return;
    const seconds = (performance.now() - launched.current) / 1000;
    const running = seconds < SECONDS && !still;
    if (!running) launched.current = undefined;
    setElapsed(running ? seconds : undefined);
  });

  return (
    <div className="flex flex-col gap-3">
      <div
        data-testid="spring-track"
        className="relative flex h-24 items-center overflow-hidden rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] px-6"
      >
        <Slider
          value={target}
          min={0}
          max={100}
          largeStep={10}
          onValueChange={(next) => send(Math.min(90, Math.max(10, next)))}
          className="w-full"
        >
          <SliderControl className="relative flex h-18 w-full cursor-pointer touch-none items-center">
            <svg
              viewBox="0 0 100 20"
              preserveAspectRatio="none"
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-1/2 h-8 w-full -translate-y-1/2 overflow-visible"
            >
              <motion.path
                d={coil}
                fill="none"
                stroke="var(--fg-control)"
                strokeWidth={1 + stiffness / 130}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <SliderTrack className="h-0 w-full">
              <SliderThumb
                aria-label="Target"
                className="size-15 cursor-grab rounded-xl border-2 border-dashed border-[var(--fg-edge)] transition-colors hover:border-[var(--fg-accent)] has-[:focus-visible]:border-solid has-[:focus-visible]:border-[var(--fg-accent)] data-dragging:cursor-grabbing"
              />
            </SliderTrack>
            <motion.span
              aria-hidden
              data-testid="spring-block"
              className="pointer-events-none absolute top-1/2 flex -translate-1/2 items-center justify-center rounded-md bg-[var(--fg-accent-fill)] text-white"
              style={{ left, width: 26 + mass * 6, height: 26 + mass * 6 }}
            >
              <MoveHorizontal className="size-4" />
            </motion.span>
          </SliderControl>
        </Slider>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button size="sm" onClick={() => send(target < 50 ? RIGHT : LEFT)}>
          Send it across
        </Button>
        <p className="fg-note">Or drag the dashed box. A heavier block is bigger, a stiffer spring is thicker.</p>
      </div>
      <CurvePlot
        title="Distance covered"
        label="Block"
        compare={TARGET}
        curve={curve}
        domain={[0, SECONDS]}
        max={2}
        tall
        ends={["Let go", `${SECONDS} seconds later`]}
        read={(seconds, part) => `After ${seconds.toFixed(2)}s it has covered ${Math.round(part * 100)}%`}
        marker={elapsed}
      />
      <p className="fg-note">{describe(spring)}</p>
    </div>
  );
}

function describe(spring: Spring) {
  const { overshoot, settle } = springFeel(spring);
  const rest = `It comes to rest after ${settle.toFixed(2)}s`;
  if (settle > 1.5) return `${rest}, which is long to wait for. Raise the damping or lower the mass.`;
  if (overshoot === 0) return `${rest} with no bounce. That suits menus and panels, where a wobble gets in the way.`;
  if (overshoot <= 12) return `${rest} and passes the target by ${overshoot}%. A small bounce like this feels quick and alive.`;
  return `${rest} and passes the target by ${overshoot}%. That is playful, so keep it for small things.`;
}

function coilPath(from: number, to: number) {
  const turns = 16;
  const points = Array.from({ length: turns + 1 }, (_, i) => {
    const middle = i === 0 || i === turns;
    return `${from + ((to - from) * i) / turns} ${middle ? 10 : i % 2 ? 2 : 18}`;
  });
  return `M${points.join("L")}`;
}
