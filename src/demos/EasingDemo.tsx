import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

const PRESETS: Record<string, [number, number, number, number]> = {
  Linear: [0, 0, 1, 1],
  "Ease in": [0.42, 0, 1, 1],
  "Ease out": [0, 0, 0.58, 1],
  "Ease in out": [0.42, 0, 0.58, 1],
  Overshoot: [0.34, 1.56, 0.64, 1],
};

function bezier(p: [number, number, number, number], t: number) {
  const bx = (u: number) => 3 * (1 - u) * (1 - u) * u * p[0] + 3 * (1 - u) * u * u * p[2] + u * u * u;
  const by = (u: number) => 3 * (1 - u) * (1 - u) * u * p[1] + 3 * (1 - u) * u * u * p[3] + u * u * u;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (bx(mid) < t) lo = mid;
    else hi = mid;
  }
  return by((lo + hi) / 2);
}

export default function EasingDemo() {
  const [name, setName] = useState("Ease out");
  const [curve, setCurve] = useState<[number, number, number, number]>(PRESETS["Ease out"]);
  const [playing, setPlaying] = useState(true);
  const [now, setNow] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  const handle = useRef<1 | 2 | null>(null);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const start = performance.now() - now;
    const tick = (time: number) => {
      setNow(time - start);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const t = (now / 1000) % 2.4;
  const prog = bezier(curve, Math.min(1, t / 1.6));
  const pts = Array.from({ length: 41 }, (_, i) => {
    const x = i / 40;
    return `${(20 + x * 150).toFixed(1)},${(120 - bezier(curve, x) * 90).toFixed(1)}`;
  }).join(" ");

  function pointFromEvent(event: PointerEvent<SVGSVGElement>) {
    const rect = svg.current?.getBoundingClientRect();
    if (!rect) return null;
    const x = ((event.clientX - rect.left) / rect.width) * 360;
    const y = ((event.clientY - rect.top) / rect.height) * 180;
    return {
      x: Math.max(0, Math.min(1, (x - 20) / 150)),
      y: Math.max(-0.4, Math.min(1.6, (120 - y) / 90)),
    };
  }

  return (
    <div className="flex flex-col gap-3" data-testid="easing-demo">
      <ModeSwitch
        label="Easing preset"
        options={Object.keys(PRESETS)}
        value={name}
        onChange={(value) => {
          setName(value);
          setCurve(PRESETS[value]);
        }}
      />
      <svg
        ref={svg}
        viewBox="0 0 360 180"
        className="h-auto w-full rounded-xl bg-[var(--fg-surface)] font-mono"
        onPointerDown={(event) => {
          const point = pointFromEvent(event);
          if (!point) return;
          const d1 = Math.hypot(point.x - curve[0], point.y - curve[1]);
          const d2 = Math.hypot(point.x - curve[2], point.y - curve[3]);
          handle.current = d1 < d2 ? 1 : 2;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!handle.current) return;
          const point = pointFromEvent(event);
          if (!point) return;
          setName("Custom");
          setCurve((current) =>
            handle.current === 1
              ? [point.x, point.y, current[2], current[3]]
              : [current[0], current[1], point.x, point.y],
          );
        }}
        onPointerUp={() => {
          handle.current = null;
        }}
      >
        <rect x="20" y="30" width="150" height="90" rx="8" fill="none" stroke="var(--fg-border)" />
        <line
          x1="20"
          y1="120"
          x2={20 + curve[0] * 150}
          y2={120 - curve[1] * 90}
          stroke="var(--fg-border-strong)"
        />
        <line
          x1="170"
          y1="30"
          x2={20 + curve[2] * 150}
          y2={120 - curve[3] * 90}
          stroke="var(--fg-border-strong)"
        />
        <polyline fill="none" stroke="var(--fg-accent)" strokeWidth="2" points={pts} />
        <circle
          data-testid="easing-handle-1"
          cx={20 + curve[0] * 150}
          cy={120 - curve[1] * 90}
          r="6"
          fill="var(--fg-surface)"
          stroke="var(--fg-accent)"
          strokeWidth="2"
        />
        <circle
          data-testid="easing-handle-2"
          cx={20 + curve[2] * 150}
          cy={120 - curve[3] * 90}
          r="6"
          fill="var(--fg-surface)"
          stroke="var(--fg-accent)"
          strokeWidth="2"
        />
        <text x="196" y="58" fontSize="11" fill="var(--fg-secondary)">
          cubic-bezier
        </text>
        <text x="196" y="76" fontSize="11" fill="var(--fg-secondary)">
          ({curve.map((value) => value.toFixed(2)).join(", ")})
        </text>
        <line x1="20" y1="158" x2="340" y2="158" stroke="var(--fg-border-strong)" />
        <circle cx={20 + prog * 320} cy="158" r="8" fill="var(--fg-accent)" />
      </svg>
      <Button type="button" variant="outline" onClick={() => setPlaying((value) => !value)}>
        {playing ? "Pause playback" : "Play playback"}
      </Button>
      <p className="text-sm text-[var(--fg-secondary)]">
        Easing curve: drag either handle to reshape the cubic-bezier. Playback follows the live curve, so ease-out starts fast and settles.
      </p>
    </div>
  );
}
