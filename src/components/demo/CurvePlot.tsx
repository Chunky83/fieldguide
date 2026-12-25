import { useMemo, useState, type PointerEvent } from "react";
import { cn } from "cn";

interface CurvePlotProps {
  title: string;
  curve: (x: number) => number;
  compare?: { label: string; curves: ((x: number) => number)[] };
  // Needed next to `compare`, where a key has to tell the curves apart.
  label?: string;
  domain: readonly [number, number];
  // The value at the top of the plot. The bottom is always 0.
  max: number;
  ends: readonly [string, string];
  read: (x: number, y: number) => string;
  marker?: number;
  tall?: boolean;
}

const SAMPLES = 320;

export function CurvePlot({
  title,
  curve,
  compare,
  label,
  domain: [from, to],
  max,
  ends,
  read,
  marker,
  tall,
}: CurvePlotProps) {
  const [pointed, setPointed] = useState<number | null>(null);
  const x = pointed ?? marker;

  const [mainPath, ...otherPaths] = useMemo(
    () =>
      [curve, ...(compare?.curves ?? [])].map((at) => {
        const points = Array.from({ length: SAMPLES + 1 }, (_, i) => {
          const part = i / SAMPLES;
          const height = Math.min(1, Math.max(0, at(from + part * (to - from)) / max));
          return `${(part * 100).toFixed(2)} ${(100 - height * 100).toFixed(2)}`;
        });
        return `M${points.join("L")}`;
      }),
    [curve, compare, from, to, max],
  );

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const part = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    setPointed(from + part * (to - from));
  }

  return (
    <figure className="flex flex-col gap-2 pt-1">
      <figcaption className="fg-note flex flex-wrap items-baseline gap-x-4 gap-y-0.5">
        <span className="font-medium text-[var(--fg-text)] normal-nums">{title}</span>
        {compare && label && (
          <>
            <Key className="bg-[var(--fg-accent)]">{label}</Key>
            <Key className="bg-[var(--fg-control)]">{compare.label}</Key>
          </>
        )}
        <span className="ml-auto">{x === undefined ? "Point at the curve to read it" : read(x, curve(x))}</span>
      </figcaption>
      <div
        className={cn("relative cursor-crosshair touch-pan-y", tall ? "h-28" : "h-20")}
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={() => setPointed(null)}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
          className="size-full overflow-visible border-b border-[var(--fg-border-strong)]"
        >
          {otherPaths.map((path, index) => (
            <Line key={index} path={path} color="var(--fg-control)" width={1.25} />
          ))}
          <Line path={mainPath} color="var(--fg-accent)" width={2} />
        </svg>
        {x !== undefined && (
          <>
            <span
              className="pointer-events-none absolute inset-y-0 w-px bg-[var(--fg-border-strong)]"
              style={{ left: `${((x - from) / (to - from)) * 100}%` }}
            />
            <span
              className="pointer-events-none absolute size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-[var(--fg-accent)] ring-2 ring-[var(--fg-subtle)]"
              style={{
                left: `${((x - from) / (to - from)) * 100}%`,
                bottom: `${Math.min(1, Math.max(0, curve(x) / max)) * 100}%`,
              }}
            />
          </>
        )}
      </div>
      <div className="flex justify-between gap-4 text-xs text-[var(--fg-muted)]">
        <span>{ends[0]}</span>
        <span className="text-right">{ends[1]}</span>
      </div>
    </figure>
  );
}

function Line({ path, color, width }: { path: string; color: string; width: number }) {
  return (
    <path
      d={path}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinejoin="round"
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
    />
  );
}

function Key({ className, children }: { className: string; children: string }) {
  return (
    <span className="inline-flex items-baseline gap-1.5 normal-nums">
      <span aria-hidden className={cn("h-0.5 w-3.5 self-center rounded-full", className)} />
      {children}
    </span>
  );
}
