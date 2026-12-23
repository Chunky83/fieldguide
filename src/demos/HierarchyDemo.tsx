import { useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function HierarchyDemo() {
  const [scale, setScale] = useState(1.6);
  const [weight, setWeight] = useState(600);
  const [squint, setSquint] = useState(false);
  const [hover, setHover] = useState(false);

  return (
    <div className="flex flex-col gap-3" data-testid="hierarchy-demo">
      <ParamSlider
        label="Size contrast"
        value={scale}
        min={1}
        max={2.4}
        step={0.1}
        unit="x"
        onChange={setScale}
      />
      <ParamSlider
        label="Headline weight"
        value={weight}
        min={400}
        max={700}
        step={100}
        onChange={setWeight}
      />
      <div className="flex items-center gap-2">
        <Switch checked={squint} onCheckedChange={setSquint} id="squint" />
        <Label htmlFor="squint">Squint test</Label>
      </div>
      <div
        className="rounded-xl border border-[var(--fg-border)] bg-[var(--fg-surface)] p-5"
        style={{ filter: squint ? "blur(2.4px)" : "none" }}
      >
        <h3
          style={{ fontSize: `${12 * scale}px`, fontWeight: weight }}
          className="text-[var(--fg-text)]"
        >
          Launch week
        </h3>
        <p className="mt-2 text-sm text-[var(--fg-secondary)]">
          Three tasks need review before Friday.
        </p>
        <p className="mt-1 text-xs text-[var(--fg-muted)]">Updated 2 hours ago</p>
        <div className="mt-5 flex items-center gap-4">
          <button
            type="button"
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => setHover(false)}
            className="rounded-lg bg-[var(--fg-accent)] px-3 py-1.5 text-sm text-white transition-transform"
            style={{ transform: hover ? "scale(1.04)" : "scale(1)" }}
          >
            Review now
          </button>
          <span className="text-sm text-[var(--fg-muted)]">Later</span>
        </div>
      </div>
      <p className="text-sm text-[var(--fg-secondary)]">
        Visual hierarchy comes from size, weight, contrast and spacing. Raise size contrast or weight and the headline leads. The squint test blurs the details so only the ranking remains.
      </p>
    </div>
  );
}
