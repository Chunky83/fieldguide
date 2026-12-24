import { useEffect, useMemo, useRef, useState } from "react";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import { gridHeight, isIcon, PALETTES, pixelArt, sampleScene, smoothScene, wholeScale } from "@/lib/pixelArt";
import { cn } from "cn";

const SMOOTH_WIDTH = 640;
const INSET = 144;

function canvasOf(width: number, height: number, data: ArrayLike<number>) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d");
  if (!pen) return canvas;
  const image = pen.createImageData(width, height);
  image.data.set(data);
  pen.putImageData(image, 0, 0);
  return canvas;
}

// Kept between visits, since drawing one takes a tenth of a second.
const smoothScenes = new Map<boolean, HTMLCanvasElement>();

function smoothCanvas(icon: boolean) {
  const kept = smoothScenes.get(icon);
  if (kept) return kept;
  const canvas = canvasOf(SMOOTH_WIDTH, gridHeight(SMOOTH_WIDTH), smoothScene(SMOOTH_WIDTH, icon));
  smoothScenes.set(icon, canvas);
  return canvas;
}

function paint(target: HTMLCanvasElement | null, source: HTMLCanvasElement, smoothing: boolean) {
  const pen = target?.getContext("2d");
  if (!target || !pen) return;
  pen.imageSmoothingEnabled = smoothing;
  pen.imageSmoothingQuality = "high";
  pen.drawImage(source, 0, 0, target.width, target.height);
}

// A dark and a light line side by side, so the grid shows on any color.
function rule(target: HTMLCanvasElement | null, step: number) {
  const pen = target?.getContext("2d");
  if (!target || !pen) return;
  for (const [color, shift] of [["rgb(0 0 0 / 0.45)", -1], ["rgb(255 255 255 / 0.3)", 0]] as const) {
    pen.fillStyle = color;
    for (let x = step; x < target.width; x += step) pen.fillRect(x + shift, 0, 1, target.height);
    for (let y = step; y < target.height; y += step) pen.fillRect(0, y + shift, target.width, 1);
  }
}

export default function PixelArtDemo() {
  const { values, resets } = useSandbox("pixel-art");
  const { size, colors, outline, dither, smooth, grid } = values;
  const [original, setOriginal] = useState(false);
  const settings = `${JSON.stringify(values)} ${resets}`;
  const [seen, setSeen] = useState(settings);
  // A changed setting is about the pixel art, so it comes back to the front.
  if (seen !== settings) {
    setSeen(settings);
    setOriginal(false);
  }

  const cell = useRef<HTMLDivElement>(null);
  const big = useRef<HTMLCanvasElement>(null);
  const small = useRef<HTMLCanvasElement>(null);
  const [box, setBox] = useState({ width: 440, height: 312, ratio: 1 });
  useEffect(() => {
    const element = cell.current;
    if (!element) return;
    const measure = () =>
      setBox({
        width: element.clientWidth || 440,
        height: element.clientHeight || 312,
        ratio: window.devicePixelRatio || 1,
      });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const height = gridHeight(size);
  const { ratio } = box;
  // Counted in the screen's own pixels, so a zoomed display still gets even squares.
  const scale = wholeScale(size, height, box.width * ratio, box.height * ratio);
  const insetScale = wholeScale(size, height, INSET * ratio, (INSET * 3 * ratio) / 4);

  const icon = isIcon(size);
  const scene = useMemo(() => smoothCanvas(icon), [icon]);
  const sampled = useMemo(() => sampleScene(size), [size]);
  const art = useMemo(
    () => pixelArt(sampled, { colors, outline, dither }),
    [sampled, colors, outline, dither],
  );

  useEffect(() => {
    const pixels = canvasOf(size, height, art.flatMap(([r, g, b]) => [r, g, b, 255]));
    if (original) {
      paint(big.current, scene, true);
      paint(small.current, pixels, false);
      return;
    }
    paint(big.current, pixels, smooth);
    if (grid) rule(big.current, scale);
    paint(small.current, scene, true);
  }, [art, size, height, scene, original, smooth, grid, scale, insetScale, ratio]);

  const bigSize = { width: size * scale, height: height * scale };
  const inset = original
    ? { width: size * insetScale, height: height * insetScale }
    : { width: Math.round(INSET * ratio), height: Math.round(((INSET * 3) / 4) * ratio) };
  const count = PALETTES[colors].length;
  const picture = icon ? "a red spotted mushroom" : "a red spotted mushroom on a green mound at sunset";
  const [facts, lesson] = original
    ? [
        "The smooth original: full gradients and soft edges.",
        `The pixel art keeps ${size} by ${height} pixels of it, from a palette of ${count} colors.`,
      ]
    : [
        `${size} by ${height} pixels, from a palette of ${count} colors, each pixel drawn ${scale} times as large.`,
        smooth
          ? "Smoothing blurs every edge, which is the classic mistake."
          : icon
            ? "A grid this small holds only one shape, so the scene is down to a single mushroom."
            : "A small grid, a short palette and hard edges: that is pixel art.",
      ];

  return (
    <div className="flex flex-col gap-3">
      <div className="@container">
        <div className="fg-stage flex flex-col items-center gap-3 p-4 @[34rem]:flex-row @[34rem]:gap-4">
          <div
            ref={cell}
            className="flex h-60 w-full min-w-0 items-center justify-center @[34rem]:h-[19.5rem]"
          >
            <canvas
              ref={big}
              data-testid="pixel-art-picture"
              {...bigSize}
              role="img"
              aria-label={
                original
                  ? `The smooth original: ${picture}.`
                  : `Pixel art of ${picture}, ${size} by ${height} pixels, from a palette of ${count} colors.`
              }
              className={cn(!original && !smooth && "[image-rendering:pixelated]")}
              style={{ width: bigSize.width / ratio, height: bigSize.height / ratio }}
            />
          </div>
          <figure className="flex shrink-0 items-center gap-3 @[34rem]:w-36 @[34rem]:flex-col @[34rem]:gap-2">
            <div className="flex h-27 w-36 items-center justify-center">
              <canvas
                ref={small}
                data-testid="pixel-art-inset"
                {...inset}
                aria-hidden
                className="rounded-sm"
                style={{ width: inset.width / ratio, height: inset.height / ratio }}
              />
            </div>
            <div className="flex flex-col items-center gap-2">
              <figcaption className="text-center text-xs text-zinc-300">
                {original ? "The pixel art" : "The smooth original"}
              </figcaption>
              <Button
                variant="outline"
                size="sm"
                aria-pressed={original}
                onClick={() => setOriginal(!original)}
                className="border-zinc-500 bg-transparent text-zinc-100 hover:bg-white/10 hover:text-white aria-pressed:bg-zinc-100 aria-pressed:text-zinc-900 dark:border-zinc-500 dark:bg-transparent dark:hover:bg-white/10 dark:aria-pressed:bg-zinc-100"
              >
                Show the original
              </Button>
            </div>
          </figure>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div aria-hidden className="flex h-6 w-40 overflow-hidden rounded-md border border-[var(--fg-border-strong)]">
          {PALETTES[colors].map((hex) => (
            <span key={hex} className="flex-1" style={{ background: hex }} />
          ))}
        </div>
        <p className="fg-note flex-1 basis-60">
          <strong className="font-semibold text-[var(--fg-text)]">{facts}</strong> {lesson}
        </p>
      </div>
    </div>
  );
}
