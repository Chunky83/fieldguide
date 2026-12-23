import { motion } from "motion/react";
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
    <div className="flex flex-col gap-3" data-testid="bento-demo">
      <ModeSwitch
        label="Grid mode"
        options={["Even grid", "Bento"]}
        value={mode}
        onChange={setMode}
      />
      <div
        className="grid grid-cols-4 gap-3"
        style={{ gridAutoRows: 56, gridAutoFlow: "dense" }}
      >
        {tiles.map((tile, index) => (
          <BentoTile
            key={tile.name}
            name={tile.name}
            cols={bento ? tile.c : 1}
            rows={bento ? tile.r : 1}
            hero={index === 0 && bento}
          />
        ))}
      </div>
    </div>
  );
}

function BentoTile({
  name,
  cols,
  rows,
  hero,
}: {
  name: string;
  cols: number;
  rows: number;
  hero: boolean;
}) {
  const [spot, setSpot] = useState({ x: 50, y: 50, on: false });

  return (
    <motion.div
      layout
      data-testid={`bento-tile-${name}`}
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setSpot({
          x: ((event.clientX - rect.left) / rect.width) * 100,
          y: ((event.clientY - rect.top) / rect.height) * 100,
          on: true,
        });
      }}
      onPointerLeave={() => setSpot((current) => ({ ...current, on: false }))}
      className="relative flex items-center justify-center overflow-hidden rounded-xl border text-xs text-[var(--fg-secondary)]"
      style={{
        gridColumn: `span ${cols}`,
        gridRow: `span ${rows}`,
        borderColor: spot.on ? "var(--fg-accent)" : "var(--fg-border)",
        background: spot.on
          ? `radial-gradient(140px circle at ${spot.x}% ${spot.y}%, rgba(37,99,235,0.16), transparent 58%), ${hero ? "var(--fg-hero)" : "var(--fg-surface)"}`
          : hero
            ? "var(--fg-hero)"
            : "var(--fg-surface)",
        boxShadow: spot.on ? "0 8px 18px rgba(17,24,39,0.08)" : "none",
        transform: spot.on ? "translateY(-1px)" : "none",
      }}
    >
      <span>{name}</span>
      {spot.on ? (
        <span className="absolute right-2 top-2 rounded-md bg-[var(--fg-fill)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--fg-text)]">
          {cols}x{rows}
        </span>
      ) : null}
    </motion.div>
  );
}
