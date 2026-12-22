import { motion, useSpring } from "motion/react";
import { useMemo, useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { Button } from "@/components/ui/button";

function springSeries(stiffness: number, damping: number) {
  const out: number[] = [];
  let x = 0;
  let v = 0;
  const dt = 1 / 240;
  for (let i = 0; i <= 480; i++) {
    if (i % 4 === 0) out.push(x);
    const acc = -stiffness * (x - 1) - damping * v;
    v += acc * dt;
    x += v * dt;
  }
  return out;
}

export default function SpringDemo() {
  const [stiffness, setStiffness] = useState(180);
  const [damping, setDamping] = useState(14);
  const [target, setTarget] = useState(0);
  const series = useMemo(() => springSeries(stiffness, damping), [stiffness, damping]);
  const x = useSpring(target, { stiffness, damping, mass: 1 });
  const peak = Math.max(...series);

  return (
    <div className="flex flex-col gap-3">
      <ParamSlider label="Stiffness" value={stiffness} min={20} max={400} step={5} onChange={setStiffness} />
      <ParamSlider label="Damping" value={damping} min={2} max={60} step={1} onChange={setDamping} />
      <svg viewBox="0 0 320 150" className="w-full border border-[var(--fg-rule)] bg-[var(--fg-sheet)]">
        <line x1="10" y1="60" x2="310" y2="60" stroke="var(--fg-rule-strong)" strokeDasharray="4 3" />
        <polyline
          fill="none"
          stroke="var(--fg-mark)"
          strokeWidth="2"
          points={series
            .map((value, i) => `${10 + (i / (series.length - 1)) * 300},${135 - value * 75}`)
            .join(" ")}
        />
      </svg>
      <div className="relative h-12 border border-[var(--fg-rule)] bg-[var(--fg-stage)]">
        <motion.div
          className="absolute top-2 size-8 bg-[var(--fg-mark)]"
          style={{ x, left: 8 }}
        />
      </div>
      <Button type="button" variant="outline" onClick={() => setTarget((value) => (value > 40 ? 0 : 220))}>
        Release spring
      </Button>
      <p className="text-sm text-[var(--fg-muted)]">
        Overshoot {Math.max(0, (peak - 1) * 100).toFixed(0)} percent. The block stays interruptible if you click again.
      </p>
    </div>
  );
}
