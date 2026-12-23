import { useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

export default function AffordanceDemo() {
  const [mode, setMode] = useState("Strong signifier");
  const [pressed, setPressed] = useState(false);
  const [count, setCount] = useState(0);
  const strong = mode === "Strong signifier";

  return (
    <div className="flex flex-col gap-3">
      <ModeSwitch
        label="Signifier strength"
        options={["Weak signifier", "Strong signifier"]}
        value={mode}
        onChange={setMode}
      />
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[var(--fg-border)] bg-[var(--fg-surface)] p-4">
        <button
          type="button"
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => {
            setPressed(false);
            if (strong) setCount((n) => n + 1);
          }}
          onPointerLeave={() => setPressed(false)}
          className={
            strong
              ? "rounded-full bg-[var(--fg-accent)] px-5 py-2 text-sm text-white"
              : "bg-transparent px-1 py-2 text-sm text-[var(--fg-muted)]"
          }
          style={
            strong
              ? {
                  boxShadow: pressed ? "none" : "0 3px 0 color-mix(in srgb, var(--fg-accent) 55%, black)",
                  transform: pressed ? "translateY(3px)" : "none",
                }
              : undefined
          }
        >
          Save changes
        </button>
        <p className="text-sm text-[var(--fg-secondary)]">
          {strong
            ? `Looks pressable. Saved ${count} time${count === 1 ? "" : "s"}.`
            : "Reads as a label. Would you click it?"}
        </p>
      </div>
    </div>
  );
}
