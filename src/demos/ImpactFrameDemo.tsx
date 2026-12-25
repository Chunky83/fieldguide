import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useSize } from "@/components/demo/useSize";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button, buttonVariants } from "@/components/ui/button";
import { ImpactLot } from "@/demos/ImpactLot";
import { APART, AWAY, DOWN, FALL, filmStrip, FRAME, judge, lengthOf, poseAt, type Pose } from "@/lib/impactFrame";
import { cn } from "cn";

const SPEED = { "Slow motion": 0.2, "Full speed": 1 };
const OPEN = { price: 420, bids: 7, sold: false };
const STEP = 20;
// The film strip shows the card at this size, only smaller.
const FULL = { width: 588, height: 274 };

export default function ImpactFrameDemo() {
  const { values } = useSandbox("impact-frame");
  const { frames, look, lines } = values;
  const calm = useReducedMotion() ?? false;
  const [lot, setLot] = useState(OPEN);
  const [play, setPlay] = useState<{ what: "stamp" | "price"; pose: Pose } | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const [said, setSaid] = useState({ id: 0, text: "Take a few bids, then sell. The stamp comes down at once." });
  const say = (text: string) => setSaid(({ id }) => ({ id: id + 1, text }));
  const frame = useRef(0);
  const flashed = useRef(-Infinity);
  const settings = useRef(values);
  settings.current = values;

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setPlay(null);
  }, []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function run(what: "stamp" | "price") {
    stop();
    setHeld(null);
    if (calm) return;
    let ms = 0;
    let last = performance.now();
    let flash: number | null = null;
    const tick = (now: number) => {
      const { speed, bids, frames } = settings.current;
      const hits = what === "stamp" || bids;
      // No step is longer than a frame, or a slow computer could skip the impact frame.
      ms += Math.min(Math.max(now - last, 0), FRAME) * SPEED[speed];
      last = now;
      if (flash === null && ms >= FALL) {
        // Every press counts, but a flash too soon after the last one is left out.
        flash = hits && now - flashed.current >= APART ? frames : 0;
        if (flash > 0) flashed.current = now;
      }
      if (ms >= lengthOf(flash ?? 0)) return stop();
      const pose = poseAt(ms, flash ?? 0);
      setPlay({ what, pose: hits ? pose : { ...pose, push: 0 } });
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }

  function takeBid() {
    const price = lot.price + STEP;
    setLot({ ...lot, price, bids: lot.bids + 1 });
    say(`New bid: €${price}.`);
    run("price");
  }

  function sell() {
    setLot({ ...lot, sold: true });
    say(`Sold for €${lot.price} after ${lot.bids} bids.`);
    run("stamp");
  }

  function reopen() {
    stop();
    setHeld(null);
    setLot(OPEN);
    say("Lot 12 is open again.");
  }

  const strip = filmStrip(frames);
  const still = strip.find(({ id }) => id === held);
  const what = still ? "stamp" : (play?.what ?? "stamp");
  const pose = still?.pose ?? play?.pose ?? (lot.sold ? DOWN : AWAY);
  const verdict = judge(values);
  const [first, second] = lot.sold ? ["Open again", "Sell again"] : ["Take a bid", "Sell"];

  return (
    <div
      className="flex flex-col gap-3"
      // A key held down would press again and again, and each press can flash.
      onKeyDown={(event) => {
        if (event.repeat && event.key === "Enter") event.preventDefault();
      }}
    >
      <div data-testid="impact-lot">
        <ImpactLot
          {...lot}
          sold={still ? still.moment !== "before" : lot.sold}
          what={what}
          pose={pose}
          look={look}
          lines={lines}
        >
          <Button variant="outline" size="lg" className="w-28" onClick={lot.sold ? reopen : takeBid}>
            {first}
          </Button>
          <Button size="lg" className="w-24" onClick={sell}>
            {second}
          </Button>
        </ImpactLot>
      </div>
      <p role="status" className="fg-note min-h-4">
        {/* New each time, so that a screen reader says the same words again. */}
        {still ? `Frame ${still.id} of ${strip.length}, held still.` : <span key={said.id}>{said.text}</span>}
      </p>

      <figure className="flex flex-col gap-2 rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-3">
        <figcaption className="fg-note flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <span className="font-semibold text-[var(--fg-text)]">Frame by frame, 24 a second</span>
          <span>{calm ? "You asked for less motion, so nothing flashes." : "Press one to hold it."}</span>
        </figcaption>
        <ToggleGroup
          aria-label="Frames"
          value={held === null ? [] : [String(held)]}
          onValueChange={([next]) => {
            stop();
            setHeld(next === undefined ? null : Number(next));
          }}
          className="grid grid-cols-3 gap-2 sm:grid-cols-6"
        >
          {strip.map(({ id, moment, pose: posed }) => (
            <Toggle
              key={id}
              value={String(id)}
              aria-label={`Frame ${id}, ${moment}`}
              className={cn(
                "flex min-w-0 cursor-pointer flex-col gap-1 rounded-md p-0.5 text-xs text-[var(--fg-secondary)] outline-none",
                "hover:bg-[var(--fg-fill)] focus-visible:ring-3 focus-visible:ring-ring/60",
                "data-pressed:bg-[var(--fg-hero)] data-pressed:text-[var(--fg-text)] data-pressed:ring-2 data-pressed:ring-[var(--fg-accent)]",
                moment === "impact" && "font-semibold text-[var(--fg-text)]",
              )}
            >
              <Small>
                <ImpactLot {...lot} sold={moment !== "before"} what="stamp" pose={posed} look={look} lines={lines}>
                  <span className={buttonVariants({ variant: "outline", size: "lg", className: "w-28" })}>{first}</span>
                  <span className={buttonVariants({ size: "lg", className: "w-24" })}>{second}</span>
                </ImpactLot>
              </Small>
              {moment}
            </Toggle>
          ))}
        </ToggleGroup>
      </figure>
      <Verdict ok={verdict.ok}>{verdict.text}</Verdict>
    </div>
  );
}

function Small({ children }: { children: ReactNode }) {
  const box = useRef<HTMLSpanElement>(null);
  const { width } = useSize(box);
  return (
    <span
      ref={box}
      aria-hidden
      inert
      className="relative block w-full overflow-hidden rounded-[4px]"
      style={{ aspectRatio: `${FULL.width} / ${FULL.height}` }}
    >
      <span
        className="absolute top-0 left-0 block origin-top-left"
        style={{ width: FULL.width, transform: `scale(${(width || 92) / FULL.width})` }}
      >
        {children}
      </span>
    </span>
  );
}
