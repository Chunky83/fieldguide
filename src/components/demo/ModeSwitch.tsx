import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface ModeSwitchProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  label: string;
}

export function ModeSwitch({ value, options, onChange, label }: ModeSwitchProps) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(next) => {
        const resolved = Array.isArray(next) ? next[0] : next;
        if (typeof resolved === "string" && resolved) onChange(resolved);
      }}
      variant="outline"
      size="sm"
      className="flex-wrap"
    >
      {options.map((option) => (
        <ToggleGroupItem key={option} value={option} className="rounded-sm px-2.5">
          {option}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
