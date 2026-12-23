import { useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";

const BASE_W = 100;
const BASE_H = 48;
const RADIUS = 14;

export default function NinePatchDemo() {
  const [width, setWidth] = useState(240);
  const [height, setHeight] = useState(48);
  const sx = width / BASE_W;
  const sy = height / BASE_H;
  const stageW = Math.max(320, width + 24);

  return (
    <div className="flex flex-col gap-4" data-testid="ninepatch-demo">
      <ParamSlider label="Panel width" value={width} min={100} max={290} step={2} unit="px" onChange={setWidth} />
      <ParamSlider label="Panel height" value={height} min={44} max={96} step={2} unit="px" onChange={setHeight} />
      <p className="text-sm text-[var(--fg-secondary)]">Plain stretch: corners warp</p>
      <svg
        viewBox={`0 0 ${stageW} ${height + 8}`}
        className="h-auto w-full max-w-[560px]"
        role="img"
        aria-label="Plain stretch warps the corners"
      >
        <g transform={`translate(4 4) scale(${sx} ${sy})`}>
          <rect
            x="0"
            y="0"
            width={BASE_W}
            height={BASE_H}
            rx={RADIUS}
            fill="#93c5fd"
            fillOpacity="0.45"
            stroke="#3b82f6"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      </svg>
      <p className="text-sm text-[var(--fg-secondary)]">Nine-patch: corners stay round</p>
      <svg
        viewBox={`0 0 ${stageW} ${height + 8}`}
        className="h-auto w-full max-w-[560px]"
        role="img"
        aria-label="Nine-patch keeps the corners round"
      >
        <rect
          x="4"
          y="4"
          width={width}
          height={height}
          rx={RADIUS}
          fill="#93c5fd"
          fillOpacity="0.45"
          stroke="#3b82f6"
          strokeWidth="2"
        />
        <g stroke="#9ca3af" strokeDasharray="3 3" strokeWidth="1">
          <line x1={4 + RADIUS} y1="4" x2={4 + RADIUS} y2={4 + height} />
          <line x1={4 + width - RADIUS} y1="4" x2={4 + width - RADIUS} y2={4 + height} />
          <line x1="4" y1={4 + RADIUS} x2={4 + width} y2={4 + RADIUS} />
          <line x1="4" y1={4 + height - RADIUS} x2={4 + width} y2={4 + height - RADIUS} />
        </g>
      </svg>
      <p className="text-sm text-[var(--fg-secondary)]">
        Drag the sliders. Plain stretch scales the whole panel, so the corner radius warps. Nine-patch keeps the four corners fixed and stretches only the edges and center.
      </p>
    </div>
  );
}
