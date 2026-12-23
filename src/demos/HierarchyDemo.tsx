import type { ReactNode } from "react";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import { readingOrder } from "@/lib/hierarchy";
import { cn } from "cn";

const BODY = 15;
const SUPPORT = {
  Full: { color: "#111827", strength: 1 },
  Softer: { color: "#374151", strength: 0.85 },
  Muted: { color: "#646b78", strength: 0.7 },
};

export default function HierarchyDemo() {
  const { headline, scale, weight, support, single, squint } = useSandbox("visual-hierarchy").values;
  const { color, strength } = SUPPORT[support];
  const { names, clear } = readingOrder([
    { name: "headline", fontSize: BODY * scale, weight, strength: 1 },
    { name: "text", fontSize: BODY, weight: 400, strength },
    { name: "date", fontSize: 13, weight: 400, strength },
    { name: "main button", fontSize: 14, weight: 500, strength: 1, filled: true },
    { name: "other button", fontSize: 14, weight: 500, strength: single ? strength : 1, filled: !single },
  ]);
  const place = (name: string) => names.indexOf(name) + 1;
  const wins = names[0] === "headline" && clear;

  return (
    <div className="flex flex-col gap-3">
      <div
        role="img"
        aria-label={`A small card. The eye goes to these in order: ${names.join(", ")}.`}
        className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-[var(--fg-border-strong)] bg-white px-5 py-7 text-[#111827]"
      >
        <div className="flex w-full max-w-md flex-col gap-3">
          <Ranked place={place("headline")} squint={squint}>
            <span
              className="block leading-tight tracking-tight text-balance [overflow-wrap:anywhere]"
              style={{ fontSize: BODY * scale, fontWeight: weight }}
            >
              {headline || "Your headline"}
            </span>
          </Ranked>
          <Ranked place={place("text")} squint={squint}>
            <span className="block" style={{ fontSize: BODY, color }}>
              Three tasks need a review before Friday.
            </span>
          </Ranked>
          <Ranked place={place("date")} squint={squint}>
            <span className="block text-[13px]" style={{ color }}>
              Updated 2 hours ago
            </span>
          </Ranked>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3">
            <Ranked place={place("main button")} squint={squint}>
              <SampleButton filled>Review now</SampleButton>
            </Ranked>
            <Ranked place={place("other button")} squint={squint}>
              <SampleButton filled={!single} color={color}>
                Remind me
              </SampleButton>
            </Ranked>
          </div>
        </div>
      </div>
      <Verdict ok={wins}>
        {wins
          ? "The headline clearly wins, so people know where to start. The numbers estimate what the eye reads first."
          : names[0] === "headline"
            ? "The headline comes first, but only just. Make it bigger or bolder, or quiet the rest down."
            : single
              ? "The button beats the headline, so people see what to press before they know why."
              : "Two buttons in the same color fight for attention, and the headline loses to both."}
      </Verdict>
    </div>
  );
}

function Ranked({ place, squint, children }: { place: number; squint: boolean; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums transition-colors",
          place === 1 ? "bg-[#c2410c] text-white" : "bg-[#eceef1] text-[#555d6b]",
        )}
      >
        {place}
      </span>
      <span
        className="min-w-0 transition-[filter] duration-300"
        style={{ filter: squint ? "blur(4.5px)" : "blur(0)" }}
      >
        {children}
      </span>
    </div>
  );
}

function SampleButton({
  filled,
  color,
  children,
}: {
  filled?: boolean;
  color?: string;
  children: string;
}) {
  return (
    <span
      className={cn(
        "inline-block rounded-lg px-3.5 py-2 text-sm font-medium",
        filled ? "bg-[#2563eb] text-white" : "px-0",
      )}
      style={filled ? undefined : { color }}
    >
      {children}
    </span>
  );
}
