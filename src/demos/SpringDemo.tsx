import { motion, useSpring } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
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
  const [playing, setPlaying] = useState(true);
  const [now, setNow] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const series = useMemo(() => springSeries(stiffness, damping), [stiffness, damping]);
  const x = useSpring(target, { stiffness, damping, mass: 1 });
  const peak = Math.max(...series);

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

  const t = Number.isFinite(now) ? (now / 1000) % 3 : 0;
  const idx = Math.max(
    0,
    Math.min(series.length - 1, Math.floor((t / 2) * (series.length - 1))),
  );
  const sample = series[idx] ?? 0;
  const X = (i: number) => 10 + (i / (series.length - 1)) * 300;
  const Y = (value: number) => 135 - value * 75;
  let settle = 2;
  for (let i = series.length - 1; i >= 0; i--) {
    if (Math.abs(series[i] - 1) > 0.01) {
      settle = (i / (series.length - 1)) * 2;
      break;
    }
  }

  function dragTo(clientX: number) {
    const rect = track.current?.getBoundingClientRect();
    if (!rect) return;
    const next = Math.max(0, Math.min(220, clientX - rect.left - 16));
    setTarget(next);
  }

  return (
    <div className="flex flex-col gap-3" data-testid="spring-demo">
      <ParamSlider label="Stiffness" value={stiffness} min={20} max={400} step={5} onChange={setStiffness} />
      <ParamSlider label="Damping" value={damping} min={2} max={60} step={1} onChange={setDamping} />
      <svg viewBox="0 0 320 150" className="h-auto w-full rounded-xl bg-[var(--fg-surface)]">
        <line x1="10" y1={Y(1)} x2="310" y2={Y(1)} stroke="var(--fg-border-strong)" strokeDasharray="4 3" />
        <polyline
          fill="none"
          stroke="var(--fg-accent)"
          strokeWidth="2"
          points={series.map((value, i) => `${X(i).toFixed(1)},${Y(value).toFixed(1)}`).join(" ")}
        />
        <circle cx={X(idx)} cy={Y(sample)} r="6" fill="var(--fg-accent)" />
      </svg>
      <div
        ref={track}
        data-testid="spring-track"
        className="relative h-12 rounded-xl border border-[var(--fg-border)] bg-[var(--fg-canvas)]"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          dragTo(event.clientX);
        }}
        onPointerMove={(event) => {
          if (event.buttons !== 1) return;
          dragTo(event.clientX);
        }}
      >
        <motion.div
          data-testid="spring-block"
          className="absolute top-2 size-8 cursor-grab rounded-lg bg-[var(--fg-accent)] active:cursor-grabbing"
          style={{ x, left: 8 }}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => setTarget((value) => (value > 40 ? 0 : 220))}>
          Release spring
        </Button>
        <Button type="button" variant="ghost" onClick={() => setPlaying((value) => !value)}>
          {playing ? "Pause curve" : "Play curve"}
        </Button>
      </div>
      <p className="text-sm text-[var(--fg-secondary)]">
        Spring physics: drag the block or release it. Stiffness {stiffness} and damping {damping} set the live curve. Overshoot {Math.max(0, (peak - 1) * 100).toFixed(0)} percent. Settles in about {settle.toFixed(2)} s.
      </p>
    </div>
  );
}
