import { useEffect, useRef, useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { Button } from "@/components/ui/button";

export default function CoyoteDemo() {
  const [grace, setGrace] = useState(120);
  const [status, setStatus] = useState("Hold Run, leave the ledge, then Jump.");
  const [ok, setOk] = useState<boolean | null>(null);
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
            setStatus(
              late
                ? `Coyote jump registered ${Math.round(sinceLeft)} ms after leaving the ledge.`
                : "Jump from solid ground.",
            );
          } else {
            setOk(false);
            setStatus(`Jump missed. The grace window is ${graceRef.current} ms.`);
          }
        }

        if (state.y > 250) {
          state.alive = false;
          setOk(false);
          setStatus("Fell past the ledge. Reset the stage and try a later jump.");
        }
      }

      ctx.clearRect(0, 0, 640, 240);
      ctx.fillStyle =
        getComputedStyle(document.documentElement).getPropertyValue("--fg-stage") ||
        "#e6e0d2";
      ctx.fillRect(0, 0, 640, 240);
      ctx.fillStyle =
        getComputedStyle(document.documentElement).getPropertyValue("--fg-ink") ||
        "#1b1914";
      ctx.fillRect(0, groundY + 18, ledgeEnd, 24);
      ctx.fillRect(460, groundY + 18, 180, 24);
      ctx.fillStyle =
        getComputedStyle(document.documentElement).getPropertyValue("--fg-mark") ||
        "#1f4a38";
      ctx.fillRect(state.x, state.y, 22, 22);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [runId]);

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
      <canvas
        ref={canvasRef}
        width={640}
        height={240}
        tabIndex={0}
        className="h-auto w-full border border-[var(--fg-rule-strong)] bg-[var(--fg-stage)]"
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
