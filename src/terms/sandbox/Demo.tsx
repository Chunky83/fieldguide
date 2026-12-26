import { Eye, FlaskConical, Globe } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import { readableOn } from "@/lib/color";
import { cn } from "cn";

interface Design {
  label: string;
  fill: string;
  radius: number;
  padding: number;
}

const KEYS = ["label", "fill", "radius", "padding"] as const;

function changesBetween(a: Design, b: Design) {
  return KEYS.filter((key) => a[key] !== b[key]).length;
}

export default function SandboxDemo() {
  const { values, set } = useSandbox("sandbox");
  const { label, fill, radius, padding, isolated } = values;
  const draft: Design = { label, fill, radius, padding };
  const [live, setLive] = useState(draft);
  const [leaks, setLeaks] = useState(0);
  const [orders, setOrders] = useState(0);
  const changes = changesBetween(draft, live);

  if (!isolated && changes > 0) {
    setLive(draft);
    setLeaks(leaks + 1);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-4 sm:grid-cols-2">
        <Site
          testId="sandbox-draft"
          icon={<FlaskConical aria-hidden />}
          title="Sandbox"
          note={orders === 0 ? "Only you see this" : `${orders} test ${orders === 1 ? "order" : "orders"}, nothing charged`}
          className={cn(
            // A layer of its own, or the dashed edge keeps a stray pixel when its style changes back.
            "border-[6px] border-[#d9b36c] will-change-transform transition-[border-radius] dark:border-[#8f7038]",
            isolated ? "border-solid" : "border-dashed",
          )}
        >
          <button
            type="button"
            onClick={() => setOrders((total) => total + 1)}
            className="cursor-pointer py-2.5 text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/60 active:translate-y-px"
            style={buttonStyle(draft)}
          >
            {label || "Button"}
          </button>
        </Site>
        <Site
          testId="sandbox-live"
          icon={<Globe aria-hidden />}
          title="Live site"
          note={
            <span className="flex items-center gap-1.5">
              <Eye aria-hidden className="size-3.5" />
              Everyone sees this
            </span>
          }
          className="border border-[var(--fg-border-strong)] p-[5px]"
        >
          <span className="py-2.5 text-sm font-semibold" style={buttonStyle(live)}>
            {live.label || "Button"}
          </span>
        </Site>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" disabled={!isolated || changes === 0} onClick={() => setLive(draft)}>
          Publish
        </Button>
        <Button variant="outline" size="sm" disabled={!isolated || changes === 0} onClick={() => set({ ...live })}>
          Discard changes
        </Button>
      </div>
      <Verdict ok={isolated}>
        {!isolated
          ? `The wall is down. ${leaks === 0 ? "Change something and it goes straight to your visitors." : `Visitors have already seen ${leaks} unfinished ${leaks === 1 ? "version" : "versions"}.`}`
          : changes === 0
            ? "Both match. Change the button and watch: only the sandbox changes until you press Publish."
            : `Your sandbox differs in ${changes} ${changes === 1 ? "setting" : "settings"}, and the live site hasn’t changed. Publish when you like it, or discard it.`}
      </Verdict>
    </div>
  );
}

function buttonStyle({ fill, radius, padding }: Design) {
  return { background: fill, color: readableOn(fill), borderRadius: radius, paddingInline: padding };
}

function Site({
  testId,
  icon,
  title,
  note,
  className,
  children,
}: {
  testId: string;
  icon: ReactNode;
  title: string;
  note: ReactNode;
  className: string;
  children: ReactNode;
}) {
  return (
    <div data-testid={testId} className={cn("flex min-w-0 flex-col rounded-xl bg-[var(--fg-surface)]", className)}>
      <div className="flex flex-wrap items-center gap-x-2 border-b border-[var(--fg-border)] px-3 py-2">
        <span className="flex items-center gap-2 text-[0.8125rem] font-medium text-[var(--fg-text)] [&_svg]:size-4 [&_svg]:text-[var(--fg-secondary)]">
          {icon}
          {title}
        </span>
        <span className="ml-auto text-xs text-[var(--fg-secondary)]">{note}</span>
      </div>
      <div className="flex min-h-42 flex-col items-center justify-center gap-4 overflow-hidden px-3 py-5">
        <div className="flex items-center gap-4">
          <Mug />
          <div>
            <p className="text-[0.9375rem] font-semibold text-[var(--fg-text)]">Camp mug</p>
            <p className="text-sm text-[var(--fg-secondary)]">$18, ships tomorrow</p>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

function Mug() {
  return (
    <svg viewBox="0 0 64 52" aria-hidden className="h-13 w-16 shrink-0">
      <path d="M44 16h7a7 7 0 0 1 7 7v4a10 10 0 0 1-10 10h-4" fill="none" stroke="#0f766e" strokeWidth="4.5" />
      <path d="M8 8h38v30a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z" fill="#14b8a6" />
      <path d="M6 6h42" stroke="#0f766e" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M8 38l10-13 7 8 6-7 15 14a8 8 0 0 1-8 6H16a8 8 0 0 1-8-8z" fill="#0f766e" />
    </svg>
  );
}
