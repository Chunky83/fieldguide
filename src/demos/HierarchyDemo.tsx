import { useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function HierarchyDemo() {
  const [scale, setScale] = useState(1.6);
  const [squint, setSquint] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <ParamSlider
        label="Size contrast"
        value={scale}
        min={1}
        max={2.4}
        step={0.1}
        unit="x"
        onChange={setScale}
      />
      <div className="flex items-center gap-2">
        <Switch checked={squint} onCheckedChange={setSquint} id="squint" />
        <Label htmlFor="squint">Squint test</Label>
      </div>
      <div
        className="rounded-xl border border-[var(--fg-border)] bg-[var(--fg-surface)] p-5"
        style={{ filter: squint ? "blur(2.4px)" : "none" }}
      >
        <h3 style={{ fontSize: `${12 * scale}px` }} className="font-semibold text-[var(--fg-text)]">
          Launch week
        </h3>
        <p className="mt-2 text-sm text-[var(--fg-secondary)]">
          Three tasks need review before Friday.
        </p>
        <p className="mt-1 text-xs text-[var(--fg-muted)]">Updated 2 hours ago</p>
        <div className="mt-5 flex items-center gap-4">
          <span className="rounded-full bg-[var(--fg-accent)] px-3 py-1.5 text-sm text-white">
            Review now
          </span>
          <span className="text-sm text-[var(--fg-muted)]">Later</span>
        </div>
      </div>
    </div>
  );
}
