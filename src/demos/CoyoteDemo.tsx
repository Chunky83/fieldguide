import { useCallback, useEffect, useRef, useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { Button } from "@/components/ui/button";
import {
  COYOTE_STAGE,
  coyoteStatus,
  createCoyoteWorld,
  standingY,
  stepCoyote,
} from "@/lib/coyotePhysics";

type Phase = "idle" | "running" | "down";

const SPEED: Record<string, number> = { "Slow motion": 0.4, "Full speed": 1 };
/** Ignore presses right after a fall, so a late mash does not skip the result. */
const RETRY_DELAY_MS = 400;
const INTRO = "The box runs on its own. Press Jump just after it passes the edge.";
const BUTTON_LABEL: Record<Phase, string> = { idle: "Start", running: "Jump", down: "Try again" };

interface Press {
  x: number;
  label: string;
  ok: boolean;
}

function cssVar(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function createSim() {
  return {
    world: createCoyoteWorld(),
    clock: 0,
    jump: false,
    downAt: 0,
    press: null as Press | null,
    ghost: null as { x: number; y: number; vy: number } | null,
  };
}

export default function CoyoteDemo() {
  const [grace, setGrace] = useState(120);
  const [speed, setSpeed] = useState("Slow motion");
  const [phase, setPhaseState] = useState<Phase>("idle");
  const [status, setStatus] = useState(INTRO);
  const [ok, setOk] = useState<boolean | null>(null);
  const [cleared, setCleared] = useState(0);
  const [saved, setSaved] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const jumpRef = useRef<HTMLButtonElement>(null);
  const sim = useRef(createSim());
  const phaseRef = useRef<Phase>("idle");
  const settings = useRef({ grace, speed });
  settings.current = { grace, speed };

  const setPhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhaseState(next);
  }, []);

  /** The one action: start, jump, or retry, depending on where the run is. */
  const act = useCallback(() => {
    if (phaseRef.current === "running") {
      sim.current.jump = true;
      return;
    }
    if (phaseRef.current === "down" && performance.now() - sim.current.downAt < RETRY_DELAY_MS) {
      return;
    }
    sim.current = createSim();
    setOk(null);
    setStatus(INTRO);
    setPhase("running");
  }, [setPhase]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" && event.code !== "ArrowUp") return;
      // Leave the key alone when it belongs to another focused control.
      const control =
        event.target instanceof Element
          ? event.target.closest("button, a, input, textarea, select, [role='tab'], [role='slider']")
          : null;
      if (control && control !== jumpRef.current) return;
      event.preventDefault();
      if (!event.repeat) act();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [act]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      canvas.width = Math.round(width * dpr);
      canvas.height = COYOTE_STAGE.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const advance = (dt: number) => {
      const s = sim.current;
      const { grace: graceMs } = settings.current;
      s.clock += dt * 1000;
      const jump = s.jump;
      s.jump = false;

      if (s.ghost) {
        s.ghost.x += COYOTE_STAGE.runSpeed * dt;
        s.ghost.vy += COYOTE_STAGE.gravity * dt;
        s.ghost.y += s.ghost.vy * dt;
        if (s.ghost.y > COYOTE_STAGE.height) s.ghost = null;
      }

      const fallSpeed = s.world.vy;
      const { world, event } = stepCoyote(s.world, { run: true, jump }, s.clock, graceMs, dt);
      s.world = world;
      if (!event) return;

      const message = coyoteStatus(event, graceMs);
      if (message) setStatus(message);

      if (event.type === "landed") {
        // The course wrapped by one platform, so move the leftovers back with it.
        if (s.press) s.press.x -= COYOTE_STAGE.landStart;
        if (s.ghost) s.ghost.x -= COYOTE_STAGE.landStart;
        setCleared((value) => value + 1);
      } else if (event.type === "ground-jump") {
        s.press = { x: world.x, label: `${event.earlyMs} ms early`, ok: true };
        setOk(null);
      } else if (event.type === "coyote-jump") {
        s.press = { x: world.x, label: `+${event.lateMs} ms`, ok: true };
        s.ghost = { x: world.x, y: world.y, vy: fallSpeed };
        setOk(true);
        setSaved((value) => value + 1);
      } else if (event.type === "miss") {
        s.press = { x: world.x, label: `+${event.lateMs} ms`, ok: false };
        setOk(false);
      } else {
        s.downAt = performance.now();
        setOk(false);
        setPhase("down");
      }
    };

    const draw = () => {
      const { world, press, ghost, clock } = sim.current;
      const { grace: graceMs } = settings.current;
      const { height, player, platformTop, ledgeEnd, landStart, runSpeed } = COYOTE_STAGE;
      const accent = cssVar("--fg-accent", "#2563eb");
      const good = cssVar("--fg-ok", "#16a34a");
      const bad = cssVar("--fg-bad", "#dc2626");
      const camera = world.x - Math.min(180, width * 0.3);
      const box = (x: number, y: number) => {
        ctx.beginPath();
        ctx.roundRect(x - player / 2, y, player, player, 8);
      };

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(-camera, 0);
      ctx.font = "500 12px 'Inter Variable', Inter, sans-serif";
      ctx.textAlign = "left";

      const graceWidth = (graceMs / 1000) * runSpeed;
      for (let i = -1; i * landStart < camera + width; i++) {
        const start = i * landStart;
        const edge = start + ledgeEnd;
        ctx.fillStyle = cssVar("--fg-secondary", "#6b7280");
        ctx.beginPath();
        ctx.roundRect(start, platformTop, ledgeEnd, height, [8, 8, 0, 0]);
        ctx.fill();

        if (graceMs > 0) {
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = accent;
          ctx.fillRect(edge, 64, graceWidth, height - 64);
          ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = cssVar("--fg-muted", "#9ca3af");
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(edge, 64);
        ctx.lineTo(edge, platformTop);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = cssVar("--fg-text", "#111827");
        ctx.fillText(graceMs > 0 ? `Grace ${graceMs} ms` : "Edge, no grace", edge, 54);
      }

      if (press) {
        const color = press.ok ? good : bad;
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(press.x, 64);
        ctx.lineTo(press.x, height);
        ctx.stroke();
        ctx.fillText(`Pressed ${press.label}`, press.x, 36);
      }

      if (ghost) {
        ctx.strokeStyle = bad;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        box(ghost.x, ghost.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = accent;
      box(world.x, Math.min(world.y, height + player));
      ctx.fill();

      // Time left to press, shown above the box while the late jump is still open.
      if (world.leftAt !== null && !world.jumped && !world.missed && graceMs > 0) {
        const left = Math.max(0, 1 - (clock - world.leftAt) / graceMs);
        ctx.fillStyle = good;
        ctx.fillRect(world.x - 20, Math.min(world.y, standingY() + 40) - 14, 40 * left, 6);
      }
      ctx.restore();
    };

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05) * SPEED[settings.current.speed];
      last = now;
      if (phaseRef.current === "running") advance(dt);
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [setPhase]);

  return (
    <div className="flex flex-col gap-3" data-testid="coyote-demo" data-phase={phase}>
      <ParamSlider
        label="Grace window"
        value={grace}
        min={0}
        max={250}
        step={10}
        unit="ms"
        onChange={setGrace}
      />
      <ModeSwitch
        value={speed}
        onChange={setSpeed}
        options={Object.keys(SPEED)}
        label="Playback speed"
      />
      <canvas
        ref={canvasRef}
        data-testid="coyote-stage"
        className="h-[280px] w-full cursor-pointer touch-manipulation select-none rounded-xl border border-[var(--fg-border)] bg-[var(--fg-subtle)]"
        aria-label="Coyote time runner. Press Space or tap to jump."
        onPointerDown={(event) => {
          if (event.button === 0) act();
        }}
      />
      <Button
        ref={jumpRef}
        type="button"
        data-testid="coyote-jump"
        className="h-14 w-full touch-manipulation select-none text-base"
        // Fire on press, not release: the delay of a click would count as a late jump.
        onPointerDown={(event) => {
          if (event.button === 0) act();
        }}
        onClick={(event) => {
          // Enter and assistive tech send a click with no pointer press before it.
          if (event.detail === 0) act();
        }}
      >
        {BUTTON_LABEL[phase]}
      </Button>
      <p
        className="min-h-10 text-sm"
        data-testid="coyote-status"
        aria-live="polite"
        style={{
          color: ok === false ? "var(--fg-bad)" : ok ? "var(--fg-ok)" : "var(--fg-secondary)",
        }}
      >
        {status}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fg-secondary)]">
        <span data-testid="coyote-score">
          Gaps cleared: {cleared}. Saved by coyote time: {saved}.
        </span>
        <span>Space, or tap the stage. Times are game time.</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-testid="coyote-reset"
          onClick={() => {
            sim.current = createSim();
            setPhase("idle");
            setOk(null);
            setStatus(INTRO);
            setCleared(0);
            setSaved(0);
          }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}
