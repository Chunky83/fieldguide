import { MoveDiagonal2 } from "lucide-react";
import type { ReactNode } from "react";
import { useDrag } from "@/components/demo/useDrag";
import { useSandbox } from "@/components/sandbox/SandboxProvider";

const ART = { width: 96, height: 64 };
const GUIDE = "#c2410c";

// The dot in each corner gives any stretching away.
function panelArt(corner: number) {
  const { width, height } = ART;
  const near = corner * 0.62;
  const dots = [near, width - near]
    .flatMap((x) => [near, height - near].map((y) => `<circle cx="${x}" cy="${y}" r="${corner * 0.17}"/>`))
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none"><rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="${corner}" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><g fill="#1d4ed8">${dots}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export default function NinePatchDemo() {
  const { values, set } = useSandbox("nine-patch");
  const { width, height, corner, guides } = values;
  const art = panelArt(corner);
  const warped = { x: (corner * width) / ART.width, y: (corner * height) / ART.height };
  const drag = useDrag({
    from: () => ({ width, height }),
    move: (start, x, y) => set({ width: start.width + x, height: start.height + y }),
    step: 4,
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Panel title="Stretched in one piece">
          <div className="relative max-w-full" style={{ width, height, background: `${art} 0 0 / 100% 100%` }}>
            {guides && <Guides x={warped.x} y={warped.y} />}
          </div>
        </Panel>
        <Panel title="Cut into nine parts">
          <div
            className="relative max-w-full"
            style={{
              width,
              height,
              borderStyle: "solid",
              borderWidth: corner,
              borderImageSource: art,
              borderImageSlice: `${corner} fill`,
              borderImageRepeat: "stretch",
            }}
          >
            {guides && (
              <div className="absolute" style={{ inset: -corner }}>
                <Guides x={corner} y={corner} />
              </div>
            )}
            <button
              type="button"
              data-testid="ninepatch-handle"
              aria-label={`Resize the panel, now ${width} by ${height} pixels. Use the arrow keys.`}
              {...drag}
              className="absolute flex size-7 cursor-nwse-resize touch-none items-center justify-center rounded-full bg-[var(--fg-accent-fill)] text-white shadow-md outline-none hover:brightness-110 focus-visible:ring-3 focus-visible:ring-ring/50"
              style={{ right: -corner - 12, bottom: -corner - 12 }}
            >
              <MoveDiagonal2 aria-hidden className="size-3.5" />
            </button>
          </div>
        </Panel>
      </div>
      <p className="fg-note">
        Both panels use the same {ART.width} by {ART.height}px picture. In one piece, its {corner}px corners
        become {Math.round(warped.x)} by {Math.round(warped.y)}px, so the dots turn into ovals. Cut into nine
        parts, only the edges and the middle stretch. Drag the round handle to resize both.
      </p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure className="flex min-h-36 w-[18.125rem] max-w-full flex-col gap-2.5">
      <figcaption className="text-[0.8125rem] font-medium text-[var(--fg-text)]">{title}</figcaption>
      {children}
    </figure>
  );
}

function Guides({ x, y }: { x: number; y: number }) {
  const line = `1px dashed ${GUIDE}`;
  return (
    <span aria-hidden className="absolute inset-0 opacity-80">
      <span className="absolute inset-y-[-5px]" style={{ left: x, right: x, borderInline: line }} />
      <span className="absolute inset-x-[-5px]" style={{ top: y, bottom: y, borderBlock: line }} />
    </span>
  );
}
