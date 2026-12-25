import { CopyButton } from "@/components/CopyButton";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { judge, RATIO_NAMES, rem, toCss, typeScale, type Finding } from "@/lib/typeScale";
import { cn } from "cn";

const SAMPLES: Record<string, string> = {
  display: "My week",
  h1: "Due Friday",
  h2: "In review",
  h3: "Assigned to you",
  h4: "Notes from Monday",
  body: "Three tasks to review.",
  small: "Updated 2 hours ago",
};

function sentence(finding: Finding) {
  if (finding.kind === "close") {
    const { upper, lower, gap } = finding;
    return `${upper.role} and ${lower.role} are only ${gap} px apart. People will not see the difference: use a bigger ratio.`;
  }
  if (finding.kind === "large") {
    const { role, px } = finding.step;
    return `${role} is ${px} px, too large for a narrow column. Use a smaller ratio or fewer steps.`;
  }
  if (finding.kind === "small") {
    const { role, px } = finding.step;
    return `${role} is ${px} px, too small to read easily. Use a bigger base or a smaller ratio.`;
  }
  return "The steps are clear: every size is easy to tell from the next one.";
}

export default function TypeScaleDemo() {
  const { base, ratio, steps, round } = useSandbox("type-scale").values;
  const sizes = typeScale(base, Number(ratio), steps, round);
  const finding = judge(sizes);
  const flagged = finding.flagged.map((step) => step.id);

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-xl border border-[var(--fg-border-strong)] bg-white text-[#111827]">
        <p className="border-b border-[#e5e7eb] px-4 py-2.5 text-[0.8125rem] leading-5 text-[#555d6b] tabular-nums">
          Body text is <strong className="font-semibold text-[#111827]">{base} px</strong>. Each step up is{" "}
          <strong className="font-semibold text-[#111827]">{ratio} times</strong> as big, a ratio called{" "}
          {RATIO_NAMES[ratio]}.
        </p>
        <ol aria-label="The sizes of the scale, largest first" className="py-1">
          {sizes.map(({ id, role, px }) => (
            <li
              key={id}
              data-testid={`typescale-${id}`}
              className={cn(
                "grid grid-cols-[3.25rem_minmax(0,1fr)_4.5rem] items-center gap-3 px-4 py-1",
                id === "body" && "bg-[#e8f1fb]",
              )}
            >
              <span className="text-xs leading-4 font-semibold text-[#111827]">
                {role}
                {id === "body" && <span className="block font-medium text-[#1d4ed8]">base</span>}
              </span>
              <span
                className="truncate leading-[1.25] font-medium tracking-[-0.015em]"
                style={{ fontSize: px }}
              >
                {SAMPLES[id]}
              </span>
              <span
                className={cn(
                  "text-right font-mono text-xs leading-4 tabular-nums",
                  flagged.includes(id) ? "font-medium text-[#b91c1c]" : "text-[#111827]",
                )}
              >
                {px}px
                <span className={cn("block", !flagged.includes(id) && "text-[#555d6b]")}>{rem(px)}rem</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-h-10 min-w-60 flex-1">
          <Verdict ok={finding.kind === "clear"}>{sentence(finding)}</Verdict>
        </div>
        <CopyButton label="Copy as CSS" text={toCss(sizes)} variant="outline" />
      </div>
    </div>
  );
}
