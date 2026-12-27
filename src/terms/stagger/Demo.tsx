import { RotateCcw } from "lucide-react";
import { motion, useAnimationFrame, useReducedMotion } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { axisEnd, BUDGET, columns, spell, steps, total } from "./model";

const ROW = 14;
const HEAD = 18;

export default function StaggerDemo() {
  const { delay, duration, count, from, layout } = useSandbox("stagger").values;
  const waits = steps(count, from, layout);
  const length = total(delay, duration, waits);
  const grid = layout === "Grid";
  const waves = grid || from === "Center" || from === "Edges";
  const tight = count > 7;
  const still = useReducedMotion();
  const [run, setRun] = useState(0);
  const settings = [delay, duration, count, from, layout].join();
  const played = useRef(settings);

  const play = () => setRun((last) => last + 1);

  // Changing a setting plays the entrance again once the slider rests.
  const replay = useEffectEvent(() => {
    played.current = settings;
    if (!still) play();
  });
  useEffect(() => {
    if (played.current === settings) return;
    const timer = setTimeout(replay, 350);
    return () => clearTimeout(timer);
  }, [settings]);

  return (
    // A layer of its own, or a round corner in the list or chart can keep a stray pixel after a Reset.
    <div className="flex flex-col gap-3 will-change-transform">
      <div className="flex min-h-48 items-center justify-center rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-2">
        <ol
          data-testid="stagger-items"
          aria-label="Items, each with the moment it starts"
          className={cn("w-full max-w-md", grid ? "grid gap-2" : "flex flex-col", !grid && (tight ? "gap-0.5" : "gap-1"))}
          style={grid ? { gridTemplateColumns: `repeat(${columns(count)}, minmax(0, 1fr))` } : undefined}
        >
          {waits.map((wait, item) => (
            <motion.li
              key={`${run}-${item}`}
              initial={still ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: (wait * delay) / 1000, duration: duration / 1000, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "flex items-center border border-[var(--fg-border-strong)] bg-[var(--fg-subtle)] text-xs tabular-nums shadow-xs",
                grid && "h-16 flex-col justify-center gap-1.5 rounded-md",
                !grid && "gap-2.5 px-1.5",
                !grid && (tight ? "h-5.5 rounded-[5px]" : "h-6.5 rounded-md"),
              )}
            >
              <span className="flex h-4 min-w-6 items-center justify-center rounded-[4px] bg-[var(--fg-live-bg)] px-1 font-semibold text-[var(--fg-live)]">
                {item + 1}
              </span>
              {!grid && <span aria-hidden className="h-1.5 w-2/5 rounded-full bg-[var(--fg-track)]" />}
              <span className={cn("text-[var(--fg-muted)]", !grid && "ml-auto")}>
                {grid ? "at" : "starts at"} {wait * delay} ms
              </span>
            </motion.li>
          ))}
        </ol>
      </div>
      <div className="flex items-center gap-x-4">
        <Button size="sm" onClick={play}>
          <RotateCcw aria-hidden />
          Replay
        </Button>
        <p className="fg-note">
          {still && "Your system asks for less motion, so the items are simply there. "}
          Each bar is one item moving for {duration} ms (a second has 1000 ms).{" "}
          {delay === 0
            ? "With no delay they all start at once."
            : `The next ${waves ? "wave" : "one"} starts ${delay} ms later.`}
        </p>
      </div>
      <Chart waits={waits} delay={delay} duration={duration} length={length} run={still ? undefined : run} />
      <Verdict ok={length <= BUDGET}>
        The last item lands after {spell(length)}.
        {length > BUDGET && " People wait for it: use a shorter delay, shorter moves or fewer items."}
      </Verdict>
    </div>
  );
}

interface ChartProps {
  waits: number[];
  delay: number;
  duration: number;
  length: number;
  // Left out when nothing plays.
  run?: number;
}

function Chart({ waits, delay, duration, length, run }: ChartProps) {
  const end = axisEnd(length);
  const at = (time: number) => `${(time / end) * 100}%`;
  const base = HEAD + waits.length * ROW + 2;
  const share = length / end;

  return (
    <div className="pr-1 pl-6">
      <svg
        width="100%"
        height={base + 18}
        role="img"
        aria-label={`Timing chart of ${waits.length} items. The last one lands after ${spell(length)}.`}
        className="block overflow-visible text-xs tabular-nums"
      >
        {waits.map((wait, item) => {
          const start = wait * delay;
          const stop = start + duration;
          const y = HEAD + item * ROW;
          return (
            <g key={item}>
              <text x={-8} y={y + 8} textAnchor="end" fill="var(--fg-muted)">
                {item + 1}
              </text>
              <rect x={0} y={y} width="100%" height={9} rx={2} fill="var(--fg-well)" />
              {start < BUDGET && (
                <rect
                  x={at(start)}
                  y={y}
                  width={at(Math.min(stop, BUDGET) - start)}
                  height={9}
                  rx={2}
                  fill="var(--fg-accent)"
                />
              )}
              {stop > BUDGET && (
                <rect
                  x={at(Math.max(start, BUDGET))}
                  y={y}
                  width={at(stop - Math.max(start, BUDGET))}
                  height={9}
                  rx={2}
                  fill="var(--fg-bad)"
                />
              )}
            </g>
          );
        })}
        <line x1={0} x2="100%" y1={base} y2={base} stroke="var(--fg-border-strong)" />
        <line
          x1={at(BUDGET)}
          x2={at(BUDGET)}
          y1={HEAD - 3}
          y2={base + 4}
          stroke="var(--fg-control)"
          strokeDasharray="3 3"
        />
        <line x1={at(length)} x2={at(length)} y1={HEAD - 4} y2={base} stroke="var(--fg-text)" strokeWidth={1.5} />
        <text
          x={at(length)}
          y={10}
          textAnchor={share > 0.7 ? "end" : share < 0.3 ? "start" : "middle"}
          fill="var(--fg-text)"
          className="font-semibold"
        >
          Total {spell(length)}
        </text>
        <g fill="var(--fg-muted)">
          <text x={0} y={base + 15}>
            0
          </text>
          <text x={at(BUDGET)} y={base + 15} textAnchor={end === BUDGET ? "end" : "middle"}>
            1 s limit
          </text>
          {end > BUDGET && (
            <text x="100%" y={base + 15} textAnchor="end">
              {end / 1000} s
            </text>
          )}
        </g>
        {run !== undefined && <Playhead key={run} length={length} base={base} />}
      </svg>
    </div>
  );
}

// Mounted anew for every run, so its clock starts with the items.
function Playhead({ length, base }: { length: number; base: number }) {
  const [time, setTime] = useState<number | undefined>(0);
  useAnimationFrame((since) => setTime(since < length ? since : undefined));
  if (time === undefined) return null;

  const x = `${(time / axisEnd(length)) * 100}%`;
  return (
    <g data-testid="stagger-playhead">
      <line x1={x} x2={x} y1={HEAD - 4} y2={base} stroke="var(--fg-surface)" strokeWidth={5} />
      <line x1={x} x2={x} y1={HEAD - 4} y2={base} stroke="var(--fg-text)" strokeWidth={2} />
      <circle cx={x} cy={base} r={4} fill="var(--fg-text)" />
    </g>
  );
}
