import { useEffect, useRef, useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { Button } from "@/components/ui/button";
import {
  COYOTE_STAGE,
  coyoteStatus,
  createCoyoteWorld,
  stepCoyote,
  type CoyoteWorld,
} from "@/lib/coyotePhysics";

function cssVar(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export default function CoyoteDemo() {
  const [grace, setGrace] = useState(120);
  const [status, setStatus] = useState("Hold Run, leave the ledge, then Jump.");
  const [ok, setOk] = useState<boolean | null>(null);
  const [lateMs, setLateMs] = useState<number | null>(null);
  const [remainMs, setRemainMs] = useState<number | null>(null);
  const [grounded, setGrounded] = useState(true);
  const [runId, setRunId] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const input = useRef({ run: false, jump: false });
  const graceRef = useRef(grace);
  graceRef.current = grace;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = COYOTE_STAGE.width * dpr;
    canvas.height = COYOTE_STAGE.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let world: CoyoteWorld = createCoyoteWorld();
    let raf = 0;
    let last = performance.now();

    const onKey = (event: KeyboardEvent, down: boolean) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (event.code === "ArrowRight" || event.code === "KeyD") input.current.run = down;
      if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();
        if (down) input.current.jump = true;
      }
    };
    const down = (event: KeyboardEvent) => onKey(event, true);
    const up = (event: KeyboardEvent) => onKey(event, false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const jump = input.current.jump;
      input.current.jump = false;
      const stepped = stepCoyote(world, { run: input.current.run, jump }, now, graceRef.current, dt);
      world = stepped.world;
      const message = coyoteStatus(stepped.event, graceRef.current);
      if (message && stepped.event) {
        setStatus(message);
        if (stepped.event.type === "coyote-jump" || stepped.event.type === "ground-jump") {
          setOk(true);
          setLateMs(stepped.event.type === "coyote-jump" ? stepped.event.lateMs : 0);
        } else {
          setOk(false);
          setLateMs(stepped.event.type === "miss" ? stepped.event.lateMs : null);
        }
      }
      setGrounded(world.grounded);
      if (!world.grounded && world.leftAt != null && world.alive && !world.jumped) {
        const elapsed = now - world.leftAt;
        setRemainMs(Math.max(0, Math.round(graceRef.current - elapsed)));
      } else {
        setRemainMs(null);
      }

      const bg = cssVar("--fg-subtle", "#f9fafb");
      const platform = cssVar("--fg-secondary", "#6b7280");
      const accent = cssVar("--fg-accent", "#2563eb");
      const muted = cssVar("--fg-muted", "#9ca3af");

      ctx.clearRect(0, 0, COYOTE_STAGE.width, COYOTE_STAGE.height);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, COYOTE_STAGE.width, COYOTE_STAGE.height);

      ctx.fillStyle = platform;
      roundRect(ctx, 0, COYOTE_STAGE.platformTop, COYOTE_STAGE.ledgeEnd, 28, 8);
      ctx.fill();
      roundRect(ctx, COYOTE_STAGE.landStart, COYOTE_STAGE.platformTop, 170, 28, 8);
      ctx.fill();

      ctx.strokeStyle = muted;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(COYOTE_STAGE.ledgeEnd, COYOTE_STAGE.platformTop);
      ctx.lineTo(COYOTE_STAGE.landStart, COYOTE_STAGE.platformTop);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = accent;
      roundRect(ctx, world.x, world.y, COYOTE_STAGE.player, COYOTE_STAGE.player, 7);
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
    <div
      className="flex flex-col gap-3"
      data-testid="coyote-demo"
      data-grounded={grounded ? "true" : "false"}
      data-status={status}
    >
      <ParamSlider
        label="coyoteMs"
        value={grace}
        min={0}
        max={250}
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
          fillOpacity="0.28"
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
            <circle cx={X(press)} cy="28" r="4" fill={windowOk ? "var(--fg-ok)" : "var(--fg-bad)"} />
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
        className="h-auto w-full rounded-xl border border-[var(--fg-border)] bg-[var(--fg-subtle)]"
        aria-label="Coyote time jump demo. Hold D or Arrow Right to run, Space to jump."
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          data-testid="coyote-run"
          onPointerDown={(event) => {
            if (event.currentTarget.hasPointerCapture?.(event.pointerId) === false) {
              try {
                event.currentTarget.setPointerCapture(event.pointerId);
              } catch {
                // Synthetic events in tests may not own a pointer.
              }
            }
            input.current.run = true;
          }}
          onPointerUp={() => {
            input.current.run = false;
          }}
          onPointerCancel={() => {
            input.current.run = false;
          }}
        >
          Hold Run
        </Button>
        <Button
          type="button"
          data-testid="coyote-jump"
          onClick={() => {
            input.current.jump = true;
          }}
        >
          Jump
        </Button>
        <Button
          type="button"
          variant="ghost"
          data-testid="coyote-reset"
          onClick={() => {
            input.current.run = false;
            input.current.jump = false;
            setOk(null);
            setLateMs(null);
            setRemainMs(null);
            setGrounded(true);
            setStatus("Hold Run, leave the ledge, then Jump.");
            setRunId((value) => value + 1);
          }}
        >
          Reset stage
        </Button>
      </div>
      <p
        className="text-sm"
        data-testid="coyote-status"
        style={{
          color: ok === false ? "var(--fg-bad)" : ok ? "var(--fg-ok)" : "var(--fg-secondary)",
        }}
      >
        {remainMs != null ? `Grace remaining ${remainMs} ms. ` : ""}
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
