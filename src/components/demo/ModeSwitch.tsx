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
      variant="default"
      size="sm"
      spacing={1}
      className="flex-wrap rounded-full border border-[var(--fg-border)] bg-[var(--fg-fill)] p-0.5"
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option}
          value={option}
          className="rounded-full border-0 px-3 text-[var(--fg-secondary)] hover:bg-[var(--fg-fill-strong)] hover:text-[var(--fg-text)] aria-pressed:bg-[var(--fg-accent)] aria-pressed:text-white data-[state=on]:bg-[var(--fg-accent)] data-[state=on]:text-white"
        >
          {option}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
