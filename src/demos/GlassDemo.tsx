import { useRef, useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";

export default function GlassDemo() {
  const [blur, setBlur] = useState(16);
  const [opacity, setOpacity] = useState(18);
  const [pos, setPos] = useState({ x: 168, y: 62 });
  const [hover, setHover] = useState(false);
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  return (
    <div className="flex flex-col gap-3" data-testid="glass-demo">
      <ParamSlider label="Backdrop blur" value={blur} min={0} max={28} step={1} unit="px" onChange={setBlur} />
      <ParamSlider label="Fill opacity" value={opacity} min={4} max={60} step={1} unit="%" onChange={setOpacity} />
      <div
        className="relative h-[220px] overflow-hidden rounded-xl border border-[var(--fg-border)]"
        style={{
          background:
            "linear-gradient(135deg, #dbeafe 0%, #eff6ff 42%, #fef3c7 100%)",
        }}
      >
        <div className="absolute left-6 top-5 size-24 rounded-full bg-[#2563eb]" />
        <div className="absolute left-28 top-16 size-28 rounded-full bg-[#38bdf8]" />
        <div className="absolute right-8 top-4 size-20 rounded-full bg-[#f59e0b]" />
        <div
          data-testid="glass-pane"
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          onPointerDown={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            drag.current = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!drag.current) return;
            const parent = event.currentTarget.parentElement?.getBoundingClientRect();
            if (!parent) return;
            const x = event.clientX - parent.left - drag.current.dx;
            const y = event.clientY - parent.top - drag.current.dy;
            setPos({
              x: Math.max(8, Math.min(parent.width - 188, x)),
              y: Math.max(8, Math.min(parent.height - 104, y)),
            });
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          className="absolute flex h-24 w-[180px] cursor-grab select-none items-center justify-center rounded-2xl border text-sm font-medium text-[#111827] active:cursor-grabbing"
          style={{
            left: pos.x,
            top: pos.y,
            backdropFilter: `blur(${blur}px)`,
            WebkitBackdropFilter: `blur(${blur}px)`,
            background: `rgba(255,255,255,${opacity / 100})`,
            borderColor: hover ? "rgba(37,99,235,0.7)" : "rgba(255,255,255,0.7)",
            boxShadow: hover ? "0 10px 24px rgba(17,24,39,0.12)" : "0 4px 12px rgba(17,24,39,0.06)",
            transform: hover ? "translateY(-1px)" : "none",
          }}
        >
          Frosted pane
        </div>
      </div>
      <p className="text-sm text-[var(--fg-secondary)]">
        Glassmorphism: drag or hover the frosted pane. Backdrop blur samples the crisp shapes behind it. Depth comes from the blur and a thin light border.
      </p>
    </div>
  );
}
