import { Droplet, Dumbbell, Flame, Footprints, HeartPulse, Moon } from "lucide-react";
import { motion } from "motion/react";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import { nextSize, packTiles, tileSpan } from "@/lib/bento";
import { cn } from "cn";

const TILES = [
  { name: "Activity", icon: Flame, value: "640 kcal", week: [4, 6, 5, 8, 7, 9, 6] },
  { name: "Steps", icon: Footprints, value: "8,214", week: [5, 7, 4, 6, 9, 8, 5] },
  { name: "Water", icon: Droplet, value: "5 of 8", week: [8, 6, 7, 5, 8, 4, 5] },
  { name: "Sleep", icon: Moon, value: "7 h 20", week: [6, 7, 5, 6, 8, 9, 7] },
  { name: "Heart", icon: HeartPulse, value: "62 bpm", week: [6, 6, 7, 5, 6, 5, 5] },
  { name: "Workouts", icon: Dumbbell, value: "3 done", week: [9, 1, 7, 1, 8, 1, 1] },
];

export default function BentoDemo() {
  const { values, set } = useSandbox("bento-grid");
  const { columns, gap, radius, tiles } = values;
  const { holes } = packTiles(tiles, columns);
  const plain = new Set(tiles).size === 1;

  return (
    <div className="flex flex-col gap-3">
      <div
        className="grid auto-rows-[76px]"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridAutoFlow: "dense", gap }}
      >
        {TILES.map(({ name, icon: Icon, value, week }, index) => {
          const size = tiles[index];
          const { cols, rows } = tileSpan(size);
          return (
            <motion.button
              key={name}
              layout
              type="button"
              data-testid={`bento-tile-${name}`}
              data-size={size}
              aria-label={`${name}, ${cols} by ${rows}. Change its size.`}
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
              onClick={() =>
                set({ tiles: tiles.map((old, i) => (i === index ? nextSize(old) : old)) })
              }
              className={cn(
                "group @container relative cursor-pointer overflow-hidden border text-left outline-none hover:border-[var(--fg-accent)] focus-visible:ring-3 focus-visible:ring-ring/60",
                size === "2x2"
                  ? "border-transparent bg-[var(--fg-hero)]"
                  : "border-[var(--fg-border-strong)] bg-[var(--fg-surface)]",
              )}
              style={{ gridColumn: `span ${cols}`, gridRow: `span ${rows}`, borderRadius: radius }}
            >
              <motion.span
                layout="position"
                className={cn(
                  "absolute inset-0 flex p-2.5",
                  rows === 1 && cols === 2 ? "items-end justify-between gap-4" : "flex-col justify-between",
                )}
              >
                <span className="flex flex-col gap-0.5">
                  <Icon aria-hidden className="size-4 shrink-0 text-[var(--fg-accent)]" />
                  <span className="hidden truncate text-xs text-[var(--fg-secondary)] @min-[4.5rem]:block">
                    {name}
                  </span>
                  <span
                    className={cn(
                      "truncate font-semibold text-[var(--fg-text)] @max-[4.5rem]:text-[11px]",
                      size === "2x2" ? "text-2xl @max-[9rem]:text-base" : "text-sm",
                    )}
                  >
                    {value}
                  </span>
                </span>
                {size !== "1x1" && (
                  <span
                    aria-hidden
                    className={cn("flex items-end gap-[3px]", rows === 1 ? "h-9 w-1/2" : "h-2/5")}
                  >
                    {week.map((day, i) => (
                      <span
                        key={i}
                        className="flex-1 rounded-[2px] bg-[var(--fg-accent)]"
                        style={{ height: `${day * 11}%`, opacity: i === 6 ? 1 : 0.35 }}
                      />
                    ))}
                  </span>
                )}
              </motion.span>
              <span
                aria-hidden
                className="absolute top-2 right-2 font-mono text-[10px] text-[var(--fg-muted)] group-hover:text-[var(--fg-text)] @max-[4.5rem]:hidden"
              >
                {size}
              </span>
            </motion.button>
          );
        })}
        {Array.from({ length: holes }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className="border border-dashed border-[var(--fg-bad)] opacity-60"
            style={{ borderRadius: radius }}
          />
        ))}
      </div>
      <Verdict ok={holes === 0 && !plain}>
        {holes > 0
          ? `${holes === 1 ? "1 empty cell breaks" : `${holes} empty cells break`} the block. Click a tile to change its size, or try another number of columns.`
          : plain
            ? "Every tile has the same size, so nothing stands out. That is a plain grid. Click a tile to make it bigger."
            : "Every cell is filled, and the big tiles say what matters most. Click a tile to change its size."}
      </Verdict>
    </div>
  );
}
