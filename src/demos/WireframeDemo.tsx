import { motion } from "motion/react";
import { useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

export default function WireframeDemo() {
  const [fidelity, setFidelity] = useState("Lo-fi");
  const [hot, setHot] = useState<string | null>(null);
  const lo = fidelity === "Lo-fi";
  const mid = fidelity === "Mid-fi";
  const hi = fidelity === "Hi-fi";

  return (
    <div className="flex flex-col gap-3" data-testid="wireframe-demo">
      <ModeSwitch
        label="Wireframe fidelity"
        options={["Lo-fi", "Mid-fi", "Hi-fi"]}
        value={fidelity}
        onChange={setFidelity}
      />
      <svg
        viewBox="0 0 320 200"
        className="h-auto w-full rounded-xl bg-[var(--fg-surface)]"
        role="img"
        aria-label={`${fidelity} wireframe`}
      >
        <motion.rect
          x="16"
          y="10"
          width="288"
          height="180"
          animate={{ rx: hi ? 14 : 4 }}
          fill={hi ? "var(--fg-elevated)" : "none"}
          stroke={lo ? "var(--fg-muted)" : "var(--fg-border-strong)"}
          strokeDasharray={lo ? "5 4" : undefined}
        />
        <motion.rect
          x="32"
          y="26"
          width="104"
          height="72"
          animate={{ rx: hi ? 10 : 2 }}
          fill={hi ? "var(--fg-hero)" : mid ? "var(--fg-fill-strong)" : "none"}
          stroke={hi ? "var(--fg-accent)" : "var(--fg-muted)"}
          strokeDasharray={lo ? "4 3" : undefined}
          onPointerEnter={() => setHot("media")}
          onPointerLeave={() => setHot(null)}
          style={{ cursor: "pointer" }}
        />
        {!hi && (
          <>
            <line x1="32" y1="26" x2="136" y2="98" stroke="var(--fg-muted)" />
            <line x1="136" y1="26" x2="32" y2="98" stroke="var(--fg-muted)" />
          </>
        )}
        {hi && <circle cx="84" cy="62" r="20" fill="var(--fg-accent)" />}
        {lo ? (
          <line x1="152" y1="38" x2="280" y2="38" stroke="var(--fg-text)" strokeWidth="4" />
        ) : (
          <text x="152" y="44" fontSize={hi ? 17 : 13} fontWeight={hi ? 600 : 400} fill="var(--fg-text)">
            {hi ? "Aurora lamp" : "Product title"}
          </text>
        )}
        {lo ? (
          <g stroke="var(--fg-muted)" strokeWidth="2">
            <line x1="152" y1="58" x2="276" y2="58" />
            <line x1="152" y1="70" x2="264" y2="70" />
            <line x1="152" y1="82" x2="240" y2="82" />
          </g>
        ) : (
          <text x="152" y="62" fontSize="11" fill="var(--fg-secondary)">
            {hi ? "Soft light, warm glow" : "Short description text"}
          </text>
        )}
        {!lo && (
          <text x="152" y="86" fontSize={hi ? 16 : 12} fontWeight={hi ? 600 : 400} fill="var(--fg-text)">
            {hi ? "$48" : "Price"}
          </text>
        )}
        <motion.rect
          x="152"
          y="118"
          width="96"
          height="30"
          animate={{ rx: hi ? 15 : 2 }}
          fill={hi ? "var(--fg-accent)" : mid ? "var(--fg-fill)" : "none"}
          stroke={hi ? "none" : "var(--fg-muted)"}
          strokeDasharray={lo ? "4 3" : undefined}
          onPointerEnter={() => setHot("action")}
          onPointerLeave={() => setHot(null)}
          style={{ cursor: "pointer" }}
        />
        {lo ? (
          <line x1="176" y1="133" x2="224" y2="133" stroke="var(--fg-muted)" strokeWidth="2" />
        ) : (
          <text
            x="200"
            y="137"
            fontSize="12"
            textAnchor="middle"
            fill={hi ? "var(--fg-on-accent)" : "var(--fg-text)"}
          >
            {hi ? "Add to cart" : "Button"}
          </text>
        )}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect
              x={32 + i * 92}
              y="158"
              width="80"
              height="22"
              rx={hi ? 8 : 2}
              fill={hi ? "var(--fg-fill-strong)" : "none"}
              stroke={hi ? "none" : "var(--fg-muted)"}
              strokeDasharray={lo ? "4 3" : undefined}
            />
            {!lo && (
              <text x={72 + i * 92} y="173" fontSize="10" textAnchor="middle" fill="var(--fg-secondary)">
                {["Details", "Reviews", "Shipping"][i]}
              </text>
            )}
          </g>
        ))}
        {mid && (
          <g>
            <circle cx="144" cy="22" r="8" fill="var(--fg-accent)" />
            <text x="144" y="25" fontSize="9" textAnchor="middle" fill="white">
              1
            </text>
            <circle cx="256" cy="120" r="8" fill="var(--fg-accent)" />
            <text x="256" y="123" fontSize="9" textAnchor="middle" fill="white">
              2
            </text>
          </g>
        )}
      </svg>
      <p className="text-sm text-[var(--fg-secondary)]">
        {hot === "media"
          ? "Media block. Fidelity changes how this region is drawn, not where it sits."
          : hot === "action"
            ? "Primary action. Lo-fi marks the slot, mid-fi names it, hi-fi styles it."
            : lo
              ? "Lo-fi wireframe: boxes and lines. Decide where things go."
              : mid
                ? "Mid-fidelity wireframe: real labels and annotations. Decide what each thing says and does."
                : "Hi-fi mockup: color, type and radius. This is past wireframe fidelity."}
      </p>
    </div>
  );
}
