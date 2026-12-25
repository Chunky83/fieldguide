import { cn } from "cn";
import { useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import {
  advanceDrop,
  isOver,
  isStale,
  newDrop,
  pressJump,
  restingDrop,
  type Change,
  type Drop,
} from "@/lib/inputBuffer";
import { PICTURE_HEIGHT, drawPicture } from "@/lib/inputBufferPicture";

const SPEED = { "Slow motion": 0.4, "Full speed": 1 };
const INTRO = "The two presses shown are examples. Press Jump as the box nears the platform to make your own.";
const CALM_INTRO = "The two presses shown are examples. Press Drop once, then Jump as the box nears the platform.";
const JUMP_KEYS = ["Space", "KeyW", "ArrowUp"];
const BUTTON_KEYS = [...JUMP_KEYS, "Enter", "NumpadEnter"];

const UNPRESSED = "It landed without a press of yours. Press Drop once to try again.";

type Phase = "rest" | "falling" | "landed";

interface Sim {
  drop: Drop;
  playing: boolean;
  // Stays true once the person has pressed, so the examples don't come back.
  tried: boolean;
  last: number;
}

export default function InputBufferDemo() {
  const { window: windowMs, speed } = useSandbox("input-buffering").values;
  const calm = useReducedMotion() ?? false;
  const [tally, setTally] = useState({ jumps: 0, lost: 0 });
  const [message, setMessage] = useState<string>();
  const [phase, setPhase] = useState<Phase>("rest");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const jumpRef = useRef<HTMLButtonElement>(null);
  const draw = useRef<(() => void) | null>(null);
  const raf = useRef(0);
  const sim = useRef<Sim>({ drop: restingDrop(), playing: false, tried: false, last: 0 });
  const settings = useRef({ windowMs, speed });
  settings.current = { windowMs, speed };

  function apply({ drop, jumps, lost, message: said }: Change) {
    sim.current.drop = drop;
    if (jumps || lost) setTally((old) => ({ jumps: old.jumps + jumps, lost: old.lost + lost }));
    if (said) setMessage(said);
  }

  // Brings the drop up to this moment, so a press lands on the frame it was made in.
  function catchUp() {
    const s = sim.current;
    const now = performance.now();
    if (s.playing) {
      const ms = Math.min(now - s.last, 100) * SPEED[settings.current.speed];
      apply(advanceDrop(s.drop, ms, settings.current.windowMs));
    }
    s.last = now;
  }

  function start() {
    const s = sim.current;
    s.drop = newDrop(!s.tried);
    s.playing = true;
    s.last = performance.now();
    setPhase("falling");
    play();
  }

  function rest() {
    sim.current.drop = restingDrop();
    sim.current.playing = false;
    setPhase("rest");
    setMessage(undefined);
  }

  function jump() {
    catchUp();
    const s = sim.current;
    if (!s.playing) {
      setMessage("Press Drop once, then Jump while the box is falling.");
      return;
    }
    const change = pressJump(s.drop, settings.current.windowMs);
    if (!change.drop.example) s.tried = true;
    apply(change);
  }

  function jumpOnKey(event: KeyboardEvent, keys: string[]) {
    if (!keys.includes(event.code) || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    if (!event.repeat) jump();
  }

  // Asks for frames only while a drop plays, so the picture costs nothing at rest.
  function play() {
    cancelAnimationFrame(raf.current);
    if (draw.current) raf.current = requestAnimationFrame(() => frame.current());
  }

  const frame = useRef<() => void>(() => {});
  frame.current = () => {
    catchUp();
    const s = sim.current;
    if (isOver(s.drop)) {
      if (calm) {
        s.playing = false;
        setPhase("rest");
        if (s.drop.example || s.drop.presses.length === 0) setMessage(UNPRESSED);
      } else {
        start();
      }
    } else {
      setPhase(s.drop.landed ? "landed" : "falling");
      play();
    }
    draw.current?.();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    draw.current = () => {
      const { drop, playing } = sim.current;
      drawPicture(ctx, width, drop, settings.current.windowMs, playing);
    };
    const redraw = () => draw.current?.();
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(PICTURE_HEIGHT * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const theme = new MutationObserver(redraw);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    void document.fonts.ready.then(redraw);

    return () => {
      cancelAnimationFrame(raf.current);
      observer.disconnect();
      theme.disconnect();
      draw.current = null;
    };
  }, []);

  useEffect(() => {
    if (!calm) start();
    else if (sim.current.playing) rest();
    draw.current?.();
  }, [calm]);

  // Before the next frame, so a judged drop is never drawn with a window it was not judged with.
  useLayoutEffect(() => {
    if (isStale(sim.current.drop)) {
      if (calm) rest();
      else start();
    }
    draw.current?.();
  }, [windowMs]);

  return (
    <div className="flex flex-col gap-3" data-testid="input-buffer-demo" data-phase={phase}>
      <canvas
        ref={canvasRef}
        data-testid="input-buffer-stage"
        role="application"
        tabIndex={0}
        aria-label="A box drops onto a platform, with a timeline of the drop. Press Space, W or Up to jump."
        className={cn(
          "h-[306px] w-full cursor-pointer touch-manipulation select-none rounded-xl outline-none",
          "border border-[var(--fg-border)] bg-[var(--fg-surface)]",
          "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        )}
        onPointerDown={(event) => {
          if (event.button === 0) jump();
        }}
        onKeyDown={(event) => jumpOnKey(event, JUMP_KEYS)}
      />
      <div className="flex gap-3">
        <Button
          ref={jumpRef}
          type="button"
          className="h-14 flex-1 touch-manipulation select-none text-base"
          // Fire on press, not release: the time it is held would count as a late press.
          onPointerDown={(event) => {
            if (event.button === 0) jump();
          }}
          onKeyDown={(event) => jumpOnKey(event, BUTTON_KEYS)}
          onKeyUp={(event) => {
            // Some browsers still send a click when Space comes up.
            if (event.code === "Space") event.preventDefault();
          }}
          onClick={(event) => {
            // Assistive tech sends a click with no pointer or key press before it.
            if (event.detail === 0) jump();
          }}
        >
          Jump
        </Button>
        {calm && (
          <Button
            type="button"
            variant="outline"
            className="h-14 px-6 text-base"
            disabled={phase !== "rest"}
            onClick={(event) => {
              setMessage("Dropping. Press Jump as the box nears the platform.");
              start();
              // From the keyboard, the next key press should already jump.
              if (event.detail === 0) jumpRef.current?.focus();
            }}
          >
            Drop once
          </Button>
        )}
      </div>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1" aria-live="polite">
        <p className="min-h-10 min-w-0 flex-1 basis-64 text-sm text-[var(--fg-text)]">
          {message ?? (calm ? CALM_INTRO : INTRO)}
        </p>
        <p className="text-sm font-semibold tabular-nums text-[var(--fg-text)]" data-testid="input-buffer-tally">
          Jumps: {tally.jumps}. Lost presses: {tally.lost}.
        </p>
      </div>
      <p className="fg-note">
        Press Space, W or Up on the picture, or click it. Times run on the game’s clock, so slow motion gives you
        longer. Coyote time is the other side: it forgives a press that is a little late.
      </p>
    </div>
  );
}
