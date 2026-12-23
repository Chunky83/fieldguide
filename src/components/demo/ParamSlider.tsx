import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

interface ParamSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number) => void;
}

export function ParamSlider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: ParamSliderProps) {
  const display =
    step < 1 ? value.toFixed(step < 0.01 ? 3 : 2) : String(Math.round(value));
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <Label className="text-xs text-[var(--fg-secondary)]">{label}</Label>
        <span className="font-mono text-xs text-[var(--fg-secondary)]">
          {display}
          {unit ? ` ${unit}` : ""}
        </span>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(next) => {
          const resolved = Array.isArray(next) ? next[0] : next;
          if (typeof resolved === "number") onChange(resolved);
        }}
      />
    </div>
  );
}
