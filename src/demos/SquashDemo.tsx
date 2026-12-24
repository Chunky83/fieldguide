import { ArrowDown, ArrowUp, Pause, Play, Repeat1 } from "lucide-react";
import { useAnimationFrame, useReducedMotion } from "motion/react";
import { useState, type CSSProperties } from "react";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import { bounceSeconds, keyPoses, nearestKeyPose, pose, type Pose } from "@/lib/squash";

const FLOOR = 172;
const TRAVEL = 100;
const RADIUS = 30;
const SMALL = 18;
const SMALL_FLOOR = 60;
const SMALL_LIFT = 20;
const ARROWS = { top: null, falling: ArrowDown, impact: null, leaving: ArrowUp };

type Mode = "loop" | "once" | "paused" | "rest";

export default function SquashDemo() {
  const { amount, volume, tempo } = useSandbox("squash-and-stretch").values;
  const still = useReducedMotion();
  const [{ mode, at }, setClock] = useState<{ mode: Mode; at: number }>({ mode: still ? "rest" : "loop", at: 0 });
  const seconds = bounceSeconds(tempo);
  const current = nearestKeyPose(at, amount);
  const playing = mode === "loop" || mode === "once";
  const ball = pose(at, amount, volume);

  useAnimationFrame((_, delta) => {
    if (!playing) return;
    setClock((clock) => {
      // A frame that was already on its way arrives after the clock has stopped.
      if (clock.mode !== "loop" && clock.mode !== "once") return clock;
      const next = clock.at + delta / (seconds * 1000);
      if (clock.mode === "once" && next >= 1) return { mode: "rest", at: 0 };
      return { mode: clock.mode, at: next % 1 };
    });
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)]">
        <Scene ball={ball} mode={mode} seconds={seconds} />
        <ul
          aria-label="Key poses of one bounce"
          className="grid grid-cols-4 gap-1 border-t border-[var(--fg-border)] p-2"
        >
          {keyPoses(amount).map((key) => {
            const shape = pose(key.at, amount, volume);
            const Arrow = ARROWS[key.id];
            return (
              <li
                key={key.id}
                data-testid={`squash-pose-${key.id}`}
                data-current={current === key.id || undefined}
                className="flex flex-col items-center gap-1 rounded-lg py-1.5 text-center data-current:bg-(--fg-well)"
              >
                <KeyShape shape={shape} />
                <span className="px-0.5 text-xs leading-4 font-medium text-[var(--fg-text)]">
                  {Arrow && <Arrow aria-hidden className="mr-0.5 inline size-3 align-[-1px]" />}
                  {key.name}
                </span>
                <span className="mt-auto text-xs leading-4 text-[var(--fg-secondary)] tabular-nums">
                  <span className="whitespace-nowrap">{shape.wide.toFixed(2)} wide,</span>{" "}
                  <span className="whitespace-nowrap">{shape.tall.toFixed(2)} tall</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {!still && (
          <Button variant="outline" size="sm" onClick={() => setClock({ mode: playing ? "paused" : "loop", at })}>
            {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
            {playing ? "Pause" : "Play"}
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={() => setClock({ mode: "once", at: 0 })}>
          <Repeat1 aria-hidden />
          Play one bounce
        </Button>
      </div>
      <Verdict ok={volume || amount === 0}>{lesson(amount, volume)}</Verdict>
    </div>
  );
}

function Scene({ ball, mode, seconds }: { ball: Pose; mode: Mode; seconds: number }) {
  const rx = RADIUS * ball.wide;
  const ry = RADIUS * ball.tall;
  const shade = { "--shade": 0.34 - 0.2 * ball.height } as CSSProperties;

  return (
    <div data-testid="squash-scene" data-mode={mode} className="relative">
      <svg
        viewBox="0 0 320 188"
        role="img"
        aria-label={describe(mode, seconds)}
        className="mx-auto block w-full max-w-88"
      >
        <rect x="24" y={FLOOR} width="272" height="12" rx="3" fill="var(--fg-well)" />
        <line x1="24" y1={FLOOR} x2="296" y2={FLOOR} stroke="var(--fg-control)" strokeWidth="1.5" />
        <ellipse
          cx="160"
          cy={FLOOR + 4}
          rx={RADIUS * ball.wide * (0.85 + 0.65 * ball.height)}
          ry="4"
          className="fill-black [fill-opacity:var(--shade)] dark:[fill-opacity:calc(var(--shade)*3)]"
          style={shade}
        />
        <ellipse
          data-testid="squash-ball"
          cx="160"
          cy={FLOOR - TRAVEL * ball.height - ry}
          rx={rx}
          ry={ry}
          fill="var(--fg-accent-fill)"
        />
      </svg>
      <p className="fg-note absolute top-2 left-3">
        One bounce
        <br />
        every <span className="font-medium text-[var(--fg-text)]">{seconds} s</span>
      </p>
    </div>
  );
}

// The dashed circle is the ball at rest, to compare each pose with.
function KeyShape({ shape }: { shape: Pose }) {
  return (
    <svg viewBox="-48 0 96 62" aria-hidden className="w-full max-w-28">
      <line x1="-47" y1={SMALL_FLOOR} x2="47" y2={SMALL_FLOOR} stroke="var(--fg-control)" strokeWidth="1.5" />
      {shape.tall !== 1 && (
        <circle cx="0" cy={SMALL_FLOOR - SMALL} r={SMALL} fill="none" stroke="var(--fg-edge)" strokeDasharray="3 3" />
      )}
      <ellipse
        cx="0"
        cy={SMALL_FLOOR - SMALL_LIFT * shape.height - SMALL * shape.tall}
        rx={SMALL * shape.wide}
        ry={SMALL * shape.tall}
        fill="var(--fg-accent-fill)"
      />
    </svg>
  );
}

function describe(mode: Mode, seconds: number) {
  if (mode === "rest") return "A ball at rest at the top of its bounce, above a floor";
  if (mode === "paused") return "A ball paused partway through its bounce, above a floor";
  return `A ball bouncing in place on a floor, one bounce every ${seconds} s`;
}

function lesson(amount: number, volume: boolean) {
  if (amount === 0) {
    return "Rigid: it stays a circle, so its volume cannot change. Right for a bowling ball, stiff for a soft one.";
  }
  if (!volume) {
    const swing = `loses ${amount}% of its size on impact and gains ${amount}% at speed`;
    return `Only the height changes, so the ball ${swing}. This is the common mistake.`;
  }
  return amount > 40
    ? `At ${amount}% it wobbles like a water balloon. Fun for a mascot, too much for most interfaces.`
    : "Fast means long, impact means flat, and the volume never changes: shorter also means wider.";
}
