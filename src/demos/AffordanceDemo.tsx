import { useRef, useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";
import { cn } from "cn";

export default function AffordanceDemo() {
  const [mode, setMode] = useState("Clear");
  const clear = mode === "Clear";
  const [saved, setSaved] = useState(0);
  const [note, setNote] = useState("Editable note");
  const [chipX, setChipX] = useState(0);
  const drag = useRef<{ startX: number; origin: number } | null>(null);

  return (
    <div className="flex flex-col gap-3" data-testid="affordance-demo">
      <ModeSwitch
        label="Signifiers"
        options={["Hidden", "Clear"]}
        value={mode}
        onChange={setMode}
      />
      <p className="text-sm text-[var(--fg-secondary)]">
        {clear
          ? "Signifiers are clear. The same affordances were already here: click, drag and edit."
          : "Signifiers are hidden. The controls still afford click, drag and edit, but nothing shows where to act."}
      </p>
      <div className="flex flex-col gap-4 rounded-xl border border-[var(--fg-border)] bg-[var(--fg-surface)] p-4">
        <button
          type="button"
          data-testid="affordance-save"
          onClick={() => setSaved((value) => value + 1)}
          className={cn(
            "w-fit px-4 py-2 text-sm transition-all",
            clear
              ? "cursor-pointer rounded-lg border border-[var(--fg-accent)] bg-[var(--fg-accent)] text-white shadow-sm hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-3 focus-visible:ring-[var(--fg-accent)]/40"
              : "cursor-default border-0 bg-transparent text-[var(--fg-text)] shadow-none",
          )}
        >
          Save changes
        </button>
        <p className="text-xs text-[var(--fg-muted)]">Saved {saved} time{saved === 1 ? "" : "s"}.</p>

        <div
          data-testid="affordance-chip"
          onPointerDown={(event) => {
            drag.current = { startX: event.clientX, origin: chipX };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!drag.current) return;
            setChipX(drag.current.origin + event.clientX - drag.current.startX);
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          className={cn(
            "w-fit select-none px-3 py-1.5 text-sm",
            clear
              ? "cursor-grab rounded-full border border-[var(--fg-border-strong)] bg-[var(--fg-subtle)] shadow-sm hover:-translate-y-0.5 active:cursor-grabbing"
              : "cursor-default bg-transparent text-[var(--fg-text)]",
          )}
          style={{ transform: `translateX(${chipX}px)` }}
        >
          Drag chip
        </div>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-[var(--fg-secondary)]">Note</span>
          <input
            data-testid="affordance-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className={cn(
              "h-9 rounded-lg px-2.5 text-sm text-[var(--fg-text)] outline-none",
              clear
                ? "cursor-text border border-[var(--fg-border)] bg-[var(--fg-surface)] hover:border-[var(--fg-accent)] focus-visible:border-[var(--fg-accent)] focus-visible:ring-3 focus-visible:ring-[var(--fg-accent)]/30"
                : "cursor-text border border-transparent bg-transparent",
            )}
          />
        </label>
      </div>
    </div>
  );
}
