import { useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

const themes = {
  Default: {
    bg: "#111111",
    fg: "#d0d0d0",
    accent: "#8a8a8a",
    ok: "#9a9a9a",
    warn: "#b0b0b0",
  },
  Riced: {
    bg: "#142019",
    fg: "#e7f0d8",
    accent: "#c6d7a6",
    ok: "#8fbf7a",
    warn: "#e0b15a",
  },
  Ink: {
    bg: "#1b1914",
    fg: "#f3efe4",
    accent: "#d7c4a3",
    ok: "#9bb59a",
    warn: "#d08a62",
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
          borderRadius: riced ? 12 : 0,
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
              <span className="px-2" style={{ background: theme.accent, color: theme.bg }}>
                main
              </span>
              <span className="px-2" style={{ background: theme.ok, color: theme.bg }}>
                3 changed
              </span>
              <span className="px-2" style={{ background: theme.warn, color: theme.bg }}>
                14:02
              </span>
            </>
          ) : (
            <span style={{ color: theme.accent }}>user@host:~/repo</span>
          )}
        </div>
      </div>
      <p className="text-sm text-[var(--fg-muted)]">
        Switch token sets. The same terminal structure stays, while palette, border and status line change together.
      </p>
    </div>
  );
}
