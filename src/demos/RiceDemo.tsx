import { useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

const themes = {
  Default: {
    bg: "#f9fafb",
    fg: "#6b7280",
    accent: "#9ca3af",
    ok: "#6b7280",
    warn: "#6b7280",
    ink: "#111827",
  },
  Riced: {
    bg: "#0b1220",
    fg: "#e5e7eb",
    accent: "#3b82f6",
    ok: "#34d399",
    warn: "#fbbf24",
    ink: "#ffffff",
  },
  Ink: {
    bg: "#111827",
    fg: "#f9fafb",
    accent: "#60a5fa",
    ok: "#93c5fd",
    warn: "#fb7185",
    ink: "#ffffff",
  },
} as const;

export default function RiceDemo() {
  const [mode, setMode] = useState<keyof typeof themes>("Riced");
  const [chip, setChip] = useState<string | null>(null);
  const theme = themes[mode];
  const riced = mode !== "Default";

  return (
    <div className="flex flex-col gap-3" data-testid="rice-demo">
      <ModeSwitch
        label="Theme tokens"
        options={Object.keys(themes)}
        value={mode}
        onChange={(value) => {
          setMode(value as keyof typeof themes);
          setChip(null);
        }}
      />
      <div
        className="border p-3 font-mono text-xs leading-6 transition-colors"
        style={{
          background: theme.bg,
          color: theme.fg,
          borderColor: theme.accent,
          borderRadius: riced ? 14 : 10,
          borderWidth: riced ? 2 : 1,
        }}
      >
        <div>{riced ? "╭─ " : ""}$ git status</div>
        <div style={{ color: theme.ok }}>{riced ? "│  " : ""}On branch main</div>
        <div style={{ color: theme.warn }}>{riced ? "│  " : ""}3 files changed</div>
        <div>{riced ? "╰─ " : ""}$ _</div>
        <div className="mt-2 flex flex-wrap gap-1">
          {riced ? (
            <>
              {(
                [
                  ["main", theme.accent, theme.ink],
                  ["3 changed", theme.ok, "#0b1220"],
                  ["14:02", theme.warn, "#0b1220"],
                ] as const
              ).map(([label, bg, color]) => (
                <button
                  key={label}
                  type="button"
                  onPointerEnter={() => setChip(label)}
                  onPointerLeave={() => setChip(null)}
                  className="rounded-full px-2 transition-transform hover:-translate-y-0.5"
                  style={{ background: bg, color }}
                >
                  {label}
                </button>
              ))}
            </>
          ) : (
            <span style={{ color: theme.accent }}>user@host:~/repo</span>
          )}
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-2 font-mono text-[11px] text-[var(--fg-secondary)] sm:grid-cols-4">
        {(
          [
            ["bg", theme.bg],
            ["fg", theme.fg],
            ["accent", theme.accent],
            ["ok", theme.ok],
          ] as const
        ).map(([key, value]) => (
          <div key={key} className="rounded-lg border border-[var(--fg-border)] bg-[var(--fg-surface)] px-2 py-1.5">
            <dt>{key}</dt>
            <dd className="text-[var(--fg-text)]">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-[var(--fg-secondary)]">
        {chip
          ? `Status chip “${chip}” is reading the ${mode} token set.`
          : "Rice the design by swapping theme tokens. Palette, border, glyphs and status line change together while the terminal structure stays put."}
      </p>
    </div>
  );
}
