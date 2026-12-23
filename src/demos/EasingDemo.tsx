import { Check, Pause, Play } from "lucide-react";
import { useAnimationFrame, useReducedMotion } from "motion/react";
import { useState } from "react";
import { useDrag } from "@/components/demo/useDrag";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import { Button } from "@/components/ui/button";
import { describeEasing, easeAt, type Curve } from "@/lib/easing";
import { cn } from "cn";

const UNIT = 128;
const TOP = 1.6;
const BOTTOM = -0.5;
const REST = 500;

const place = (x: number, y: number) => ({ left: x * UNIT, top: (TOP - y) * UNIT });

export default function EasingDemo() {
  const { values, set } = useSandbox("easing-curve");
  const { x1, y1, x2, y2, duration, slow } = values;
  const curve: Curve = [x1, y1, x2, y2];
  const still = useReducedMotion();
  const [playing, setPlaying] = useState(!still);
  const [trip, setTrip] = useState({ back: false, at: 0 });
  const length = duration * (slow ? 5 : 1);
  const time = Math.min(1, trip.at / length);
  const eased = easeAt(curve, time);
  const along = (progress: number) => (trip.back ? 1 - progress : progress);

  useAnimationFrame((_, delta) => {
    if (!playing) return;
    setTrip(({ back, at }) =>
      at + delta < length + REST ? { back, at: at + delta } : { back: !back, at: 0 },
    );
  });

  const start = useDrag({
    from: () => ({ x: x1, y: y1 }),
    move: (from, x, y) => set({ x1: from.x + x / UNIT, y1: from.y - y / UNIT }),
    step: UNIT * 0.05,
  });
  const end = useDrag({
    from: () => ({ x: x2, y: y2 }),
    move: (from, x, y) => set({ x2: from.x + x / UNIT, y2: from.y - y / UNIT }),
    step: UNIT * 0.05,
  });

  const points = Array.from({ length: 65 }, (_, i) => {
    const { left, top } = place(i / 64, easeAt(curve, i / 64));
    return `${left},${top.toFixed(2)}`;
  });
  const from = place(x1, y1);
  const to = place(x2, y2);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <div className="flex w-full justify-center rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] px-6 py-2 sm:w-auto">
          <div className="relative" style={{ width: UNIT, height: (TOP - BOTTOM) * UNIT }}>
            <svg
              width={UNIT}
              height={(TOP - BOTTOM) * UNIT}
              role="img"
              aria-label={`Curve from start to end: cubic-bezier(${curve.join(", ")})`}
              className="absolute inset-0 overflow-visible"
            >
              <rect
                y={(TOP - 1) * UNIT}
                width={UNIT}
                height={UNIT}
                fill="var(--fg-subtle)"
                stroke="var(--fg-border-strong)"
              />
              <g stroke="var(--fg-control)" strokeWidth="1.5">
                <line x1={0} y1={TOP * UNIT} x2={from.left} y2={from.top} />
                <line x1={UNIT} y1={(TOP - 1) * UNIT} x2={to.left} y2={to.top} />
              </g>
              <polyline
                points={points.join(" ")}
                fill="none"
                stroke="var(--fg-accent)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle
                cx={time * UNIT}
                cy={(TOP - eased) * UNIT}
                r="5"
                fill="var(--fg-text)"
                stroke="var(--fg-surface)"
                strokeWidth="2"
              />
            </svg>
            <span className="absolute text-[11px] text-[var(--fg-muted)]" style={{ top: TOP * UNIT + 6, right: 0 }}>
              Time
            </span>
            <span
              className="absolute -left-5 rotate-180 text-[11px] text-[var(--fg-muted)] [writing-mode:vertical-rl]"
              style={{ top: (TOP - 1) * UNIT }}
            >
              Progress
            </span>
            <Handle id={1} name="Start" at={from} drag={start} />
            <Handle id={2} name="End" at={to} drag={end} />
          </div>
        </div>
        <div className="flex min-w-60 flex-1 flex-col gap-3">
          <Lane label="Your curve" at={along(eased)} className="bg-[var(--fg-accent-fill)]" />
          <Lane label="Linear, in the same time" at={along(time)} className="bg-[var(--fg-control)]" />
          <div
            aria-hidden
            className="relative h-28 overflow-hidden rounded-lg border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-3.5"
          >
            <span className="block h-2 w-2/5 rounded-full bg-[var(--fg-well)]" />
            <span className="mt-2.5 block h-2 w-4/5 rounded-full bg-[var(--fg-well)]" />
            <span className="mt-2.5 block h-2 w-3/5 rounded-full bg-[var(--fg-well)]" />
            <span
              className="absolute bottom-3 left-1/2 flex items-center gap-2 rounded-lg bg-[var(--fg-text)] px-3 py-2 text-[0.8125rem] font-medium whitespace-nowrap text-[var(--fg-surface)] shadow-md"
              style={{ translate: `-50% ${(1 - along(eased)) * 150}%` }}
            >
              <Check className="size-3.5" />
              Saved to your list
            </span>
          </div>
          <div>
            <Button variant="outline" size="sm" onClick={() => setPlaying(!playing)}>
              {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
              {playing ? "Pause" : "Play"}
            </Button>
          </div>
        </div>
      </div>
      <p className="fg-note">
        {describeEasing(curve).lesson}{" "}
        {duration < 140
          ? `At ${duration}ms it is almost too quick to see.`
          : duration > 500
            ? `${duration}ms is long for an interface. Most moves take 150 to 300ms.`
            : "Drag the round handles to bend it."}
      </p>
    </div>
  );
}

interface HandleProps {
  id: 1 | 2;
  name: "Start" | "End";
  at: { left: number; top: number };
  drag: ReturnType<typeof useDrag>;
}

function Handle({ id, name, at, drag }: HandleProps) {
  return (
    <button
      type="button"
      data-testid={`easing-handle-${id}`}
      aria-label={`${name} handle. Drag it, or use the arrow keys.`}
      {...drag}
      className="group absolute flex size-8 -translate-1/2 cursor-grab touch-none items-center justify-center rounded-full outline-none active:cursor-grabbing"
      style={at}
    >
      <span className="size-4 rounded-full border-2 border-[var(--fg-accent)] bg-white transition-shadow group-hover:ring-4 group-hover:ring-ring/25 group-focus-visible:ring-4 group-focus-visible:ring-ring/50" />
    </button>
  );
}

function Lane({ label, at, className }: { label: string; at: number; className: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[0.8125rem] text-[var(--fg-text)]">{label}</span>
      <span className="relative block h-7 overflow-hidden rounded-lg bg-[var(--fg-well)]">
        <span
          className={cn("absolute top-1 size-5 -translate-x-1/2 rounded-full", className)}
          style={{ left: `${10 + at * 70}%` }}
        />
      </span>
    </div>
  );
}
