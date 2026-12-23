import { useEffect, useRef, useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";

const SRC = 96;
const SLICE = 18;

function paintSource() {
  const canvas = document.createElement("canvas");
  canvas.width = SRC;
  canvas.height = SRC;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.fillStyle = "rgba(99, 102, 241, 0.28)";
  ctx.strokeStyle = "#6366f1";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(4, 4, SRC - 8, SRC - 8, 16);
  ctx.fill();
  ctx.stroke();
  return canvas;
}

function drawNinePatch(
  ctx: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  width: number,
  height: number,
) {
  const s = SLICE;
  const dw = Math.max(width - s * 2, 1);
  const dh = Math.max(height - s * 2, 1);
  const sw = SRC - s * 2;
  const sh = SRC - s * 2;
  const parts: Array<[number, number, number, number, number, number, number, number]> = [
    [0, 0, s, s, 0, 0, s, s],
    [s, 0, sw, s, s, 0, dw, s],
    [SRC - s, 0, s, s, width - s, 0, s, s],
    [0, s, s, sh, 0, s, s, dh],
    [s, s, sw, sh, s, s, dw, dh],
    [SRC - s, s, s, sh, width - s, s, s, dh],
    [0, SRC - s, s, s, 0, height - s, s, s],
    [s, SRC - s, sw, s, s, height - s, dw, s],
    [SRC - s, SRC - s, s, s, width - s, height - s, s, s],
  ];
  for (const [sx, sy, swidth, sheight, dx, dy, dwidth, dheight] of parts) {
    ctx.drawImage(source, sx, sy, swidth, sheight, dx, dy, dwidth, dheight);
  }
}

export default function NinePatchDemo() {
  const [width, setWidth] = useState(220);
  const [height, setHeight] = useState(88);
  const stretchRef = useRef<HTMLCanvasElement>(null);
  const patchRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const source = paintSource();
    const stretch = stretchRef.current;
    const patch = patchRef.current;
    if (!stretch || !patch) return;
    stretch.width = width;
    stretch.height = height;
    patch.width = width;
    patch.height = height;
    const stretchCtx = stretch.getContext("2d");
    const patchCtx = patch.getContext("2d");
    if (!stretchCtx || !patchCtx) return;
    stretchCtx.imageSmoothingEnabled = true;
    stretchCtx.drawImage(source, 0, 0, width, height);
    patchCtx.imageSmoothingEnabled = false;
    drawNinePatch(patchCtx, source, width, height);
    patchCtx.strokeStyle = "rgba(161, 161, 170, 0.9)";
    patchCtx.setLineDash([3, 3]);
    patchCtx.lineWidth = 1;
    patchCtx.beginPath();
    patchCtx.moveTo(SLICE, 0);
    patchCtx.lineTo(SLICE, height);
    patchCtx.moveTo(width - SLICE, 0);
    patchCtx.lineTo(width - SLICE, height);
    patchCtx.moveTo(0, SLICE);
    patchCtx.lineTo(width, SLICE);
    patchCtx.moveTo(0, height - SLICE);
    patchCtx.lineTo(width, height - SLICE);
    patchCtx.stroke();
  }, [width, height]);

  return (
    <div className="flex flex-col gap-4">
      <ParamSlider label="Width" value={width} min={120} max={360} step={4} unit="px" onChange={setWidth} />
      <ParamSlider label="Height" value={height} min={64} max={160} step={4} unit="px" onChange={setHeight} />
      <div className="grid gap-4 md:grid-cols-2">
        <figure className="flex flex-col gap-2">
          <figcaption className="text-xs text-[var(--fg-secondary)]">Plain stretch, corners warp</figcaption>
          <canvas
            ref={stretchRef}
            className="rounded-xl border border-[var(--fg-border)] bg-[var(--fg-surface)]"
            aria-label="Bitmap stretched as a whole, so the rounded corners warp"
          />
        </figure>
        <figure className="flex flex-col gap-2">
          <figcaption className="text-xs text-[var(--fg-secondary)]">Nine-patch, corners stay fixed</figcaption>
          <canvas
            ref={patchRef}
            className="rounded-xl border border-[var(--fg-border)] bg-[var(--fg-surface)]"
            aria-label="Nine-patch resize with fixed corners and stretching edges"
          />
        </figure>
      </div>
      <p className="text-sm text-[var(--fg-secondary)]">
        Drag the sliders. Four corners stay the source size. The four edges stretch on one axis, and the center stretches on both.
      </p>
    </div>
  );
}
