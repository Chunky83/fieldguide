import { useEffect, useRef, useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { Button } from "@/components/ui/button";

function cssVar(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export default function CoyoteDemo() {
  const [grace, setGrace] = useState(120);
  const [status, setStatus] = useState("Hold Run, leave the ledge, then Jump.");
  const [ok, setOk] = useState<boolean | null>(null);
  const [lateMs, setLateMs] = useState<number | null>(null);
  const [runId, setRunId] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keys = useRef({ right: false, jump: false });
  const graceRef = useRef(grace);
  graceRef.current = grace;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = 640 * dpr;
    canvas.height = 240 * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const state = {
      x: 48,
      y: 168,
      vx: 0,
      vy: 0,
      grounded: true,
      leftAt: 0,
      alive: true,
    };

    let raf = 0;
    const groundY = 182;
    const ledgeEnd = 320;

    const onKey = (event: KeyboardEvent, down: boolean) => {
      if (event.code === "ArrowRight" || event.code === "KeyD") keys.current.right = down;
      if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();
        if (down) keys.current.jump = true;
      }
    };
    const down = (event: KeyboardEvent) => onKey(event, true);
    const up = (event: KeyboardEvent) => onKey(event, false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    const tick = (now: number) => {
      if (state.alive) {
        state.vx = keys.current.right ? 3.2 : 0;
        state.x += state.vx;
        const overLedge = state.x > ledgeEnd;
        if (!overLedge && state.y >= groundY - 0.5) {
          state.grounded = true;
          state.y = groundY;
          state.vy = 0;
          state.leftAt = 0;
        } else {
          if (state.grounded) state.leftAt = now;
          state.grounded = false;
          state.vy += 0.28;
          state.y += state.vy;
        }

        if (keys.current.jump) {
          keys.current.jump = false;
          const sinceLeft = state.leftAt ? now - state.leftAt : 0;
          const canJump =
            state.grounded ||
            (state.leftAt > 0 && sinceLeft <= graceRef.current && state.vy >= 0);
          if (canJump) {
            state.vy = -5.4;
            state.grounded = false;
            const late = sinceLeft > 0;
            setOk(true);
            setLateMs(late ? Math.round(sinceLeft) : 0);
            setStatus(
              late
                ? `Coyote jump registered ${Math.round(sinceLeft)} ms after leaving the ledge.`
                : "Jump from solid ground.",
            );
          } else {
            setOk(false);
            setLateMs(sinceLeft > 0 ? Math.round(sinceLeft) : null);
            setStatus(`Jump missed. The grace window is ${graceRef.current} ms.`);
          }
        }

        if (state.y > 250) {
          state.alive = false;
          setOk(false);
          setStatus("Fell past the ledge. Reset the stage and try a later jump.");
        }
      }

      const canvasBg = cssVar("--fg-canvas", "#0b0c0f");
      const platform = cssVar("--fg-secondary", "#a1a1aa");
      const accent = cssVar("--fg-accent", "#6366f1");
      const muted = cssVar("--fg-muted", "#71717a");

      ctx.clearRect(0, 0, 640, 240);
      ctx.fillStyle = canvasBg;
      ctx.fillRect(0, 0, 640, 240);

      ctx.fillStyle = platform;
      roundRect(ctx, 0, groundY + 18, ledgeEnd, 22, 8);
      ctx.fill();
      roundRect(ctx, 460, groundY + 18, 180, 22, 8);
      ctx.fill();

      ctx.strokeStyle = muted;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ledgeEnd, groundY + 18);
      ctx.lineTo(460, groundY + 18);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = accent;
      roundRect(ctx, state.x, state.y, 22, 22, 7);
      ctx.fill();

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [runId]);

  const press = lateMs ?? 0;
  const windowOk = lateMs === null ? true : lateMs <= grace;
  const X = (ms: number) => 20 + (Math.min(ms, 400) / 400) * 280;

  return (
    <div className="flex flex-col gap-3">
      <ParamSlider
        label="Grace window"
        value={grace}
        min={0}
        max={300}
        step={10}
        unit="ms"
        onChange={setGrace}
      />
      <svg viewBox="0 0 320 118" className="h-auto w-full max-w-[560px] rounded-xl bg-[var(--fg-surface)]">
        <text x="20" y="16" fontSize="10" fill="var(--fg-secondary)">
          grace window
        </text>
        <rect x="0" y="54" width="20" height="14" rx="4" fill="var(--fg-muted)" />
        <line x1="20" y1="54" x2="300" y2="54" stroke="var(--fg-border-strong)" strokeDasharray="3 3" />
        <rect
          x="20"
          y="34"
          width={Math.max(0.01, X(grace) - 20)}
          height="20"
          rx="6"
          fill="var(--fg-accent)"
          fillOpacity="0.35"
        />
        {lateMs !== null ? (
          <>
            <line
              x1={X(press)}
              y1="28"
              x2={X(press)}
              y2="84"
              stroke={windowOk ? "var(--fg-ok)" : "var(--fg-bad)"}
              strokeWidth="2"
            />
            <circle
              cx={X(press)}
              cy="28"
              r="4"
              fill={windowOk ? "var(--fg-ok)" : "var(--fg-bad)"}
            />
          </>
        ) : null}
        <text x="20" y="106" fontSize="10" fill="var(--fg-muted)">
          edge left at 0 ms
        </text>
        <text x="300" y="106" fontSize="10" textAnchor="end" fill="var(--fg-muted)">
          400 ms
        </text>
      </svg>
      <canvas
        ref={canvasRef}
        width={640}
        height={240}
        tabIndex={0}
        className="h-auto w-full rounded-xl border border-[var(--fg-border)] bg-[var(--fg-canvas)]"
        aria-label="Coyote time jump demo. Hold D or Arrow Right to run, Space to jump."
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          onPointerDown={() => {
            keys.current.right = true;
          }}
          onPointerUp={() => {
            keys.current.right = false;
          }}
          onPointerLeave={() => {
            keys.current.right = false;
          }}
        >
          Hold Run
        </Button>
        <Button
          type="button"
          onClick={() => {
            keys.current.jump = true;
          }}
        >
          Jump
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            keys.current.right = false;
            keys.current.jump = false;
            setOk(null);
            setLateMs(null);
            setStatus("Hold Run, leave the ledge, then Jump.");
            setRunId((value) => value + 1);
          }}
        >
          Reset stage
        </Button>
      </div>
      <p
        className="text-sm"
        style={{
          color: ok === false ? "var(--fg-bad)" : ok ? "var(--fg-ok)" : "var(--fg-muted)",
        }}
      >
        {status}
      </p>
    </div>
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
