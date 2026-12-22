import { useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

const layers = ["Browse", "Detail", "Edit"];

export default function SpatialDemo() {
  const [active, setActive] = useState("Detail");
  const index = layers.indexOf(active);

  return (
    <div className="flex flex-col gap-3">
      <ModeSwitch label="Spatial layer" options={layers} value={active} onChange={setActive} />
      <div className="relative h-[220px] overflow-hidden border border-[var(--fg-rule)] bg-[var(--fg-stage)]">
        {layers.map((name, i) => {
          const behind = index - i;
          const ahead = i > index;
          const scale = ahead ? 1.04 : 1 - 0.08 * Math.max(0, behind);
          const y = ahead ? 28 : -14 * Math.max(0, behind);
          return (
            <div
              key={name}
              className="absolute left-1/2 top-10 w-[70%] border border-[var(--fg-rule-strong)] bg-[var(--fg-sheet)] p-4"
              style={{
                transform: `translateX(-50%) translateY(${y}px) scale(${scale})`,
                opacity: ahead ? 0 : behind === 0 ? 1 : 0.55 - 0.12 * behind,
                transition: "transform 420ms cubic-bezier(0.2,0.8,0.2,1), opacity 420ms",
              }}
            >
              <p className="fg-display text-2xl">{name}</p>
              <div className="mt-3 h-2 w-full bg-[var(--fg-rule)]" />
              <div className="mt-2 h-2 w-2/3 bg-[var(--fg-rule)]" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
