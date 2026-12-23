import { motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

const layers = ["Browse", "Detail", "Edit"] as const;

export default function SpatialDemo() {
  const [active, setActive] = useState<(typeof layers)[number]>("Detail");
  const index = layers.indexOf(active);

  function go(delta: number) {
    const next = Math.max(0, Math.min(layers.length - 1, index + delta));
    setActive(layers[next]);
  }

  return (
    <div className="flex flex-col gap-3" data-testid="spatial-demo">
      <ModeSwitch
        label="Spatial layer"
        options={[...layers]}
        value={active}
        onChange={(value) => setActive(value as (typeof layers)[number])}
      />
      <div className="relative h-[240px] overflow-hidden rounded-xl border border-[var(--fg-border)] bg-[var(--fg-canvas)]">
        {layers.map((name, i) => {
          const behind = index - i;
          const ahead = i > index;
          const scale = ahead ? 1.06 : 1 - 0.08 * Math.max(0, behind);
          const y = ahead ? 36 : -16 * Math.max(0, behind);
          return (
            <motion.button
              key={name}
              type="button"
              data-testid={`spatial-layer-${name}`}
              onClick={() => setActive(name)}
              className="absolute left-1/2 top-10 w-[70%] rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-4 text-left"
              animate={{
                x: "-50%",
                y,
                scale,
                opacity: ahead ? 0 : behind === 0 ? 1 : 0.55 - 0.12 * behind,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              style={{ pointerEvents: ahead ? "none" : "auto" }}
            >
              <p className="text-lg font-semibold text-[var(--fg-text)]">{name}</p>
              <div className="mt-3 h-2 w-full rounded-full bg-[var(--fg-fill-strong)]" />
              <div className="mt-2 h-2 w-2/3 rounded-full bg-[var(--fg-fill-strong)]" />
              <div className="mt-4 h-6 w-16 rounded-full bg-[var(--fg-accent)]/70" />
            </motion.button>
          );
        })}
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={() => go(-1)} disabled={index === 0}>
          Back
        </Button>
        <Button type="button" onClick={() => go(1)} disabled={index === layers.length - 1}>
          Forward
        </Button>
      </div>
      <p className="text-sm text-[var(--fg-secondary)]">
        Spatial flow: Forward pushes {active} and brings the next layer in from the front. Back reverses the same path so you stay oriented in depth.
      </p>
    </div>
  );
}
