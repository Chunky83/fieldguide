import { useEffect, useState } from "react";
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
  const [now, setNow] = useState(0);
  const preset = PRESETS[name];

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (time: number) => {
      setNow(time - start);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const t = (now / 1000) % 2.4;
  const prog = bezier(preset, Math.min(1, t / 1.6));
  const pts = Array.from({ length: 41 }, (_, i) => {
    const x = i / 40;
    return `${(20 + x * 150).toFixed(1)},${(120 - bezier(preset, x) * 90).toFixed(1)}`;
  }).join(" ");

  return (
    <div className="flex flex-col gap-3">
      <ModeSwitch label="Easing preset" options={Object.keys(PRESETS)} value={name} onChange={setName} />
      <svg viewBox="0 0 320 180" className="w-full rounded-xl bg-[var(--fg-surface)] font-mono">
        <rect x="20" y="30" width="150" height="90" rx="8" fill="none" stroke="var(--fg-border)" />
        <polyline fill="none" stroke="var(--fg-accent)" strokeWidth="2" points={pts} />
        <text x="190" y="60" fontSize="10" fill="var(--fg-secondary)">
          cubic-bezier
        </text>
        <text x="190" y="76" fontSize="10" fill="var(--fg-secondary)">
          ({preset.join(", ")})
        </text>
        <line x1="20" y1="158" x2="300" y2="158" stroke="var(--fg-border-strong)" />
        <circle cx={20 + prog * 280} cy="158" r="8" fill="var(--fg-accent)" />
      </svg>
    </div>
  );
}
