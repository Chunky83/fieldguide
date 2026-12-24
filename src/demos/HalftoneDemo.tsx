import { useEffect, useRef, useState } from "react";
import { useSize, type Size } from "@/components/demo/useSize";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import {
  dotRadius,
  fitCanvas,
  gridPoints,
  INKS,
  lineHalf,
  paintHalftone,
  paintSource,
  PAPER,
  screenAngles,
  type Halftone,
} from "@/lib/halftone";

const list = new Intl.ListFormat("en-GB");
const TONES = [0.15, 0.3, 0.45, 0.6, 0.75];
const CHIP = 48;

// Draws at the screen's pixel ratio. `full` is the size of the big picture, which the small one copies.
function Print({ smooth, full, settings, label }: {
  smooth: boolean;
  full: Size;
  settings: Halftone;
  label: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = useSize(canvas);
  const { cell, angle, shape, ink } = settings;
  const gray = ink === "Black";

  useEffect(() => {
    const pen = smooth && fitCanvas(canvas.current, size);
    if (pen) paintSource(pen, pen.canvas.width, pen.canvas.height, gray);
  }, [size, smooth, gray]);

  useEffect(() => {
    const pen = !smooth && full.width > 0 && fitCanvas(canvas.current, size);
    if (!pen) return;
    pen.scale(pen.canvas.width / full.width, pen.canvas.height / full.height);
    paintHalftone(pen, full.width, full.height, { cell, angle, shape, ink });
  }, [size, full, smooth, cell, angle, shape, ink]);

  // The browser test takes a canvas without a test id for Three.js, and waits for it to start.
  return (
    <canvas ref={canvas} data-testid="halftone-print" role="img" aria-label={label} className="block size-full" />
  );
}

function Tone({ dark, settings: { cell, angle, shape, ink } }: { dark: number; settings: Halftone }) {
  const { color, offset } = INKS[ink][0];
  const turn = angle + offset;
  return (
    <svg width={CHIP} height={CHIP} className="rounded-md border border-[var(--fg-border-strong)]">
      <rect width={CHIP} height={CHIP} fill={PAPER} />
      {shape === "Dots" ? (
        gridPoints(CHIP, CHIP, cell, turn).map(({ x, y }) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r={dotRadius(cell, dark)} fill={color} />
        ))
      ) : (
        <g
          transform={`rotate(${-turn} ${CHIP / 2} ${CHIP / 2})`}
          stroke={color}
          strokeWidth={2 * lineHalf(cell, dark)}
        >
          {Array.from({ length: 2 * Math.ceil(CHIP / cell) + 1 }, (_, i) => {
            const y = CHIP / 2 + (i - Math.ceil(CHIP / cell)) * cell;
            return <line key={y} x1={-CHIP} x2={2 * CHIP} y1={y} y2={y} />;
          })}
        </g>
      )}
    </svg>
  );
}

function lesson({ cell, angle, shape, ink }: Halftone) {
  const mark = shape === "Dots" ? "dot" : "line";
  const grows = shape === "Dots" ? "a bigger dot" : "a thicker line";
  const turns = list.format(screenAngles(ink, angle).map((degrees) => `${degrees}°`));
  if (ink === "Black") {
    const grid = shape === "Dots" ? `on a grid turned ${angle}°` : `turned ${angle}°`;
    return `Darker means ${grows}. One ink and no grays: the ${mark}s sit ${cell}px apart, ${grid}.`;
  }
  const count = ink === "Two colors" ? "two" : "four";
  const shown = `These chips show the ${INKS[ink][0].name} ink.`;
  const rule = `More of an ink means ${grows}.`;
  return `${rule} The ${count} inks are turned ${turns}, so they don't clash. ${shown}`;
}

export default function HalftoneDemo() {
  const { values } = useSandbox("halftone");
  const [swapped, setSwapped] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const full = useSize(frame);

  const inks = list.format(INKS[values.ink].map(({ name }) => name));
  const marks = values.shape === "Dots" ? "dots" : "lines";
  const printed = `A lit ball printed as a halftone: ${inks} ${marks} ${values.cell}px apart.`;
  const original = "The original picture: a lit ball with smooth shading.";

  return (
    <div className="flex flex-col gap-3">
      <div className="fg-stage relative h-80" style={{ background: PAPER }}>
        <div ref={frame} className="size-full">
          <Print smooth={swapped} full={full} settings={values} label={swapped ? original : printed} />
        </div>
        <span aria-hidden className="absolute top-2 left-2 rounded-md bg-zinc-900 px-2 py-1 text-xs text-white">
          {swapped ? "Original" : "Halftone"}
        </span>
        <span
          className={
            "absolute top-2 right-2 rounded-[min(var(--radius-md),12px)] bg-[var(--fg-surface)] shadow-md"
          }
        >
          <Button
            variant="outline"
            size="sm"
            aria-pressed={swapped}
            onClick={() => setSwapped((now) => !now)}
            className={
              "border-[var(--fg-edge)] aria-pressed:border-[var(--fg-accent)] aria-pressed:bg-[var(--fg-live-bg)] " +
              "dark:aria-pressed:border-[var(--fg-accent)] dark:aria-pressed:bg-[var(--fg-live-bg)]"
            }
          >
            Show the original
          </Button>
        </span>
        <div className="absolute right-2 bottom-2 w-[28%] rounded-lg bg-white p-1 pb-0 shadow-lg">
          <div
            className="overflow-hidden rounded-[5px]"
            style={{ aspectRatio: `${full.width} / ${full.height}` }}
          >
            <Print smooth={!swapped} full={full} settings={values} label={swapped ? printed : original} />
          </div>
          <span aria-hidden className="block py-0.5 text-center text-xs text-zinc-700">
            {swapped ? "Halftone" : "Original"}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div aria-hidden className="flex gap-1.5">
          {TONES.map((dark) => (
            <span key={dark} className="flex flex-col items-center gap-0.5">
              <Tone dark={dark} settings={values} />
              <span className="fg-note">{dark * 100}%</span>
            </span>
          ))}
        </div>
        <p className="fg-note flex-1 basis-56">{lesson(values)}</p>
      </div>
    </div>
  );
}
