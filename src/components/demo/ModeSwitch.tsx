import { cn } from "cn";

interface ModeSwitchProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  label: string;
}

export function ModeSwitch({ value, options, onChange, label }: ModeSwitchProps) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex flex-wrap items-center gap-4"
    >
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option)}
            className={cn(
              "border-b-2 pb-0.5 text-sm transition-colors",
              active
                ? "border-[var(--fg-text)] font-medium text-[var(--fg-text)]"
                : "border-transparent text-[var(--fg-secondary)] hover:text-[var(--fg-text)]",
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
