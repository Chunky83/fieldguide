import { useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";
import { useDrag } from "@/components/demo/useDrag";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { formatRatio } from "@/lib/color";
import {
  bestInk,
  grainPixels,
  keepInside,
  MESH_FIELD,
  meshPixels,
  placeName,
  turnsMuddy,
  type Point,
} from "@/lib/meshGradient";

const HEIGHT = 304;
const GRAIN = 128;

function layer(width: number, height: number, pixels: Uint8ClampedArray) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d");
  if (!pen) return null;
  const image = pen.createImageData(width, height);
  image.data.set(pixels);
  pen.putImageData(image, 0, 0);
  return canvas;
}

interface HandleProps {
  name: string;
  color: string;
  point: Point;
  panel: RefObject<HTMLDivElement | null>;
  describedBy: string;
  move: (to: Point) => void;
}

function Handle({ name, color, point, panel, describedBy, move }: HandleProps) {
  const drag = useDrag({
    from: () => {
      const box = panel.current!.getBoundingClientRect();
      return { point, width: box.width, height: box.height };
    },
    move: (start, right, down) =>
      move(keepInside([start.point[0] + right / start.width, start.point[1] + down / start.height], start)),
  });

  return (
    <button
      type="button"
      aria-label={name}
      aria-describedby={describedBy}
      {...drag}
      className="absolute size-7 -translate-1/2 cursor-grab touch-none rounded-full border-[3px] border-white shadow-[0_0_0_1.5px_rgb(17_24_39/0.75),0_4px_10px_rgb(17_24_39/0.3)] outline-none hover:scale-110 focus-visible:shadow-[0_0_0_3px_#ffffff,0_0_0_6px_#1d4ed8,0_0_0_7px_#ffffff] active:cursor-grabbing"
      style={{ left: `${point[0] * 100}%`, top: `${point[1] * 100}%`, background: color }}
    />
  );
}

export default function MeshGradientDemo() {
  const { values, set } = useSandbox("mesh-gradient");
  const { a, b, c, d, softness, grain } = values;
  const colors = [a, b, c, d];
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const noise = useRef<HTMLCanvasElement>(null);
  const help = useId();
  const [width, setWidth] = useState(620);
  const points = useMemo(
    () => values.points.map((point) => keepInside(point, { width, height: HEIGHT })),
    [values.points, width],
  );
  const [pixels, muddy] = useMemo(() => {
    const mesh = [points, [a, b, c, d], softness, width / HEIGHT] as const;
    return [meshPixels(...mesh), turnsMuddy(...mesh)];
  }, [points, a, b, c, d, softness, width]);
  const ink = useMemo(() => bestInk(pixels, grain), [pixels, grain]);
  const ok = ink.ratio >= 4.5;

  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setWidth(element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const pen = canvas.current?.getContext("2d");
    const field = layer(MESH_FIELD.width, MESH_FIELD.height, pixels);
    if (!pen || !field) return;
    pen.imageSmoothingQuality = "high";
    pen.drawImage(field, 0, 0, width, HEIGHT);
    if (!grain) return;
    noise.current ??= layer(GRAIN, GRAIN, grainPixels(GRAIN));
    const specks = noise.current && pen.createPattern(noise.current, "repeat");
    if (!specks) return;
    pen.fillStyle = specks;
    pen.fillRect(0, 0, width, HEIGHT);
  }, [pixels, grain, width]);

  return (
    <div className="flex flex-col gap-3">
      <div ref={panel} className="relative overflow-hidden rounded-xl" style={{ height: HEIGHT }}>
        <canvas
          ref={canvas}
          data-testid="mesh-canvas"
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`Mesh gradient of four colors: ${colors
            .map((color, i) => `${color} at the ${placeName(points[i])}`)
            .join(", ")}.`}
          className="block size-full"
        />
        <div
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-14 text-center"
          style={{ color: ink.color }}
        >
          <p className="text-3xl font-bold tracking-tight text-balance">Color without a direction</p>
          <p className="text-sm font-medium">A sample headline on a mesh gradient</p>
        </div>
        {colors.map((color, i) => (
          <Handle
            key={`color-${i + 1}`}
            name={`Color ${i + 1}, ${placeName(points[i])}`}
            color={color}
            point={points[i]}
            panel={panel}
            describedBy={help}
            move={(to) => set({ points: points.map((point, k) => (k === i ? to : point)) })}
          />
        ))}
      </div>
      <p id={help} className="fg-note">
        Each dot is one color at one point. Everywhere else all four colors mix, and a nearer dot counts more. Drag
        a dot, or pick one with the Tab key and press the arrow keys.
      </p>
      <Verdict ok={ok}>
        {ok
          ? `${ink.name} text is readable everywhere: its contrast is ${formatRatio(ink.ratio)} to 1 at the weakest spot, and it needs 4.5.`
          : `No text color is readable everywhere: ${ink.name.toLowerCase()} text does best, but its contrast drops to ${formatRatio(ink.ratio)} to 1 at the weakest spot, and it needs 4.5.`}
        {muddy && " Where opposite colors meet, they turn to a dull brown or gray."}
      </Verdict>
    </div>
  );
}
