import { useEffect, useRef, useState } from "react";
import { useDrag } from "@/components/demo/useDrag";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { formatRatio } from "@/lib/color";
import { GLASS_STAGE, GLASS_TEXT, worstContrast } from "@/lib/glass";

const { height, pane, gradient, circles } = GLASS_STAGE;
const EDGE = 8;

const inside = (value: number, max: number) => Math.min(max - EDGE, Math.max(EDGE, value));

export default function GlassDemo() {
  const { blur, fill, ink } = useSandbox("glassmorphism").values;
  const stage = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(620);
  const [spot, setSpot] = useState({ x: 168, y: 62 });
  const x = inside(spot.x, width - pane.width);
  const y = inside(spot.y, height - pane.height);
  const ratio = worstContrast({ x, y, width, blur, fill: fill / 100, text: ink });

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setWidth(element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const drag = useDrag({
    from: () => ({ x, y }),
    move: (start, right, down) =>
      setSpot({
        x: inside(start.x + right, width - pane.width),
        y: inside(start.y + down, height - pane.height),
      }),
  });

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={stage}
        className="relative overflow-hidden rounded-xl"
        style={{
          height,
          background: `linear-gradient(to bottom right, ${gradient.map((stop) => `${stop.color} ${stop.at * 100}%`).join(", ")})`,
        }}
      >
        {circles.map(({ size, color, ...place }) => (
          <span
            key={color}
            aria-hidden
            className="absolute rounded-full"
            style={{ ...place, width: size, height: size, background: color }}
          />
        ))}
        <button
          type="button"
          data-testid="glass-pane"
          aria-label="Glass pane. Drag it, or use the arrow keys."
          {...drag}
          className="absolute flex cursor-grab touch-none flex-col items-center justify-center rounded-2xl border border-white/70 shadow-[0_6px_18px_rgb(17_24_39/0.12)] transition-shadow outline-none hover:shadow-[0_12px_28px_rgb(17_24_39/0.2)] focus-visible:ring-3 focus-visible:ring-[#1d4ed8] active:cursor-grabbing"
          style={{
            left: x,
            top: y,
            width: pane.width,
            height: pane.height,
            color: GLASS_TEXT[ink],
            background: `rgb(255 255 255 / ${fill}%)`,
            backdropFilter: `blur(${blur}px)`,
            WebkitBackdropFilter: `blur(${blur}px)`,
          }}
        >
          <span className="text-sm font-semibold">Frosted glass</span>
          <span className="text-[0.8125rem]">Drag me around</span>
        </button>
      </div>
      <Verdict ok={ratio >= 4.5}>
        {ratio >= 4.5
          ? `The text reads well here: its contrast is ${formatRatio(ratio)} to 1 at the weakest spot. ${ratio > 7 ? "Now drag the pane over the blue circle." : "That is close to the limit of 4.5."}`
          : `At the weakest spot the contrast of the text is only ${formatRatio(ratio)} to 1, and it needs 4.5. Add white fill, switch the text color or move the pane.`}
        {blur < 4 && " With this little blur, the shapes behind also compete with the words."}
      </Verdict>
    </div>
  );
}
