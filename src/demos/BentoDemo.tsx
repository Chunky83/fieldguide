import { useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

const tiles = [
  { name: "Hero", c: 2, r: 2 },
  { name: "Stat", c: 1, r: 1 },
  { name: "Chart", c: 1, r: 1 },
  { name: "List", c: 1, r: 2 },
  { name: "Tag", c: 1, r: 1 },
  { name: "Wide note", c: 2, r: 1 },
];

export default function BentoDemo() {
  const [mode, setMode] = useState("Bento");
  const bento = mode === "Bento";

  return (
    <div className="flex flex-col gap-3">
      <ModeSwitch
        label="Grid mode"
        options={["Even grid", "Bento"]}
        value={mode}
        onChange={setMode}
      />
      <div
        className="grid grid-cols-4 gap-2"
        style={{ gridAutoRows: 52, gridAutoFlow: "dense" }}
      >
        {tiles.map((tile, index) => (
          <div
            key={tile.name}
            className="flex items-center justify-center rounded-xl border border-[var(--fg-border)] text-xs text-[var(--fg-secondary)] transition-all"
            style={{
              gridColumn: `span ${bento ? tile.c : 1}`,
              gridRow: `span ${bento ? tile.r : 1}`,
              background:
                index === 0 && bento
                  ? "color-mix(in srgb, var(--fg-accent) 22%, var(--fg-surface))"
                  : "var(--fg-surface)",
            }}
          >
            {tile.name}
          </div>
        ))}
      </div>
    </div>
  );
}
