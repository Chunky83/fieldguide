import { useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

const themes = {
  Default: {
    bg: "#12141a",
    fg: "#a1a1aa",
    accent: "#71717a",
    ok: "#a1a1aa",
    warn: "#a1a1aa",
  },
  Riced: {
    bg: "#0b0c0f",
    fg: "#f4f4f5",
    accent: "#6366f1",
    ok: "#34d399",
    warn: "#fbbf24",
  },
  Ink: {
    bg: "#18181b",
    fg: "#fafafa",
    accent: "#3b82f6",
    ok: "#60a5fa",
    warn: "#fb7185",
  },
} as const;

export default function RiceDemo() {
  const [mode, setMode] = useState<keyof typeof themes>("Riced");
  const theme = themes[mode];
  const riced = mode !== "Default";

  return (
    <div className="flex flex-col gap-3">
      <ModeSwitch
        label="Theme tokens"
        options={Object.keys(themes)}
        value={mode}
        onChange={(value) => setMode(value as keyof typeof themes)}
      />
      <div
        className="border p-3 font-mono text-xs leading-6"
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
              <span className="rounded-full px-2" style={{ background: theme.accent, color: "#fff" }}>
                main
              </span>
              <span className="rounded-full px-2" style={{ background: theme.ok, color: "#0b0c0f" }}>
                3 changed
              </span>
              <span className="rounded-full px-2" style={{ background: theme.warn, color: "#0b0c0f" }}>
                14:02
              </span>
            </>
          ) : (
            <span style={{ color: theme.accent }}>user@host:~/repo</span>
          )}
        </div>
      </div>
      <p className="text-sm text-[var(--fg-secondary)]">
        Switch token sets. The same terminal structure stays, while palette, border and status line change together.
      </p>
    </div>
  );
}
