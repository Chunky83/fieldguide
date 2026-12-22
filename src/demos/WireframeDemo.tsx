import { useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

export default function WireframeDemo() {
  const [fidelity, setFidelity] = useState("Lo-fi");
  const lo = fidelity === "Lo-fi";
  const mid = fidelity === "Mid-fi";
  const hi = fidelity === "Hi-fi";

  return (
    <div className="flex flex-col gap-3">
      <ModeSwitch
        label="Wireframe fidelity"
        options={["Lo-fi", "Mid-fi", "Hi-fi"]}
        value={fidelity}
        onChange={setFidelity}
      />
      <svg viewBox="0 0 320 200" className="w-full border border-[var(--fg-rule)] bg-[var(--fg-sheet)]">
        <rect
          x="16"
          y="10"
          width="288"
          height="180"
          rx={hi ? 10 : 0}
          fill={hi ? "var(--fg-sheet)" : "none"}
          stroke="var(--fg-ink)"
          strokeDasharray={lo ? "5 4" : undefined}
        />
        <rect
          x="32"
          y="26"
          width="104"
          height="72"
          rx={hi ? 8 : 0}
          fill={hi ? "var(--fg-mark)" : mid ? "var(--fg-stage)" : "none"}
          fillOpacity={hi ? 0.35 : 1}
          stroke={hi ? "none" : "var(--fg-muted)"}
          strokeDasharray={lo ? "4 3" : undefined}
        />
        {!hi && (
          <>
            <line x1="32" y1="26" x2="136" y2="98" stroke="var(--fg-muted)" />
            <line x1="136" y1="26" x2="32" y2="98" stroke="var(--fg-muted)" />
          </>
        )}
        {hi && <circle cx="84" cy="62" r="18" fill="var(--fg-mark)" />}
        {lo ? (
          <line x1="152" y1="38" x2="280" y2="38" stroke="var(--fg-ink)" strokeWidth="4" />
        ) : (
          <text x="152" y="44" fontSize={hi ? 16 : 13} fill="var(--fg-ink)">
            {hi ? "Field lamp" : "Product title"}
          </text>
        )}
        {lo ? (
          <g stroke="var(--fg-muted)" strokeWidth="2">
            <line x1="152" y1="58" x2="276" y2="58" />
            <line x1="152" y1="70" x2="264" y2="70" />
            <line x1="152" y1="82" x2="240" y2="82" />
          </g>
        ) : (
          <text x="152" y="62" fontSize="11" fill="var(--fg-muted)">
            {hi ? "Warm brass, quiet glow" : "Short description text"}
          </text>
        )}
        {!lo && (
          <text x="152" y="86" fontSize={hi ? 15 : 12} fill="var(--fg-ink)">
            {hi ? "$48" : "Price"}
          </text>
        )}
        <rect
          x="152"
          y="118"
          width="96"
          height="30"
          rx={hi ? 15 : 0}
          fill={hi ? "var(--fg-mark)" : "none"}
          stroke={hi ? "none" : "var(--fg-muted)"}
          strokeDasharray={lo ? "4 3" : undefined}
        />
        {lo ? (
          <line x1="176" y1="133" x2="224" y2="133" stroke="var(--fg-muted)" strokeWidth="2" />
        ) : (
          <text
            x="200"
            y="137"
            fontSize="12"
            textAnchor="middle"
            fill={hi ? "var(--fg-mark-ink)" : "var(--fg-ink)"}
          >
            {hi ? "Add to cart" : "Button"}
          </text>
        )}
      </svg>
      <p className="text-sm text-[var(--fg-muted)]">
        {lo
          ? "Boxes and lines. Decide where things go."
          : mid
            ? "Real labels. Decide what each thing says and does."
            : "Color, type and radius. Decide how it feels."}
      </p>
    </div>
  );
}
