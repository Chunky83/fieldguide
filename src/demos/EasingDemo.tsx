import { useEffect, useRef, useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

const PRESETS: Record<string, [number, number, number, number]> = {
  Linear: [0, 0, 1, 1],
  "Ease in": [0.42, 0, 1, 1],
  "Ease out": [0, 0, 0.58, 1],
  "Ease in out": [0.42, 0, 0.58, 1],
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const preset = PRESETS[name];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const start = performance.now();
    const draw = (now: number) => {
      const t = ((now - start) / 1000) % 2.4;
      const prog = bezier(preset, Math.min(1, t / 1.6));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#8d867a";
      ctx.strokeRect(20, 24, 150, 90);
      ctx.beginPath();
      ctx.strokeStyle = "#1f4a38";
      ctx.lineWidth = 2;
      for (let i = 0; i <= 40; i++) {
        const x = i / 40;
        const px = 20 + x * 150;
        const py = 114 - bezier(preset, x) * 90;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.fillStyle = "#1f4a38";
      ctx.beginPath();
      ctx.arc(20 + prog * 280, 150, 8, 0, Math.PI * 2);
      ctx.fill();
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [preset]);

  return (
    <div className="flex flex-col gap-3">
      <ModeSwitch label="Easing preset" options={Object.keys(PRESETS)} value={name} onChange={setName} />
      <canvas
        ref={canvasRef}
        width={320}
        height={180}
        className="h-auto w-full max-w-[320px] border border-[var(--fg-rule)] bg-[var(--fg-sheet)]"
      />
      <p className="font-mono text-xs text-[var(--fg-muted)]">
        cubic-bezier({preset.join(", ")})
      </p>
    </div>
  );
}
